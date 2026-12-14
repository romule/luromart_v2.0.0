"use server";

import { revalidatePath } from "next/cache";
import { fromZonedTime } from "date-fns-tz";
import { STUDIO_TIMEZONE, type BusySlot } from "@/lib/time-utils";
import { PARENT_NOTIF_STATUSES } from "@/lib/notifications";
import {
  requireAdmin,
  requireAuth,
  verifyLessonAccess,
  verifyStudentAccess,
} from "@/lib/auth";

const DISMISSIBLE_PARENT_NOTIF_STATUSES: readonly string[] =
  PARENT_NOTIF_STATUSES;

function revalidateAllViews(studentId?: string | null) {
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  if (studentId) {
    revalidatePath(`/dashboard/student/${studentId}`);
  }
  revalidatePath("/", "layout");
}

async function notifyAdminRpc(
  supabase: any,
  params: {
    studentId: string;
    status:
      | "notif_parent_rescheduled"
      | "notif_parent_joined_group"
      | "notif_homework_completed"
      | "notif_new_student";
    lessonDate: string;
    lessonType?: "individual" | "group" | "homework";
    topic: string;
  },
) {
  const { error } = await supabase.rpc("create_admin_notification", {
    p_student_id: params.studentId,
    p_status: params.status,
    p_lesson_date: params.lessonDate,
    p_lesson_type: params.lessonType ?? "individual",
    p_topic: params.topic,
  });
  if (error) {
    console.error("[create_admin_notification]", params.status, error.message);
  }
}

export async function getBusySlotsForDateAction(
  dateString: string,
  excludeLessonId?: string,
): Promise<{ data: BusySlot[]; error?: string }> {
  const { supabase, error: authError } = await requireAuth();
  if (authError) return { error: authError, data: [] };

  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return { error: "Invalid date.", data: [] };
  }

  const dayStart = fromZonedTime(
    `${dateString} 00:00:00`,
    STUDIO_TIMEZONE,
  ).toISOString();

  const [y, m, d] = dateString.split("-").map(Number);
  const nextDayUtc = new Date(Date.UTC(y, m - 1, d + 1));
  const nextDateStr = `${nextDayUtc.getUTCFullYear()}-${String(nextDayUtc.getUTCMonth() + 1).padStart(2, "0")}-${String(nextDayUtc.getUTCDate()).padStart(2, "0")}`;

  const dayEnd = fromZonedTime(
    `${nextDateStr} 00:00:00`,
    STUDIO_TIMEZONE,
  ).toISOString();

  const { data, error } = await supabase.rpc("get_busy_slots_for_day", {
    p_day_start: dayStart,
    p_day_end: dayEnd,
    p_exclude_lesson_id: excludeLessonId || null,
  });

  if (error) {
    return { error: "Failed to load availability.", data: [] };
  }

  return { data: (data || []) as BusySlot[] };
}

export async function createLessonAction(prevState: any, formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const studentId = formData.get("student_id") as string;
  const topic = (formData.get("topic") as string)?.trim();
  const notes = (formData.get("notes") as string)?.trim() || "";
  const homeworkText = (formData.get("homework") as string)?.trim();

  if (!studentId || !topic) {
    return { error: "Student and topic are required." };
  }

  const { error } = await supabase.from("lessons").insert({
    student_id: studentId,
    topic,
    teacher_notes: notes,
    lesson_date: new Date().toISOString(),
    status: "completed",
    lesson_type: "individual",
  });

  if (error) return { error: "Failed to log lesson." };

  if (homeworkText) {
    const nowIso = new Date().toISOString();
    const { error: hwError } = await supabase.from("lessons").insert({
      student_id: studentId,
      topic: "Practice Assignment",
      teacher_notes: homeworkText,
      lesson_date: nowIso,
      duration: 0,
      status: "pending_homework",
      lesson_type: "homework",
    });

    if (hwError) return { error: hwError.message };

    const { error: notifError } = await supabase.from("lessons").insert({
      student_id: studentId,
      topic: "New Homework Assigned",
      lesson_date: nowIso,
      duration: 0,
      status: "notif_homework_assigned",
      lesson_type: "homework",
    });
    if (notifError) console.error("[createLessonAction hw notif]", notifError);
  }

  revalidateAllViews(studentId);
  return null;
}

