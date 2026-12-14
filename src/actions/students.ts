"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { isAdminEmail } from "@/lib/auth";

export async function addStudentAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const studentName = formData.get("name") as string;
  const surname = formData.get("surname") as string;
  const dob = formData.get("date_of_birth") as string;

  const experienceLevel =
    (formData.get("experience_level") as string) || "Beginner";

  const { data: created, error } = await supabase
    .from("students")
    .insert([
      {
        parent_id: user.id,
        name: studentName,
        surname: surname,
        date_of_birth: dob,
        experience_level: experienceLevel,
      },
    ])
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  if (created?.id && !isAdminEmail(user.email)) {
    const { error: notifError } = await supabase.rpc(
      "create_admin_notification",
      {
        p_student_id: created.id,
        p_status: "notif_new_student",
        p_lesson_date: new Date().toISOString(),
        p_lesson_type: "individual",
        p_topic: "New Student Registered",
      },
    );
    if (notifError) {
      console.error("[addStudentAction notif]", notifError.message);
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/", "layout");
  return { success: true };
}

export async function softDeleteStudentAction(studentId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("students")
    .update({ is_deleted: true })
    .match({ id: studentId, parent_id: user.id });

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/", "layout");
}

export async function restoreStudentAction(studentId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("students")
    .update({ is_deleted: false })
    .match({ id: studentId, parent_id: user.id });

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/", "layout");
}

export async function permanentlyDeleteStudentAction(studentId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const { error } = await supabase
    .from("students")
    .delete()
    .match({ id: studentId, parent_id: user.id });

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/", "layout");
}

export async function updateStudentAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Unauthorized");

  const studentId = formData.get("student_id") as string;
  const name = formData.get("name") as string;
  const surname = formData.get("surname") as string;
  const dob = formData.get("date_of_birth") as string;
  const experienceLevel = formData.get("experience_level") as string;

  const isAdmin = isAdminEmail(user.email);

  const updateData: Record<string, any> = {
    name,
    surname,
    date_of_birth: dob,
  };

  if (isAdmin && experienceLevel) {
    updateData.experience_level = experienceLevel;
  }

  const matchQuery = isAdmin
    ? { id: studentId }
    : { id: studentId, parent_id: user.id };

  const { error } = await supabase
    .from("students")
    .update(updateData)
    .match(matchQuery);

  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  revalidatePath("/admin");
  return { success: true };
}
