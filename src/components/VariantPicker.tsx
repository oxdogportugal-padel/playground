"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ZohoItem, ZohoVariantAttribute } from "@/lib/zoho";
import { addToCart } from "@/lib/cart";
import { formatMoney } from "@/lib/format";
import { QuantityStepper } from "@/components/QuantityStepper";

export function VariantPicker({
  groupId,
  groupName,
  attributes,
  items,
}: {
  groupId: string;
  groupName: string;
  attributes: ZohoVariantAttribute[];
  items: ZohoItem[];
}) {
  const sortedAttributes = useMemo(() => [...attributes].sort((a, b) => a.order - b.order), [attributes]);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const matchedItem = useMemo(() => {
    if (sortedAttributes.length === 0) return items[0];
    if (Object.keys(selected).length !== sortedAttributes.length) return undefined;
    return items.find((item) =>
      sortedAttributes.every((attr, index) => {
        const key = `attribute_option_name${index + 1}` as keyof ZohoItem;
        return item[key] === selected[attr.name];
      })
    );
  }, [items, selected, sortedAttributes]);

  const available = matchedItem ? matchedItem.available_stock ?? matchedItem.stock_on_hand : undefined;
  const inStock = matchedItem ? matchedItem.can_be_sold !== false && (available === undefined || available > 0) : false;

  function availableFor(attr: ZohoVariantAttribute, optionName: string) {
    const attrIndex = sortedAttributes.findIndex((a) => a.name === attr.name);
    const candidate = { ...selected, [attr.name]: optionName };
    return items.some((item) =>
      sortedAttributes.every((a, index) => {
        if (index === attrIndex) return true;
        const key = `attribute_option_name${index + 1}` as keyof ZohoItem;
        const wanted = candidate[a.name];
        return wanted ? item[key] === wanted : true;
      })
    ) && items.some((item) => {
      const key = `attribute_option_name${attrIndex + 1}` as keyof ZohoItem;
      return item[key] === optionName;
    });
  }

  function handleAddToCart() {
    if (!matchedItem) return;
    const variantLabel = sortedAttributes.map((attr) => selected[attr.name]).filter(Boolean).join(" / ");
    startTransition(async () => {
      await addToCart({
        itemId: matchedItem.item_id,
        groupId,
        name: variantLabel ? `${groupName} — ${variantLabel}` : groupName,
        sku: matchedItem.sku,
        rate: matchedItem.rate,
        unit: matchedItem.unit,
        imageUrl: matchedItem.image_document_id ? `/api/item-image/${matchedItem.item_id}` : undefined,
        quantity,
      });
      setAdded(true);
      router.refresh();
      setTimeout(() => setAdded(false), 2000);
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {sortedAttributes.map((attr) => (
        <div key={attr.name} className="flex flex-col gap-2">
          <span className="text-sm font-medium">{attr.name}</span>
          <div className="flex flex-wrap gap-2">
            {attr.options.map((option) => {
              const isSelected = selected[attr.name] === option.name;
              const isAvailable = availableFor(attr, option.name);
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() =>
                    setSelected((prev) => ({ ...prev, [attr.name]: option.name }))
                  }
                  className={`rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
                    isSelected
                      ? "border-brand bg-brand text-brand-foreground"
                      : isAvailable
                        ? "border-border bg-surface"
                        : "border-border bg-surface text-muted line-through opacity-50"
                  }`}
                >
                  {option.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <div className="flex items-center justify-between">
        <div>
          <div className="text-2xl font-bold">
            {matchedItem ? formatMoney(matchedItem.rate) : "Select options"}
          </div>
          {matchedItem && (
            <div className="text-sm text-muted">
              {inStock ? `${available ?? "In"} in stock` : "Out of stock"}
              {matchedItem.sku ? ` · SKU ${matchedItem.sku}` : ""}
            </div>
          )}
        </div>
        <QuantityStepper quantity={quantity} onChange={setQuantity} max={available} />
      </div>

      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!matchedItem || !inStock || isPending}
        className="rounded-xl bg-brand py-3.5 text-base font-semibold text-brand-foreground transition-opacity active:opacity-80 disabled:opacity-40"
      >
        {added ? "Added to cart ✓" : isPending ? "Adding…" : "Add to cart"}
      </button>
    </div>
  );
}
