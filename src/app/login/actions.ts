"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";

type LoginState = {
  error: string | null;
};

function safeNextPath(value: FormDataEntryValue | null): string {
  if (
    typeof value === "string" &&
    value.startsWith("/") &&
    !value.startsWith("//") &&
    !value.startsWith("/login")
  ) {
    return value;
  }

  return "/admin/computer-village";
}

export async function loginAction(
  _previousState: LoginState,
  formData: FormData
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");
  const nextPath = safeNextPath(formData.get("next"));

  if (!email || !password) {
    return { error: "Enter your email address and password." };
  }

  if (email.length > 254 || password.length > 1024) {
    return { error: "Invalid login details." };
  }

  const supabase = await createClient();

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return { error: "Invalid email address or password." };
  }

  const { data: isModerator, error: roleError } = await supabase.rpc(
    "has_staff_role",
    {
      allowed_roles: ["super_admin", "operations_manager"],
    }
  );

  if (roleError || !isModerator) {
    await supabase.auth.signOut();

    return {
      error:
        "Your account does not have permission to access the moderation dashboard.",
    };
  }

  redirect(nextPath);
}