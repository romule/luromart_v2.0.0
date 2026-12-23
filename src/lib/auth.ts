import { createClient } from "@/utils/supabase/server";

type SupabaseServerClient = Awaited<ReturnType<typeof createClient>>;

export function isAdminEmail(email?: string | null): boolean {
  const raw = process.env.ADMIN_EMAIL;
  if (!raw || !email) return false;
  const allowed = raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(email.trim().toLowerCase());
}

export async function requireAuth() {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      supabase,
      user: null,
      isAdmin: false,
      error: "Unauthorized. Please sign in.",
    };
  }

  return {
    supabase,
    user,
    isAdmin: isAdminEmail(user.email),
    error: null,
  };
}

export async function requireAdmin() {
  const auth = await requireAuth();
  if (auth.error || !auth.user) return auth;

  if (!auth.isAdmin) {
    return {
      supabase: auth.supabase,
      user: null,
      isAdmin: false,
      error: "Forbidden. Admin access required.",
    };
  }

  return auth;
}

export async function verifyStudentAccess(
  supabase: SupabaseServerClient,
  studentId: string,
  userId: string,
  isAdmin: boolean,
) {
  if (!studentId) return { student: null, error: "Student ID is required." };

  const query = supabase
    .from("students")
    .select("id, parent_id, is_deleted")
    .eq("id", studentId);

  if (!isAdmin) {
    query.eq("parent_id", userId).eq("is_deleted", false);
  }

  const { data: student, error } = await query.maybeSingle();

  if (error || !student) {
    return { student: null, error: "Student not found or access denied." };
  }

  return { student, error: null };
}

export async function verifyLessonAccess(
  supabase: SupabaseServerClient,
  lessonId: string,
  userId: string,
  isAdmin: boolean,
) {
  if (!lessonId) return { lesson: null, error: "Lesson ID is required." };

  const { data: lesson, error } = await supabase
    .from("lessons")
    .select(
      "id, student_id, status, lesson_type, lesson_date, duration, group_class_id, students(parent_id)",
    )
    .eq("id", lessonId)
    .maybeSingle();

  if (error || !lesson) {
    return { lesson: null, error: "Lesson not found or access denied." };
  }

  if (!isAdmin) {
    const studentRel = Array.isArray(lesson.students)
      ? lesson.students[0]
      : lesson.students;

    if (!studentRel || studentRel.parent_id !== userId) {
      return { lesson: null, error: "Forbidden." };
    }
  }

  return { lesson, error: null };
}
