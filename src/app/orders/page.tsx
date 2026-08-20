import Link from "next/link";
import { auth } from "@/lib/auth";
import { listSalesOrdersForCustomer } from "@/lib/zoho";
import { formatMoney } from "@/lib/format";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300",
  confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400",
  invoiced: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400",
  void: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400",
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user) return null;

  let salesorders: Awaited<ReturnType<typeof listSalesOrdersForCustomer>>["salesorders"] = [];
  let configError: string | null = null;
  try {
    ({ salesorders } = await listSalesOrdersForCustomer(session.user.zohoContactId));
  } catch (error) {
    configError = error instanceof Error ? error.message : "Could not load orders.";
  }

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <h1 className="text-lg font-bold">Order history</h1>

      {configError ? (
        <p className="py-16 text-center text-sm text-muted">{configError}</p>
      ) : salesorders.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center text-muted">
          <p className="font-medium">No orders yet</p>
          <p className="text-sm">Your placed orders will show up here.</p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-surface">
          {salesorders.map((order) => (
            <Link
              key={order.salesorder_id}
              href={`/orders/${order.salesorder_id}`}
              className="flex items-center justify-between gap-3 px-4 py-3.5"
            >
              <div>
                <p className="text-sm font-semibold">#{order.salesorder_number}</p>
                <p className="text-xs text-muted">{order.date}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-sm font-semibold">{formatMoney(order.total)}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                    STATUS_STYLES[order.status] ?? STATUS_STYLES.draft
                  }`}
                >
                  {order.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
