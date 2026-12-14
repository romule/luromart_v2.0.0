"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export async function loginParent(formData: {
  email: string;
  password: string;
}) {
  const { email, password } = formData;
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "Invalid email or password. Please try again." };
  }

  return { success: true };
}

export async function registerParent(formData: {
  name?: string;
  email: string;
  phone?: string;
  password: string;
}) {
  const { name, email, phone, password } = formData;
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { name: name || "", phone: phone || "" },
    },
  });

  if (error) {
    return { error: error.message || "Unable to create account." };
  }

  return { success: true };
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
