import { notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/lib/auth";
import { getSalesOrder } from "@/lib/zoho";
import { formatMoney } from "@/lib/format";

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ placed?: string }>;
}) {
  const { id } = await params;
  const { placed } = await searchParams;
  const session = await auth();
  if (!session?.user) return null;

  const order = await getSalesOrder(id).catch(() => null);
  if (!order || order.customer_id !== session.user.zohoContactId) notFound();

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <Link href="/orders" className="inline-flex items-center gap-1 text-sm font-medium text-muted">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        All orders
      </Link>

      {placed && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
          Order placed successfully!
        </p>
      )}

      <div>
        <h1 className="text-lg font-bold">Order #{order.salesorder_number}</h1>
        <p className="text-sm capitalize text-muted">
          {order.status} · {order.date}
        </p>
      </div>

      <section className="rounded-2xl border border-border bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold text-muted">Items</h2>
        <div className="flex flex-col divide-y divide-border">
          {order.line_items.map((line) => (
            <div key={line.line_item_id} className="flex items-start justify-between gap-3 py-2.5 text-sm">
              <span className="flex-1">
                {line.name} <span className="text-muted">× {line.quantity}</span>
              </span>
              <span className="font-medium">{formatMoney(line.item_total)}</span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-col gap-1 border-t border-border pt-3 text-sm">
          <div className="flex justify-between text-muted">
            <span>Subtotal</span>
            <span>{formatMoney(order.sub_total)}</span>
          </div>
          <div className="flex justify-between text-muted">
            <span>Tax</span>
            <span>{formatMoney(order.tax_total)}</span>
          </div>
          <div className="flex justify-between text-base font-bold">
            <span>Total</span>
            <span>{formatMoney(order.total)}</span>
          </div>
        </div>
      </section>

      {order.notes && (
        <section className="rounded-2xl border border-border bg-surface p-4">
          <h2 className="mb-1 text-sm font-semibold text-muted">Notes</h2>
          <p className="text-sm">{order.notes}</p>
        </section>
      )}
    </div>
  );
}
