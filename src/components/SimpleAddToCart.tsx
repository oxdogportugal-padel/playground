"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addToCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { QuantityStepper } from "@/components/QuantityStepper";

export function SimpleAddToCart({
  itemId,
  name,
  sku,
  rate,
  unit,
  imageUrl,
  available,
  inStock,
}: {
  itemId: string;
  name: string;
  sku?: string;
  rate: number;
  unit?: string;
  imageUrl?: string;
  available?: number;
  inStock: boolean;
}) {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  function handleAddToCart() {
    startTransition(async () => {
      await addToCart({ itemId, name, sku, rate, unit, imageUrl, quantity });
      setAdded(true);
      router.refresh();
      setTimeout(() => setAdded(false), 2000);
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">{formatMoney(rate)}</div>
          <div className="text-sm text-muted">
            {inStock ? `${available ?? "In"} in stock` : "Out of stock"}
            {sku ? ` · SKU ${sku}` : ""}
          </div>
        </div>
        <QuantityStepper quantity={quantity} onChange={setQuantity} max={available} />
      </div>

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!inStock || isPending}
        className="rounded-xl bg-brand py-3.5 text-base font-semibold text-brand-foreground transition-opacity active:opacity-80 disabled:opacity-40"
      >
        {added ? "Added to cart ✓" : isPending ? "Adding…" : "Add to cart"}
      </button>
    </div>
  );
}
