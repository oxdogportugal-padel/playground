"use client";

import { useActionState } from "react";
import { checkout } from "./actions";

export function CheckoutForm() {
  const [errorMessage, formAction, isPending] = useActionState(checkout, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Order notes (optional)
        <textarea
          name="notes"
          rows={3}
          placeholder="Delivery instructions, PO number, etc."
          className="resize-none rounded-xl border border-border bg-surface px-4 py-3 text-base outline-none focus:border-accent"
        />
      </label>

      {errorMessage && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
          {errorMessage}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-brand py-3.5 text-base font-semibold text-brand-foreground transition-opacity active:opacity-80 disabled:opacity-60"
      >
        {isPending ? "Placing order…" : "Place order"}
      </button>
    </form>
  );
}
