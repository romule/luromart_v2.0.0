import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import AdminTabs from "@/components/AdminTabs";
import { isAdminEmail } from "@/lib/auth";
import { ADMIN_NOTIF_STATUSES, type AdminNotifItem } from "@/lib/notifications";
import {
  normalizeAboutPageContent,
  normalizeMainPageContent,
  normalizeServicesPageContent,
} from "@/lib/site-content";

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{
    pillar?: string;
    section?: string;
    category?: string;
    status?: string;
  }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/");

  if (!isAdminEmail(user.email)) {
    redirect("/dashboard");
  }

  const resolvedSearchParams = await searchParams;
  const nowMs = Date.now();

  const [
    lessonsRes,
    groupClassesRes,
    studentsRes,
    mainPageRes,
    aboutPageRes,
    servicesPageRes,
  ] =
    await Promise.all([
      supabase
        .from("lessons")
        .select(
          `id, lesson_date, duration, student_id, status, topic, teacher_notes, lesson_type, group_class_id, students (name, surname, is_deleted, experience_level, parents (name))`,
        )
        .order("lesson_date", { ascending: true }),
      supabase
        .from("group_classes")
        .select(
          `*, lessons (id, status, student_id, students (name, surname, is_deleted, parents (name)))`,
        )
        .order("class_date", { ascending: true }),
      supabase
        .from("students")
        .select(`*, parents (name), lessons (*)`)
        .eq("is_deleted", false)
        .order("name", { ascending: true }),
      supabase
        .from("site_pages")
        .select("content")
        .eq("slug", "main")
        .maybeSingle(),
      supabase
        .from("site_pages")
        .select("content")
        .eq("slug", "about")
        .maybeSingle(),
      supabase
        .from("site_pages")
        .select("content")
        .eq("slug", "services")
        .maybeSingle(),
    ]);

  const allLessons = lessonsRes.data || [];
  const allGroupClasses = groupClassesRes.data || [];
  const studentDirectory = studentsRes.data || [];
  const mainPageContent = normalizeMainPageContent(mainPageRes.data?.content);
  const aboutPageContent = normalizeAboutPageContent(aboutPageRes.data?.content);
  const servicesPageContent = normalizeServicesPageContent(
    servicesPageRes.data?.content,
  );

  const isStudentActive = (studentRel: any) => {
    const s = Array.isArray(studentRel) ? studentRel[0] : studentRel;
    return Boolean(s) && !s.is_deleted;
  };

  const isHomeworkOrNotif = (l: any) =>
    l.lesson_type === "homework" ||
    l.status === "pending_homework" ||
    l.topic === "Completed Practice Assignment" ||
    l.status?.startsWith("notif_");

  const canceledStatuses = [
    "canceled",
    "canceled_acknowledged",
    "admin_canceled_in_trash",
    "declined",
  ];

  // --- LIVE ADMIN NOTIFICATIONS (same source of truth as Ring Bell) ---
  const adminNotifStatusSet = new Set<string>(ADMIN_NOTIF_STATUSES);
  const adminNotifications: AdminNotifItem[] = allLessons
    .filter(
      (l: any) =>
        adminNotifStatusSet.has(l.status || "") && isStudentActive(l.students),
    )
    .reverse();

  // --- ALL HOMEWORK ASSIGNMENTS (Active + Completed) ---
  const homeworkItems = allLessons
    .filter((l: any) => {
      if (l.status?.startsWith("notif_")) return false;
      if (!isStudentActive(l.students)) return false;
      const isActiveHw = l.status === "pending_homework";
      const isCompletedHw =
        l.status === "completed" &&
        (l.lesson_type === "homework" ||
          l.topic === "Completed Practice Assignment");
      return isActiveHw || isCompletedHw;
    })
    .reverse();

  // --- INDIVIDUAL LESSONS ---
  const individualRows = allLessons.filter(
    (l: any) => !l.group_class_id && !isHomeworkOrNotif(l),
  );

  const individualBuckets = {
    pending: individualRows.filter(
      (l: any) => l.status === "pending" && isStudentActive(l.students),
    ),
    scheduled: individualRows.filter((l: any) => {
      if (l.status !== "scheduled" || !isStudentActive(l.students))
        return false;
      const endMs =
        new Date(l.lesson_date).getTime() + (l.duration || 60) * 60000;
      return endMs >= nowMs;
    }),
    past: individualRows
      .filter((l: any) => {
        if (l.status === "completed") return true;
        if (l.status === "scheduled") {
          const endMs =
            new Date(l.lesson_date).getTime() + (l.duration || 60) * 60000;
          return endMs < nowMs;
        }
        return false;
      })
      .reverse(),
    canceled: individualRows
      .filter((l: any) => canceledStatuses.includes(l.status || ""))
      .reverse(),
  };

  // --- GROUP CLASSES & ENROLLMENTS ---
  const normalizedGroups = allGroupClasses.map((g: any) => ({
    ...g,
    lessons: (g.lessons || []).filter(
      (l: any) => l.status === "scheduled" && isStudentActive(l.students),
    ),
  }));

  const groupLessonRows = allLessons.filter(
    (l: any) => Boolean(l.group_class_id) && !isHomeworkOrNotif(l),
  );

  const groupBuckets = {
    pending: groupLessonRows.filter(
      (l: any) => l.status === "pending" && isStudentActive(l.students),
    ),
    scheduled: normalizedGroups.filter((g: any) => {
      const endMs =
        new Date(g.class_date).getTime() + (g.duration || 60) * 60000;
      return endMs >= nowMs;
    }),
    past: normalizedGroups
      .filter((g: any) => {
        const endMs =
          new Date(g.class_date).getTime() + (g.duration || 60) * 60000;
        return endMs < nowMs;
      })
      .reverse(),
    canceled: groupLessonRows
      .filter((l: any) => canceledStatuses.includes(l.status || ""))
      .reverse(),
  };

  return (
    <div className="flex-1 w-full max-w-[1920px] mx-auto px-3 sm:px-5 py-3 sm:py-4 flex flex-col lg:h-[calc(100dvh-65px)] lg:overflow-hidden">
      <AdminTabs
        individualBuckets={individualBuckets}
        groupBuckets={groupBuckets}
        studentDirectory={studentDirectory}
        homeworkItems={homeworkItems}
        adminNotifications={adminNotifications}
        mainPageContent={mainPageContent}
        aboutPageContent={aboutPageContent}
        servicesPageContent={servicesPageContent}
        initialNav={resolvedSearchParams}
      />
    </div>
  );
}
