import { useEffect, useMemo, useState } from "react";
import { getProducts } from "../services/api";
import ProductGrid from "../components/Product/ProductGrid";

export default function CatalogPage() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        setIsLoading(true);
        const data = await getProducts();
        setProducts(data);
      } catch {
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    }
    load();
  }, []);

  const categories = useMemo(() => {
    const unique = [...new Set(products.map((p) => p.category))];
    return unique.sort();
  }, [products]);

  const filtered = activeCategory ? products.filter((p) => p.category === activeCategory) : products;

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold tracking-tight text-text-primary">Catálogo de Produtos</h1>

      <div className="mb-8 flex flex-wrap gap-2">
        <button
          onClick={() => setActiveCategory(null)}
          className={`rounded-full px-4 py-2 text-sm font-medium transition-all duration-200 ${!activeCategory ? "bg-primary text-white" : "bg-surface text-text-secondary hover:bg-gray-100 border border-border"}`}
        >
          Todos
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition-all duration-200 ${activeCategory === cat ? "bg-primary text-white" : "bg-surface text-text-secondary hover:bg-gray-100 border border-border"}`}
          >
            {cat}
          </button>
        ))}
      </div>

      <ProductGrid products={filtered} isLoading={isLoading} />
    </div>
  );
}
