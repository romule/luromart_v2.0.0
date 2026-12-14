import { createClient } from "@/utils/supabase/server";
import NavbarClient from "./NavbarClient";
import { isAdminEmail } from "@/lib/auth";
import {
  ADMIN_NOTIF_STATUSES,
  PARENT_NOTIF_STATUSES,
} from "@/lib/notifications";

function extractFamilySurname(fullName?: string | null): string {
  const cleaned = (fullName || "").trim();
  if (!cleaned) return "";
  const parts = cleaned.split(/\s+/);
  const last = parts.length > 1 ? parts[parts.length - 1] : parts[0];
  return last ? last.charAt(0).toUpperCase() + last.slice(1) : "";
}

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let activeStudents: any[] = [];
  let deletedStudents: any[] = [];
  let notifications: any[] = [];
  let isAdmin = false;
  let familyName = "";

  const metaFullName =
    user?.user_metadata?.full_name || user?.user_metadata?.name || "";
  const firstName = metaFullName.trim().split(/\s+/)[0];
  const label = firstName ? `${firstName} Cabinet` : "Cabinet";

  if (user) {
    isAdmin = isAdminEmail(user.email);

    if (!isAdmin) {
      familyName = extractFamilySurname(metaFullName);
      if (!familyName) {
        const { data: parentRow } = await supabase
          .from("parents")
          .select("name")
          .eq("id", user.id)
          .maybeSingle();
        familyName = extractFamilySurname(parentRow?.name);
      }
    }

    const { data } = await supabase
      .from("students")
      .select("*")
      .eq("parent_id", user.id);

    if (data && data.length > 0) {
      activeStudents = data.filter((s) => !s.is_deleted);
      deletedStudents = data.filter((s) => s.is_deleted);
      const studentIds = activeStudents.map((s) => s.id);

      // PARENT NOTIFICATIONS (Ring Bell only)
      if (!isAdmin && studentIds.length > 0) {
        const { data: parentNotifs } = await supabase
          .from("lessons")
          .select(
            "id, lesson_date, duration, student_id, status, topic, lesson_type, group_class_id, students(name, is_deleted)",
          )
          .in("student_id", studentIds)
          .in("status", [...PARENT_NOTIF_STATUSES])
          .order("lesson_date", { ascending: false });
        if (parentNotifs) notifications = parentNotifs;
      }
    }

    // ADMIN NOTIFICATIONS (Ring Bell + synced with Admin School tabs)
    if (isAdmin) {
      const { data: adminNotifs } = await supabase
        .from("lessons")
        .select(
          "id, lesson_date, duration, student_id, status, topic, lesson_type, group_class_id, students(name, is_deleted)",
        )
        .in("status", [...ADMIN_NOTIF_STATUSES])
        .order("lesson_date", { ascending: false });

      if (adminNotifs) {
        notifications = adminNotifs.filter((n: any) => {
          const s = Array.isArray(n.students) ? n.students[0] : n.students;
          return !s?.is_deleted;
        });
      }
    }
  }

  return (
    <NavbarClient
      user={user}
      label={label}
      familyName={familyName}
      activeStudents={activeStudents}
      deletedStudents={deletedStudents}
      declinedLessons={notifications}
      isAdmin={isAdmin}
    />
  );
}
