"use client";

import { useActionState } from "react";
import Link from "next/link";
import { register } from "./actions";

function Field({
  label,
  name,
  type = "text",
  required = true,
  autoComplete,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <input
        type={type}
        name={name}
        required={required}
        autoComplete={autoComplete}
        className="rounded-xl border border-border bg-surface px-4 py-3 text-base outline-none focus:border-accent"
      />
    </label>
  );
}

export function RegisterForm() {
  const [errorMessage, formAction, isPending] = useActionState(register, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label="Company name" name="companyName" autoComplete="organization" />
      <Field label="Your name" name="contactName" autoComplete="name" />
      <Field label="Work email" name="email" type="email" autoComplete="email" />
      <Field label="Phone" name="phone" type="tel" required={false} autoComplete="tel" />
      <Field label="VAT number" name="vatNumber" required={false} />
      <Field label="Password" name="password" type="password" autoComplete="new-password" />

      {errorMessage && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="mt-2 rounded-xl bg-brand py-3.5 text-base font-semibold text-brand-foreground transition-opacity active:opacity-80 disabled:opacity-60"
      >
        {isPending ? "Creating account…" : "Create trade account"}
      </button>

      <p className="text-center text-sm text-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-accent">
          Sign in
        </Link>
      </p>
    </form>
  );
}
