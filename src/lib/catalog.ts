import { listItems, type ZohoItem } from "@/lib/zoho";

export type CatalogCard = {
  id: string; // "g-<group_id>" or "i-<item_id>"
  type: "group" | "item";
  refId: string; // group_id or item_id
  name: string;
  brand?: string;
  sku?: string;
  minRate: number;
  maxRate: number;
  imageItemId?: string;
  inStock: boolean;
  variantCount: number;
};

export async function loadCatalog(opts: { page?: number; searchText?: string } = {}) {
  const { items, page_context } = await listItems(opts);
  const sellable = items.filter((item) => item.can_be_sold !== false);

  const groups = new Map<string, ZohoItem[]>();
  const standalone: ZohoItem[] = [];

  for (const item of sellable) {
    if (item.group_id) {
      const list = groups.get(item.group_id) ?? [];
      list.push(item);
      groups.set(item.group_id, list);
    } else {
      standalone.push(item);
    }
  }

  const cards: CatalogCard[] = [];

  for (const [groupId, variants] of groups) {
    const rates = variants.map((v) => v.rate);
    const inStockVariant = variants.find(
      (v) => (v.available_stock ?? v.stock_on_hand ?? 0) > 0
    );
    cards.push({
      id: `g-${groupId}`,
      type: "group",
      refId: groupId,
      name: variants[0].group_name || variants[0].name,
      brand: variants[0].brand,
      minRate: Math.min(...rates),
      maxRate: Math.max(...rates),
      imageItemId: (inStockVariant ?? variants[0]).image_document_id
        ? (inStockVariant ?? variants[0]).item_id
        : undefined,
      inStock: variants.some((v) => (v.available_stock ?? v.stock_on_hand ?? 0) > 0),
      variantCount: variants.length,
    });
  }

  for (const item of standalone) {
    cards.push({
      id: `i-${item.item_id}`,
      type: "item",
      refId: item.item_id,
      name: item.name,
      brand: item.brand,
      sku: item.sku,
      minRate: item.rate,
      maxRate: item.rate,
      imageItemId: item.image_document_id ? item.item_id : undefined,
      inStock: (item.available_stock ?? item.stock_on_hand ?? 0) > 0,
      variantCount: 1,
    });
  }

  cards.sort((a, b) => a.name.localeCompare(b.name));

  return { cards, hasMorePage: page_context.has_more_page, page: page_context.page };
}
