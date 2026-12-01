import { Plus, Flame } from 'lucide-react';
import type { Product } from '../types';
import { formatRupiah } from '../utils/format';
import { Button } from './ui/Button';
import { FoodImage } from './ui/FoodImage';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({
  product,
  onSelect,
  onAddToCart,
}: ProductCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* Image area (clickable) */}
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-gray-100 text-left focus-visible:outline-none"
      >
        <FoodImage
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
        />
        {product.isPopular && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-primary shadow-sm backdrop-blur-sm">
            <Flame className="h-3.5 w-3.5 fill-primary text-primary" />
            Populer
          </span>
        )}
      </button>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
          {product.categoryName}
        </span>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1 text-left focus-visible:outline-none"
        >
          <h3 className="text-base font-bold text-secondary group-hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
        </button>

        <p className="mt-1.5 text-sm text-gray-500 line-clamp-2 flex-1">
          {product.description}
        </p>

        <div className="mt-4 flex items-center justify-between gap-2 pt-2 border-t border-gray-100">
          <span className="text-base font-extrabold text-secondary">
            {formatRupiah(product.price)}
          </span>
          <Button
            size="sm"
            onClick={() => onAddToCart(product)}
            aria-label={`Tambah ${product.name} ke keranjang`}
          >
            <Plus className="h-4 w-4" />
            Tambah
          </Button>
        </div>
      </div>
    </article>
  );
}