export async function assignHomeworkAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const studentId = formData.get("student_id") as string;
  const homeworkText = (formData.get("homework") as string)?.trim();

  if (!studentId) return { error: "Student ID is required." };
  if (!homeworkText) return { error: "Homework text is required." };

  const nowIso = new Date().toISOString();

  const { error } = await supabase.from("lessons").insert({
    student_id: studentId,
    topic: "Practice Assignment",
    teacher_notes: homeworkText,
    lesson_date: nowIso,
    duration: 0,
    status: "pending_homework",
    lesson_type: "homework",
  });

  if (error) return { error: error.message };

  const { error: notifError } = await supabase.from("lessons").insert({
    student_id: studentId,
    topic: "New Homework Assigned",
    lesson_date: nowIso,
    duration: 0,
    status: "notif_homework_assigned",
    lesson_type: "homework",
  });
  if (notifError) console.error("[assignHomeworkAction notif]", notifError);

  revalidateAllViews(studentId);
  return { success: true };
}

export async function completeHomeworkAction(formData: FormData) {
  const { supabase, user, isAdmin, error: authError } = await requireAuth();
  if (authError || !user) return { error: authError || "Unauthorized." };

  const lessonId = formData.get("lesson_id") as string;
  const { lesson, error: accessError } = await verifyLessonAccess(
    supabase,
    lessonId,
    user.id,
    isAdmin,
  );
  if (accessError || !lesson) return { error: accessError || "Access denied." };

  if (
    lesson.status !== "pending_homework" ||
    lesson.lesson_type !== "homework"
  ) {
    return { error: "This item is not an active homework assignment." };
  }

  const { error } = await supabase
    .from("lessons")
    .update({
      status: "completed",
      topic: "Completed Practice Assignment",
    })
    .eq("id", lessonId);

  if (error) return { error: error.message };

  if (!isAdmin) {
    await notifyAdminRpc(supabase, {
      studentId: lesson.student_id,
      status: "notif_homework_completed",
      lessonDate: new Date().toISOString(),
      lessonType: "homework",
      topic: "Homework Completed",
    });
  }

  revalidateAllViews(lesson.student_id);
  return { success: true };
}

export async function deleteHomeworkAction(formData: FormData) {
  const { supabase, error: authError } = await requireAdmin();
  if (authError) return { error: authError };

  const lessonId = formData.get("lesson_id") as string;
  if (!lessonId) return { error: "Assignment ID is required." };

  const { data: lesson } = await supabase
    .from("lessons")
    .select("student_id")
    .eq("id", lessonId)
    .maybeSingle();

  const { error } = await supabase
    .from("lessons")
    .delete()
    .eq("id", lessonId)
    .eq("lesson_type", "homework");

  if (error) return { error: error.message };

  revalidateAllViews(lesson?.student_id);
  return { success: true };
}

export async function dismissHomeworkNotifAction(formData: FormData) {
  const { supabase, user, isAdmin, error: authError } = await requireAuth();
  if (authError || !user) return { error: authError || "Unauthorized." };

  const studentId = formData.get("student_id") as string;
  const { error: accessError } = await verifyStudentAccess(
    supabase,
    studentId,
    user.id,
    isAdmin,
  );
  if (accessError) return { error: accessError };

  await supabase
    .from("students")
    .update({ homework_notified: true })
    .eq("id", studentId);

  revalidateAllViews(studentId);
  return { success: true };
}

