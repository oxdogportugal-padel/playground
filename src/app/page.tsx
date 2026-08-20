import { loadCatalog } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;

  let cards: Awaited<ReturnType<typeof loadCatalog>>["cards"] = [];
  let configError: string | null = null;
  try {
    ({ cards } = await loadCatalog({ searchText: q }));
  } catch (error) {
    configError = error instanceof Error ? error.message : "Could not load the catalog.";
  }

  if (configError) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
        <p className="font-semibold">Catalog unavailable</p>
        <p className="text-sm text-muted">{configError}</p>
        <p className="mt-2 text-xs text-muted">
          Check the Zoho environment variables described in the README.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 px-4 py-4">
      <SearchBar defaultValue={q} />

      {q && (
        <p className="text-sm text-muted">
          {cards.length} result{cards.length === 1 ? "" : "s"} for &ldquo;{q}&rdquo;
        </p>
      )}

      {cards.length === 0 ? (
        <div className="flex flex-col items-center gap-2 py-16 text-center text-muted">
          <p className="font-medium">No products found</p>
          <p className="text-sm">Try a different search term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 pb-4">
          {cards.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
