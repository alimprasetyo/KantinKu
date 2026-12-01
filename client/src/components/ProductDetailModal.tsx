import { useEffect, useState } from 'react';
import { X, ShoppingBag, Flame } from 'lucide-react';
import type { Product } from '../types';
import { fetchProductById } from '../services/api';
import { formatRupiah } from '../utils/format';
import { Button } from './ui/Button';
import { FoodImage } from './ui/FoodImage';
import { QuantitySelector } from './ui/QuantitySelector';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [liveProduct, setLiveProduct] = useState<Product | null>(product);

  useEffect(() => {
    setQuantity(1);
    setLiveProduct(product);

    if (!product) return;

    let cancelled = false;
    fetchProductById(product.id)
      .then((fresh) => {
        if (!cancelled) setLiveProduct(fresh);
      })
      .catch(() => {
        // Pertahankan data produk awal jika refresh gagal
      });

    return () => {
      cancelled = true;
    };
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!liveProduct) return null;

  const handleAdd = () => {
    if (!liveProduct.isAvailable) return;
    onAddToCart(liveProduct, quantity);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-surface shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail produk"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-secondary shadow-sm hover:bg-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Image */}
        <div className="relative aspect-[16/10] w-full bg-gray-100">
          <FoodImage
            src={liveProduct.imageUrl}
            alt={liveProduct.name}
            className="h-full w-full"
          />
          {liveProduct.isPopular && (
            <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-primary shadow-sm">
              <Flame className="h-3.5 w-3.5 fill-primary text-primary" />
              Menu Populer
            </span>
          )}
        </div>

        {/* Details */}
        <div className="p-6">
          <span className="inline-block rounded-md bg-orange-50 px-2.5 py-1 text-xs font-semibold text-primary">
            {liveProduct.categoryName}
          </span>

          <h2
            id="product-modal-title"
            className="mt-2.5 text-2xl font-extrabold text-secondary"
          >
            {liveProduct.name}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            {liveProduct.description}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-5">
            <div>
              <span className="text-xs font-medium text-gray-400">Harga Satuan</span>
              <p className="text-xl font-extrabold text-secondary">
                {formatRupiah(liveProduct.price)}
              </p>
            </div>

            <QuantitySelector
              quantity={quantity}
              onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
              onIncrease={() => setQuantity((q) => q + 1)}
            />
          </div>

          <Button
            size="lg"
            className="mt-6 w-full"
            onClick={handleAdd}
            disabled={!liveProduct.isAvailable}
          >
            <ShoppingBag className="h-5 w-5" />
            {liveProduct.isAvailable
              ? `Tambah ke Keranjang — ${formatRupiah(liveProduct.price * quantity)}`
              : 'Menu Sedang Tidak Tersedia'}
          </Button>
        </div>
      </div>
    </div>
  );
}
