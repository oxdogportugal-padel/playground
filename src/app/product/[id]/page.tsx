import { notFound } from "next/navigation";
import Link from "next/link";
import { getItem, getItemGroup } from "@/lib/zoho";
import { VariantPicker } from "@/components/VariantPicker";
import { SimpleAddToCart } from "@/components/SimpleAddToCart";

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [prefix, refId] = [id.slice(0, 2), id.slice(2)];

  if (prefix === "g-") {
    const group = await getItemGroup(refId).catch(() => null);
    if (!group) notFound();

    const heroImageItem = group.items.find((i) => i.image_document_id) ?? group.items[0];

    return (
      <div className="flex flex-col gap-4 pb-6">
        <BackLink />
        <Hero imageItemId={heroImageItem?.image_document_id ? heroImageItem.item_id : undefined} />
        <div className="flex flex-col gap-4 px-4">
          <div>
            {group.brand && (
              <span className="text-xs font-medium uppercase tracking-wide text-muted">
                {group.brand}
              </span>
            )}
            <h1 className="text-xl font-bold leading-snug">{group.group_name}</h1>
            {group.description && (
              <p className="mt-1 text-sm text-muted">{group.description}</p>
            )}
          </div>

          <VariantPicker
            groupId={group.group_id}
            groupName={group.group_name}
            attributes={group.attributes ?? []}
            items={group.items}
          />
        </div>
      </div>
    );
  }

  if (prefix === "i-") {
    const item = await getItem(refId).catch(() => null);
    if (!item) notFound();

    const available = item.available_stock ?? item.stock_on_hand;
    const inStock = item.can_be_sold !== false && (available === undefined || available > 0);

    return (
      <div className="flex flex-col gap-4 pb-6">
        <BackLink />
        <Hero imageItemId={item.image_document_id ? item.item_id : undefined} />
        <div className="flex flex-col gap-4 px-4">
          <div>
            {item.brand && (
              <span className="text-xs font-medium uppercase tracking-wide text-muted">
                {item.brand}
              </span>
            )}
            <h1 className="text-xl font-bold leading-snug">{item.name}</h1>
            {item.description && <p className="mt-1 text-sm text-muted">{item.description}</p>}
          </div>

          <SimpleAddToCart
            itemId={item.item_id}
            name={item.name}
            sku={item.sku}
            rate={item.rate}
            unit={item.unit}
            imageUrl={item.image_document_id ? `/api/item-image/${item.item_id}` : undefined}
            available={available}
            inStock={inStock}
          />
        </div>
      </div>
    );
  }

  notFound();
}

function BackLink() {
  return (
    <div className="px-4 pt-3">
      <Link href="/" className="inline-flex items-center gap-1 text-sm font-medium text-muted">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
        </svg>
        Back to catalog
      </Link>
    </div>
  );
}

function Hero({ imageItemId }: { imageItemId?: string }) {
  return (
    <div className="aspect-square w-full overflow-hidden bg-background">
      {imageItemId ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/item-image/${imageItemId}`}
          alt=""
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-muted">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="h-16 w-16">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909M3 3.75h18M3 15V4.5A1.5 1.5 0 014.5 3h15A1.5 1.5 0 0121 4.5v10.5m-18 0h18m-18 0v4.5A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5V15" />
          </svg>
        </div>
      )}
    </div>
  );
}
