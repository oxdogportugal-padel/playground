"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateCartItemQuantity, removeFromCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { QuantityStepper } from "@/components/QuantityStepper";

export function CartItemRow({
  id,
  name,
  sku,
  rate,
  quantity,
  imageUrl,
}: {
  id: string;
  name: string;
  sku?: string | null;
  rate: number;
  quantity: number;
  imageUrl?: string | null;
}) {
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function setQuantity(next: number) {
    startTransition(async () => {
      await updateCartItemQuantity(id, next);
      router.refresh();
    });
  }

  function remove() {
    startTransition(async () => {
      await removeFromCart(id);
      router.refresh();
    });
  }

  return (
    <div className={`flex gap-3 py-3 ${isPending ? "opacity-60" : ""}`}>
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-background">
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl} alt="" className="h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <span className="line-clamp-2 text-sm font-medium leading-snug">{name}</span>
          <button
            type="button"
            onClick={remove}
            className="shrink-0 text-xs font-medium text-muted"
            aria-label="Remove item"
          >
            Remove
          </button>
        </div>
        {sku && <span className="text-xs text-muted">SKU {sku}</span>}
        <div className="flex items-center justify-between">
          <QuantityStepper quantity={quantity} onChange={setQuantity} />
          <span className="text-sm font-semibold">{formatMoney(rate * quantity)}</span>
        </div>
      </div>
    </div>
  );
}
