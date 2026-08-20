"use server";

import { redirect } from "next/navigation";
import { registerSchema, registerUser, RegistrationError } from "@/lib/register";
import { ZohoApiError } from "@/lib/zoho";

export async function register(_prevState: string | undefined, formData: FormData) {
  const parsed = registerSchema.safeParse({
    companyName: formData.get("companyName"),
    contactName: formData.get("contactName"),
    email: formData.get("email"),
    phone: formData.get("phone") || undefined,
    vatNumber: formData.get("vatNumber") || undefined,
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return parsed.error.issues[0]?.message ?? "Invalid input";
  }

  try {
    await registerUser(parsed.data);
  } catch (error) {
    if (error instanceof RegistrationError) return error.message;
    if (error instanceof ZohoApiError) return `Zoho error: ${error.message}`;
    console.error("Registration failed", error);
    return "Registration failed, please try again.";
  }

  redirect("/login?registered=1");
}
