import ProductCard from "./ProductCard";

function SkeletonCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-xl border border-border bg-surface shadow-sm">
      <div className="h-48 bg-gray-200" />
      <div className="p-6">
        <div className="mb-2 h-4 w-16 rounded bg-gray-200" />
        <div className="mb-1 h-5 w-3/4 rounded bg-gray-200" />
        <div className="mb-4 h-7 w-1/3 rounded bg-gray-200" />
        <div className="h-10 w-full rounded-lg bg-gray-200" />
      </div>
    </div>
  );
}

export default function ProductGrid({ products, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
