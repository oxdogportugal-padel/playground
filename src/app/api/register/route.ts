import { NextResponse } from "next/server";
import { registerSchema, registerUser, RegistrationError } from "@/lib/register";
import { ZohoApiError } from "@/lib/zoho";

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = registerSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  try {
    const user = await registerUser(parsed.data);
    return NextResponse.json({ id: user.id, email: user.email }, { status: 201 });
  } catch (error) {
    if (error instanceof RegistrationError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    if (error instanceof ZohoApiError) {
      return NextResponse.json({ error: `Zoho error: ${error.message}` }, { status: 502 });
    }
    console.error("Registration failed", error);
    return NextResponse.json({ error: "Registration failed, please try again" }, { status: 500 });
  }
}
