import { createClient } from "@/utils/supabase/server";
import NavbarClient from "./NavbarClient";
import { isAdminEmail } from "@/lib/auth";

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

      // PARENT NOTIFICATIONS
      if (!isAdmin && studentIds.length > 0) {
        const { data: parentNotifs } = await supabase
          .from("lessons")
          .select(
            "id, lesson_date, duration, student_id, status, topic, lesson_type, group_class_id, students(name)",
          )
          .in("student_id", studentIds)
          .in("status", [
            "declined",
            "notif_approved",
            "notif_admin_rescheduled",
            "notif_admin_deleted_final",
          ])
          .order("lesson_date", { ascending: true });
        if (parentNotifs) notifications = parentNotifs;
      }
    }

    // ADMIN NOTIFICATIONS
    if (isAdmin) {
      const { data: adminNotifs } = await supabase
        .from("lessons")
        .select(
          "id, lesson_date, duration, student_id, status, topic, lesson_type, group_class_id, students(name)",
        )
        .in("status", ["canceled", "notif_parent_rescheduled"])
        .order("lesson_date", { ascending: true });
      if (adminNotifs) notifications = adminNotifs;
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
