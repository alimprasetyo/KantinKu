import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { Product } from '../types';
import { formatRupiah } from '../utils/format';
import { Button } from '../components/ui/Button';
import { FoodImage } from '../components/ui/FoodImage';
import { QuantitySelector } from '../components/ui/QuantitySelector';
import { ConfirmDialog } from '../components/ConfirmDialog';

export function CartPage() {
  const { items, totalItems, totalPrice, updateQuantity, removeItem } = useCart();
  const [productToRemove, setProductToRemove] = useState<Product | null>(null);

  const handleDecrease = (product: Product, currentQty: number) => {
    if (currentQty <= 1) {
      setProductToRemove(product);
    } else {
      updateQuantity(product.id, currentQty - 1);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-primary">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-secondary">
            Keranjang Belanja Kosong
          </h1>
          <p className="mt-2 max-w-md text-sm text-gray-500">
            Yuk, pilih makanan atau minuman favoritmu dari menu kantin untuk
            mulai memesan!
          </p>
          <Link to="/" className="mt-6">
            <Button size="lg">
              <ArrowLeft className="h-4 w-4" />
              Lihat Menu Kantin
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-secondary sm:text-3xl">
            Keranjang Belanja
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {totalItems} item siap untuk dipesan
          </p>
        </div>
        <Link to="/" className="hidden sm:inline-flex">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4" />
            Lanjut Belanja
          </Button>
        </Link>
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-3">
        {/* Cart Items List */}
        <div className="space-y-4 lg:col-span-2">
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <FoodImage
                src={product.imageUrl}
                alt={product.name}
                className="h-24 w-full shrink-0 rounded-xl sm:h-24 sm:w-28"
              />

              <div className="flex flex-1 flex-col">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                  {product.categoryName}
                </span>
                <h2 className="text-base font-bold text-secondary">
                  {product.name}
                </h2>
                <p className="mt-0.5 text-sm font-semibold text-primary">
                  {formatRupiah(product.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="flex items-center gap-2">
                  <QuantitySelector
                    size="sm"
                    min={0}
                    quantity={quantity}
                    onDecrease={() => handleDecrease(product, quantity)}
                    onIncrease={() => updateQuantity(product.id, quantity + 1)}
                  />
                  <button
                    type="button"
                    onClick={() => setProductToRemove(product)}
                    aria-label={`Hapus ${product.name} dari keranjang`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <p className="text-sm font-bold text-secondary">
                  Subtotal: {formatRupiah(product.price * quantity)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <aside className="h-fit rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-secondary">
            Ringkasan Pesanan
          </h2>

          <div className="mt-4 space-y-3 border-b border-border pb-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Total Item</span>
              <span className="font-medium text-secondary">{totalItems} item</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Subtotal Menu</span>
              <span className="font-medium text-secondary">
                {formatRupiah(totalPrice)}
              </span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Biaya Layanan</span>
              <span className="font-semibold text-emerald-600">Gratis</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-base font-bold text-secondary">Total Bayar</span>
            <span className="text-xl font-extrabold text-primary">
              {formatRupiah(totalPrice)}
            </span>
          </div>

          <div className="mt-6 space-y-3">
            <Link to="/checkout" className="block">
              <Button size="lg" className="w-full">
                Lanjut ke Checkout
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/" className="block sm:hidden">
              <Button variant="outline" size="md" className="w-full">
                Lanjut Belanja
              </Button>
            </Link>
          </div>
        </aside>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmDialog
        open={Boolean(productToRemove)}
        title="Hapus Item dari Keranjang?"
        description={
          productToRemove
            ? `Apakah Anda yakin ingin menghapus "${productToRemove.name}" dari keranjang belanja?`
            : ''
        }
        onConfirm={() => {
          if (productToRemove) {
            removeItem(productToRemove.id);
            setProductToRemove(null);
          }
        }}
        onCancel={() => setProductToRemove(null)}
      />
    </div>
  );
}