export async function scheduleLessonAction(formData: FormData) {
  const { supabase, user, isAdmin, error: authError } = await requireAuth();
  if (authError || !user) return { error: authError || "Unauthorized." };

  const studentId = formData.get("student_id") as string;
  const utcTimestamp = formData.get("utc_timestamp") as string;
  const duration = parseInt(formData.get("duration") as string, 10) || 60;

  const { error: accessError } = await verifyStudentAccess(
    supabase,
    studentId,
    user.id,
    isAdmin,
  );
  if (accessError) return { error: accessError };

  if (!utcTimestamp || Number.isNaN(new Date(utcTimestamp).getTime())) {
    return { error: "Invalid lesson date or time." };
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
    return { error: "Failed to check slot availability. Please try again." };
  }

  if (hasOverlap) {
    return {
      error:
        "This time slot overlaps with an existing class or pending request.",
    };
  }

  const { data: lastLesson } = await supabase
    .from("lessons")
    .select("color_id")
    .eq("student_id", studentId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextColorId =
    lastLesson?.color_id != null ? (Number(lastLesson.color_id) + 1) % 10 : 0;

  // Inserting with status: "pending" automatically lights up Admin Bell + School -> Lessons -> Individual -> Pending
  const { error } = await supabase.from("lessons").insert({
    student_id: studentId,
    lesson_date: utcTimestamp,
    duration,
    color_id: nextColorId,
    status: "pending",
    lesson_type: "individual",
    topic: "Art Lesson",
  });

  if (error) return { error: "Failed to schedule lesson. Please try again." };

  revalidateAllViews(studentId);
  return { success: true };
}

export async function cancelLessonAction(formData: FormData) {
  const { supabase, user, isAdmin, error: authError } = await requireAuth();
  if (authError || !user) return { error: authError || "Unauthorized." };

  const lessonId = formData.get("lesson_id") as string;
  const { lesson, error: accessError } = await verifyLessonAccess(
    supabase,
    lessonId,
    user.id,
    isAdmin,
  );
  if (accessError || !lesson) return { error: accessError || "Access denied." };

  if (
    lesson.lesson_type === "homework" ||
    !["pending", "scheduled"].includes(lesson.status || "")
  ) {
    return { error: "This lesson cannot be canceled." };
  }

  const { error } = await supabase
    .from("lessons")
    .update({ status: "canceled" })
    .eq("id", lessonId);

  if (error) return { error: "Failed to cancel lesson." };

  revalidateAllViews(lesson.student_id);
  return { success: true };
}

export async function updateLessonTimeAction(formData: FormData) {
  const { supabase, user, isAdmin, error: authError } = await requireAuth();
  if (authError || !user) return { error: authError || "Unauthorized." };

  const lessonId = formData.get("lesson_id") as string;
  const utcTimestamp = formData.get("utc_timestamp") as string;
  const duration = parseInt(formData.get("duration") as string, 10) || 60;

  const { lesson, error: accessError } = await verifyLessonAccess(
    supabase,
    lessonId,
    user.id,
    isAdmin,
  );
  if (accessError || !lesson) return { error: accessError || "Access denied." };

  if (
    lesson.lesson_type === "homework" ||
    lesson.group_class_id ||
    !["pending", "scheduled"].includes(lesson.status || "")
  ) {
    return { error: "This lesson cannot be rescheduled." };
  }

  let isoString = utcTimestamp;
  if (!isoString) {
    const datePart = formData.get("date_part") as string;
    const newTime = formData.get("time") as string;
    if (!datePart || !newTime) {
      return { error: "Date and time are required." };
    }
    isoString = fromZonedTime(
      `${datePart} ${newTime}:00`,
      STUDIO_TIMEZONE,
    ).toISOString();
  }

  if (Number.isNaN(new Date(isoString).getTime())) {
    return { error: "Invalid date or time." };
  }

  const { data: hasOverlap, error: rpcError } = await supabase.rpc(
    "check_slot_conflict",
    {
      p_start: isoString,
      p_duration: duration,
      p_exclude_lesson_id: lessonId,
    },
  );

  if (rpcError) {
    return { error: "Failed to check slot availability. Please try again." };
  }

  if (hasOverlap) {
    return {
      error:
        "This new time overlaps with an existing class or pending request.",
    };
  }

  if (isAdmin) {
    const { error } = await supabase
      .from("lessons")
      .update({ lesson_date: isoString, duration, status: "scheduled" })
      .eq("id", lessonId);
    if (error) return { error: error.message || "Failed to update lesson." };

    await supabase.from("lessons").insert({
      student_id: lesson.student_id,
      lesson_date: isoString,
      duration: 0,
      status: "notif_admin_rescheduled",
      topic: "Notification",
    });
  } else {
    const { error } = await supabase
      .from("lessons")
      .update({ lesson_date: isoString, duration, status: "pending" })
      .eq("id", lessonId);
    if (error) return { error: error.message || "Failed to update lesson." };

    await notifyAdminRpc(supabase, {
      studentId: lesson.student_id,
      status: "notif_parent_rescheduled",
      lessonDate: isoString,
      lessonType: "individual",
      topic: "Rescheduled Request",
    });
  }

  revalidateAllViews(lesson.student_id);
  return { success: true };
}

export async function getAvailableGroupClassesAction() {
  const { supabase, error: authError } = await requireAuth();
  if (authError) return { error: authError };

  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("group_classes")
    .select("*")
    .gt("class_date", now)
    .order("class_date", { ascending: true });

  if (error) return { error: "Failed to load group classes." };
  return { data };
}

export async function joinGroupClassAction(formData: FormData) {
  const { supabase, user, isAdmin, error: authError } = await requireAuth();
  if (authError || !user) return { error: authError || "Unauthorized." };

  const studentId = formData.get("student_id") as string;
  const groupId = formData.get("group_class_id") as string;

  const { error: accessError } = await verifyStudentAccess(
    supabase,
    studentId,
    user.id,
    isAdmin,
  );
  if (accessError) return { error: accessError };

  if (!groupId) return { error: "Group class ID is required." };

  const { data: groupClass, error: groupError } = await supabase
    .from("group_classes")
    .select("id, title, class_date, duration, max_capacity")
    .eq("id", groupId)
    .maybeSingle();

  if (groupError || !groupClass) {
    return { error: "Group class not found." };
  }

  if (new Date(groupClass.class_date).getTime() <= Date.now()) {
    return { error: "This group class has already started." };
  }

  const { data: existingEntry } = await supabase
    .from("lessons")
    .select("id")
    .eq("student_id", studentId)
    .eq("group_class_id", groupId)
    .in("status", ["scheduled", "pending"])
    .maybeSingle();

  if (existingEntry) {
    return { error: "This student is already enrolled in this group class." };
  }

  const { data: enrolledCount, error: countError } = await supabase.rpc(
    "get_group_class_enrolled_count",
    { p_group_class_id: groupId },
  );

  if (countError) {
    return { error: "Failed to verify class capacity. Please try again." };
  }

  const maxCapacity = groupClass.max_capacity ?? 10;
  if ((enrolledCount ?? 0) >= maxCapacity) {
    return { error: "This group class is full." };
  }

  const duration = groupClass.duration || 60;
  const newStart = new Date(groupClass.class_date).getTime();
  const newEnd = newStart + duration * 60000;

  const { data: studentLessons } = await supabase
    .from("lessons")
    .select("id, lesson_date, duration")
    .eq("student_id", studentId)
    .in("status", ["scheduled", "pending"]);

  if (studentLessons && studentLessons.length > 0) {
    const hasOverlap = studentLessons.some((lesson) => {
      const existingStart = new Date(lesson.lesson_date).getTime();
      const existingEnd = existingStart + (lesson.duration || 60) * 60000;
      return newStart < existingEnd && newEnd > existingStart;
    });
    if (hasOverlap) {
      return {
        error: "This student already has an overlapping class at this time.",
      };
    }
  }

  const { error } = await supabase.from("lessons").insert({
    student_id: studentId,
    group_class_id: groupClass.id,
    lesson_date: groupClass.class_date,
    duration,
    status: "scheduled",
    lesson_type: "group",
    topic: groupClass.title,
  });

  if (error) return { error: "Failed to join class. Please try again." };

  if (!isAdmin) {
    await notifyAdminRpc(supabase, {
      studentId,
      status: "notif_parent_joined_group",
      lessonDate: groupClass.class_date,
      lessonType: "group",
      topic: groupClass.title,
    });
  }

  revalidateAllViews(studentId);
  return { success: true };
}

export async function dismissNotificationAction(formData: FormData) {
  const { supabase, user, isAdmin, error: authError } = await requireAuth();
  if (authError || !user) return { error: authError || "Unauthorized." };

  const lessonId = formData.get("lesson_id") as string;
  const { lesson, error: accessError } = await verifyLessonAccess(
    supabase,
    lessonId,
    user.id,
    isAdmin,
  );
  if (accessError || !lesson) return { error: accessError || "Access denied." };

  if (!DISMISSIBLE_PARENT_NOTIF_STATUSES.includes(lesson.status || "")) {
    return { error: "Only notification items can be dismissed." };
  }

  const { error } = await supabase.from("lessons").delete().eq("id", lessonId);
  if (error) return { error: "Failed to dismiss notification." };

  revalidateAllViews(lesson.student_id);
  return { success: true };
}

export async function dismissAllParentNotificationsAction() {
  const { supabase, user, error: authError } = await requireAuth();
  if (authError || !user) return { error: authError || "Unauthorized." };

  const { data: myStudents } = await supabase
    .from("students")
    .select("id")
    .eq("parent_id", user.id);

  const studentIds = (myStudents || []).map((s) => s.id);
  if (studentIds.length === 0) return { success: true };

  const { error } = await supabase
    .from("lessons")
    .delete()
    .in("student_id", studentIds)
    .in("status", [...PARENT_NOTIF_STATUSES]);

  if (error) return { error: "Failed to clear notifications." };

  revalidateAllViews();
  return { success: true };
}
