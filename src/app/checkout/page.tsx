import { redirect } from "next/navigation";
import { getCart } from "@/lib/cart";
import { auth } from "@/lib/auth";
import { formatMoney } from "@/lib/format";
import { CheckoutForm } from "./CheckoutForm";

export default async function CheckoutPage() {
  const session = await auth();
  const { items, total } = await getCart();

  if (items.length === 0) redirect("/cart");

  return (
    <div className="flex flex-col gap-5 px-4 py-4">
      <h1 className="text-lg font-bold">Checkout</h1>

      <section className="rounded-2xl border border-border bg-surface p-4">
        <h2 className="mb-2 text-sm font-semibold text-muted">Bill to</h2>
        <p className="font-medium">{session?.user?.companyName}</p>
        <p className="text-sm text-muted">{session?.user?.email}</p>
      </section>

      <section className="rounded-2xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted">Order summary</h2>
        <div className="flex flex-col gap-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-start justify-between gap-3 text-sm">
              <span className="flex-1">
                {item.name} <span className="text-muted">× {item.quantity}</span>
              </span>
              <span className="font-medium">{formatMoney(item.rate * item.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
          <span className="text-sm text-muted">Subtotal</span>
          <span className="text-base font-bold">{formatMoney(total)}</span>
        </div>
        <p className="mt-1 text-xs text-muted">
          Final taxes and shipping will be confirmed on your sales order.
        </p>
      </section>

      <CheckoutForm />
    </div>
  );
}
