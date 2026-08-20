import Link from "next/link";
import { getCart } from "@/lib/cart";
import { CartItemRow } from "@/components/CartItemRow";
import { formatMoney } from "@/lib/format";

export default async function CartPage() {
  const { items, total } = await getCart();

  if (items.length === 0) {
    return (
      <div className="flex min-h-[70svh] flex-col items-center justify-center gap-3 px-6 text-center">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="h-14 w-14 text-muted">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 1.94-4.693 2.436-7.152.083-.41-.235-.798-.653-.798H5.106M7.5 14.25L5.106 5.272" />
        </svg>
        <p className="font-medium">Your cart is empty</p>
        <p className="text-sm text-muted">Browse the catalog to add products.</p>
        <Link
          href="/"
          className="mt-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-foreground"
        >
          Browse catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col px-4 py-4">
      <h1 className="mb-2 text-lg font-bold">Your cart</h1>
      <div className="divide-y divide-border">
        {items.map((item) => (
          <CartItemRow
            key={item.id}
            id={item.id}
            name={item.name}
            sku={item.sku}
            rate={item.rate}
            quantity={item.quantity}
            imageUrl={item.imageUrl}
          />
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
        <span className="text-sm text-muted">Subtotal</span>
        <span className="text-lg font-bold">{formatMoney(total)}</span>
      </div>
      <p className="mt-1 text-xs text-muted">Taxes calculated at checkout.</p>

      <Link
        href="/checkout"
        className="mt-4 rounded-xl bg-brand py-3.5 text-center text-base font-semibold text-brand-foreground active:opacity-80"
      >
        Proceed to checkout
      </Link>
    </div>
  );
}
