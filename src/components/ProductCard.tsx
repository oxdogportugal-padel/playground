import Link from "next/link";
import type { CatalogCard } from "@/lib/catalog";
import { formatMoney } from "@/lib/format";

export function ProductCard({ product }: { product: CatalogCard }) {
  const priceLabel =
    product.minRate === product.maxRate
      ? formatMoney(product.minRate)
      : `${formatMoney(product.minRate)} – ${formatMoney(product.maxRate)}`;

  return (
    <Link
      href={`/product/${product.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface"
    >
      <div className="relative aspect-square w-full overflow-hidden bg-background">
        {product.imageItemId ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/api/item-image/${product.imageItemId}`}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform group-active:scale-95"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="h-10 w-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 3.75h18M3 15V4.5A1.5 1.5 0 014.5 3h15A1.5 1.5 0 0121 4.5v10.5m-18 0h18m-18 0v4.5A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5V15" />
            </svg>
          </div>
        )}
        {!product.inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-foreground/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-background">
            Out of stock
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-0.5 px-3 py-2.5">
        {product.brand && (
          <span className="text-[11px] font-medium uppercase tracking-wide text-muted">
            {product.brand}
          </span>
        )}
        <span className="line-clamp-2 text-sm font-medium leading-snug">{product.name}</span>
        <span className="mt-1 text-sm font-semibold">{priceLabel}</span>
        {product.variantCount > 1 && (
          <span className="text-xs text-muted">{product.variantCount} options</span>
        )}
      </div>
    </Link>
  );
}
