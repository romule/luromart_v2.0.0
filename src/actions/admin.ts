"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";

function revalidateAllViews(studentId?: string | null) {
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  if (studentId) {
    revalidatePath(`/dashboard/student/${studentId}`);
  }
  revalidatePath("/", "layout");
}

export async function approveLessonAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const lessonId = formData.get("lesson_id") as string;
  if (!lessonId) return { error: "Lesson ID is required." };

  const { data: lesson, error: fetchError } = await supabase
    .from("lessons")
    .select("id, student_id, lesson_date, duration, status")
    .eq("id", lessonId)
    .maybeSingle();

  if (fetchError || !lesson) return { error: "Lesson not found." };

  const { error } = await supabase
    .from("lessons")
    .update({ status: "scheduled" })
    .eq("id", lessonId);

  if (error) {
    return {
      error:
        error.message || "Failed to approve lesson due to a database conflict.",
    };
  }

  const targetStudentId =
    (formData.get("student_id") as string) || lesson.student_id;

  if (targetStudentId) {
    await supabase.from("lessons").insert({
      student_id: targetStudentId,
      lesson_date: lesson.lesson_date,
      duration: 0,
      status: "notif_approved",
      topic: "Notification",
    });
  }

  revalidateAllViews(targetStudentId);
  return { success: true };
}

export async function declineLessonAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const lessonId = formData.get("lesson_id") as string;
  const studentId = formData.get("student_id") as string | null;
  if (!lessonId) return { error: "Lesson ID is required." };

  const { error } = await supabase
    .from("lessons")
    .update({ status: "declined" })
    .eq("id", lessonId);

  if (error) return { error: error.message || "Failed to decline lesson." };

  revalidateAllViews(studentId);
  return { success: true };
}

export async function acknowledgeCanceledAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const lessonId = formData.get("lesson_id") as string;
  if (!lessonId) return { error: "Lesson ID is required." };

  const { data: lesson } = await supabase
    .from("lessons")
    .select("status, student_id")
    .eq("id", lessonId)
    .maybeSingle();

  if (!lesson) return { error: "Notification not found." };

  if (lesson.status === "canceled") {
    const { error } = await supabase
      .from("lessons")
      .update({ status: "canceled_acknowledged" })
      .eq("id", lessonId);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from("lessons")
      .delete()
      .eq("id", lessonId);
    if (error) return { error: error.message };
  }

  revalidateAllViews(lesson.student_id);
  return { success: true };
}

export async function adminCancelLessonAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const lessonId = formData.get("lesson_id") as string;
  if (!lessonId) return { error: "Lesson ID is required." };

  const { data: lesson } = await supabase
    .from("lessons")
    .select("student_id")
    .eq("id", lessonId)
    .maybeSingle();

  const { error } = await supabase
    .from("lessons")
    .update({ status: "admin_canceled_in_trash" })
    .eq("id", lessonId);

  if (error) return { error: error.message || "Failed to cancel lesson." };

  revalidateAllViews(lesson?.student_id);
  return { success: true };
}

export async function adminRestoreLessonAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const lessonId = formData.get("lesson_id") as string;
  if (!lessonId) return { error: "Lesson ID is required." };

  const { data: lesson } = await supabase
    .from("lessons")
    .select("student_id, lesson_date, duration")
    .eq("id", lessonId)
    .maybeSingle();

  if (!lesson) return { error: "Lesson not found." };

  const { data: hasOverlap, error: rpcError } = await supabase.rpc(
    "check_slot_conflict",
    {
      p_start: lesson.lesson_date,
      p_duration: lesson.duration || 60,
      p_exclude_lesson_id: lessonId,
    },
  );

  if (rpcError) return { error: "Failed to verify schedule availability." };
  if (hasOverlap) {
    return {
      error: "Cannot restore: this time slot now overlaps another class.",
    };
  }

  const { error } = await supabase
    .from("lessons")
    .update({ status: "scheduled" })
    .eq("id", lessonId);

  if (error) return { error: error.message || "Failed to restore lesson." };

  revalidateAllViews(lesson.student_id);
  return { success: true };
}

export async function adminPermanentDeleteLessonAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const lessonId = formData.get("lesson_id") as string;
  if (!lessonId) return { error: "Lesson ID is required." };

  const { data: lesson } = await supabase
    .from("lessons")
    .select("status, student_id")
    .eq("id", lessonId)
    .maybeSingle();

  if (!lesson) return { error: "Lesson not found." };

  if (lesson.status?.startsWith("admin_canceled")) {
    const { error } = await supabase
      .from("lessons")
      .update({ status: "notif_admin_deleted_final" })
      .eq("id", lessonId);
    if (error) return { error: error.message };
  } else {
    const { error } = await supabase
      .from("lessons")
      .delete()
      .eq("id", lessonId);
    if (error) return { error: error.message };
  }

  revalidateAllViews(lesson.student_id);
  return { success: true };
}

export async function createGroupClassAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const title = (formData.get("title") as string)?.trim();
  const utcTimestamp = formData.get("utc_timestamp") as string;
  const duration = parseInt(formData.get("duration") as string, 10) || 60;
  const maxCapacity =
    parseInt(formData.get("max_capacity") as string, 10) || 10;

  if (!title || !utcTimestamp) return { error: "Missing required fields." };
  if (Number.isNaN(new Date(utcTimestamp).getTime())) {
    return { error: "Invalid class date." };
  }
  if (maxCapacity < 1) {
    return { error: "Capacity must be at least 1." };
  }

  const { data: hasOverlap, error: rpcError } = await supabase.rpc(
    "check_slot_conflict",
    {
      p_start: utcTimestamp,
      p_duration: duration,
      p_exclude_lesson_id: null,
    },
  );

  if (rpcError) {
    return { error: "Failed to check schedule conflicts. Please try again." };
  }

  if (hasOverlap) {
    return {
      error:
        "This time slot overlaps with an existing individual or group class.",
    };
  }

  const { error } = await supabase.from("group_classes").insert({
    title,
    class_date: utcTimestamp,
    duration,
    max_capacity: maxCapacity,
  });

  if (error) return { error: error.message || "Failed to create group class." };

  revalidateAllViews();
  return { success: true };
}

export async function deleteGroupClassAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const classId = formData.get("class_id") as string;
  if (!classId) return { error: "Class ID is required." };

  // Fetch group details & active enrollments BEFORE cascade delete
  const { data: groupClass } = await supabase
    .from("group_classes")
    .select("title, class_date")
    .eq("id", classId)
    .maybeSingle();

  const { data: enrolledLessons } = await supabase
    .from("lessons")
    .select("student_id")
    .eq("group_class_id", classId)
    .eq("status", "scheduled");

  // Delete the group class (lessons with group_class_id cascade-delete automatically)
  const { error } = await supabase
    .from("group_classes")
    .delete()
    .eq("id", classId);

  if (error) return { error: error.message || "Failed to delete group class." };

  // Notify every enrolled student's parent via the Bell icon (group_class_id = null so it persists until dismissed)
  if (groupClass && enrolledLessons && enrolledLessons.length > 0) {
    const uniqueStudentIds = Array.from(
      new Set(enrolledLessons.map((l) => l.student_id).filter(Boolean)),
    );

    if (uniqueStudentIds.length > 0) {
      await supabase.from("lessons").insert(
        uniqueStudentIds.map((studentId) => ({
          student_id: studentId,
          lesson_date: groupClass.class_date,
          duration: 0,
          status: "notif_admin_deleted_final",
          lesson_type: "group",
          topic: `Group Canceled: ${groupClass.title}`,
        })),
      );
    }
  }

  revalidateAllViews();
  return { success: true };
}
