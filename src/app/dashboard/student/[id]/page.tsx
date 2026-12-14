import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import StudentProfileTabs from "@/components/StudentProfileTabs";
import { isAdminEmail } from "@/lib/auth";

export default async function StudentProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/");

  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const initialTab = resolvedSearchParams?.tab || "individual";

  const isAdmin = isAdminEmail(user.email);

  const { data: student } = await supabase
    .from("students")
    .select("*")
    .match(
      isAdmin
        ? { id: resolvedParams.id }
        : { id: resolvedParams.id, parent_id: user.id, is_deleted: false },
    )
    .single();

  if (!student) redirect("/dashboard");

  const { data: allLessons } = await supabase
    .from("lessons")
    .select("*")
    .eq("student_id", student.id)
    .order("lesson_date", { ascending: true });

  const lessons = allLessons || [];
  const nowMs = Date.now();

  const activeHomeworks = lessons.filter(
    (l: any) => l.status === "pending_homework",
  );

  // Completed homework assignments + any completed lessons that have teacher notes
  const homeworkHistory = lessons.filter((l: any) => {
    if (l.status?.startsWith("notif_") || l.status === "pending_homework") {
      return false;
    }
    const isCompletedHomework =
      l.status === "completed" &&
      (l.lesson_type === "homework" ||
        l.topic === "Completed Practice Assignment");
    const isLessonWithNotes =
      l.status === "completed" &&
      l.lesson_type !== "homework" &&
      Boolean(l.teacher_notes?.trim());
    return isCompletedHomework || isLessonWithNotes;
  });

  // Past actual classes (1-on-1 & Group), excluding homework rows
  const pastLessons = lessons.filter((l: any) => {
    if (
      l.lesson_type === "homework" ||
      l.status === "pending_homework" ||
      l.topic === "Completed Practice Assignment" ||
      l.status === "declined" ||
      l.status?.includes("canceled") ||
      l.status?.startsWith("notif_")
    ) {
      return false;
    }
    if (l.status === "completed") return true;
    const lessonEndMs =
      new Date(l.lesson_date).getTime() + (l.duration || 60) * 60000;
    return lessonEndMs < nowMs;
  });

  const upcomingAll = lessons.filter((l: any) => {
    if (
      l.lesson_type === "homework" ||
      l.status === "completed" ||
      l.status === "declined" ||
      l.status?.includes("canceled") ||
      l.status?.startsWith("notif_") ||
      l.status === "pending_homework"
    ) {
      return false;
    }
    const lessonEndMs =
      new Date(l.lesson_date).getTime() + (l.duration || 60) * 60000;
    return lessonEndMs >= nowMs;
  });

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col">
      <div className="flex items-center gap-4 mb-8 pb-6 border-b border-border">
        <Link
          href={isAdmin ? "/admin" : "/dashboard"}
          className="p-3 bg-muted hover:bg-primary/10 hover:text-primary text-muted-foreground rounded-full transition-colors"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
            {student.name} {student.surname || ""}
          </h1>
          <p className="text-muted-foreground mt-1">
            Review upcoming classes, homework assignments, past lessons, and
            profile details.
          </p>
        </div>
      </div>

      <StudentProfileTabs
        pastLessons={pastLessons}
        homeworkHistory={homeworkHistory}
        upcoming={upcomingAll}
        activeHomeworks={activeHomeworks}
        student={student}
        isAdmin={isAdmin}
        initialTab={initialTab}
      />
    </div>
  );
}
