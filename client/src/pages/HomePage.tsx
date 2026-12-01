import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Flame,
  Sparkles,
  Clock,
  ArrowRight,
  Utensils,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';
import type { Category, Product } from '../types';
import {
  extractApiErrorMessage,
  fetchCategories,
  fetchProducts,
} from '../services/api';
import { useCart } from '../context/CartContext';
import { ProductCard } from '../components/ProductCard';
import { ProductDetailModal } from '../components/ProductDetailModal';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';

function ProductSkeletonGrid() {
  return (
    <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div
          key={idx}
          className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm animate-pulse"
        >
          <div className="aspect-[4/3] w-full bg-gray-200" />
          <div className="p-4 space-y-3">
            <div className="h-3 w-20 rounded bg-gray-200" />
            <div className="h-5 w-3/4 rounded bg-gray-200" />
            <div className="h-3 w-full rounded bg-gray-100" />
            <div className="h-3 w-2/3 rounded bg-gray-100" />
            <div className="pt-2 flex items-center justify-between border-t border-gray-100">
              <div className="h-5 w-24 rounded bg-gray-200" />
              <div className="h-9 w-24 rounded-lg bg-gray-200" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function HomePage() {
  const { addItem } = useCart();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<number | 'all'>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const loadMenuData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [catsData, prodsData] = await Promise.all([
        fetchCategories(),
        fetchProducts(),
      ]);
      setCategories(catsData);
      setProducts(prodsData);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Gagal memuat daftar menu dari server.')
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMenuData();
  }, [loadMenuData]);

  const popularProducts = useMemo(
    () => products.filter((p) => p.isPopular && p.isAvailable),
    [products]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'all' || product.categoryId === selectedCategory;
      const matchesSearch =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [products, searchQuery, selectedCategory]);

  const showPopularSection =
    !isLoading &&
    !error &&
    selectedCategory === 'all' &&
    searchQuery.trim() === '' &&
    popularProducts.length > 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-secondary px-6 py-8 text-white sm:px-10 sm:py-12 shadow-sm">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-orange-300">
            <Sparkles className="h-3.5 w-3.5" />
            Kantin Kampus Digital
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Pesan Makanan Kantin <span className="text-primary">Tanpa Antre</span>
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-300 sm:text-base">
            Pilih menu favoritmu dari ponsel, pesan lebih awal sebelum jam
            istirahat, dan ambil langsung di konter saat pesanan siap.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a href="#daftar-menu">
              <Button size="lg">
                Jelajahi Menu
                <ArrowRight className="h-4 w-4" />
              </Button>
            </a>
            <Link to="/pesanan">
              <Button
                variant="outline"
                size="lg"
                className="border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                <Clock className="h-4 w-4" />
                Cek Pesanan Saya
              </Button>
            </Link>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-64 w-64 rounded-full bg-primary/15 blur-2xl"
        />
      </section>

      {/* Search & Category Filter */}
      <section id="daftar-menu" className="mt-8 space-y-4">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nasi goreng, ayam geprek, es teh..."
              aria-label="Cari makanan atau minuman"
              className="h-11 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={cn(
                'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                selectedCategory === 'all'
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-surface text-gray-600 border border-border hover:bg-gray-50'
              )}
            >
              Semua Menu
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSelectedCategory(category.id)}
                className={cn(
                  'shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                  selectedCategory === category.id
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface text-gray-600 border border-border hover:bg-gray-50'
                )}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Error State */}
      {error && (
        <div className="mt-8 flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-6 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-bold text-secondary">
            Gagal Memuat Menu
          </h2>
          <p className="mt-1 max-w-md text-sm text-gray-600">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={loadMenuData}
          >
            <RefreshCw className="h-4 w-4" />
            Coba Lagi
          </Button>
        </div>
      )}

      {/* Popular Menu Section */}
      {showPopularSection && (
        <section className="mt-10">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-primary fill-primary" />
            <h2 className="text-xl font-extrabold text-secondary">Menu Populer</h2>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Pilihan favorit mahasiswa yang paling sering dipesan hari ini.
          </p>

          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {popularProducts.map((product) => (
              <ProductCard
                key={`popular-${product.id}`}
                product={product}
                onSelect={setSelectedProduct}
                onAddToCart={(p) => addItem(p, 1)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Complete Menu Grid */}
      {!error && (
        <section className="mt-10">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-xl font-extrabold text-secondary">
                {selectedCategory === 'all'
                  ? 'Semua Menu Kantin'
                  : categories.find((c) => c.id === selectedCategory)?.name ??
                    'Menu Kantin'}
              </h2>
              {!isLoading && (
                <p className="mt-1 text-sm text-gray-500">
                  Menampilkan {filteredProducts.length} menu tersedia
                </p>
              )}
            </div>
          </div>

          {isLoading ? (
            <ProductSkeletonGrid />
          ) : filteredProducts.length === 0 ? (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-50 text-primary">
                <Utensils className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-secondary">
                Menu tidak ditemukan
              </h3>
              <p className="mt-1 max-w-sm text-sm text-gray-500">
                {searchQuery
                  ? `Tidak ada makanan atau minuman yang cocok dengan pencarian "${searchQuery}".`
                  : 'Belum ada menu tersedia pada kategori ini.'}
              </p>
              {(searchQuery || selectedCategory !== 'all') && (
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                >
                  Reset Pencarian
                </Button>
              )}
            </div>
          ) : (
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={setSelectedProduct}
                  onAddToCart={(p) => addItem(p, 1)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={addItem}
      />
    </div>
  );
}
