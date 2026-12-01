import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Banknote,
  CheckCircle2,
  ClipboardList,
  Loader2,
  ShoppingBag,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { extractApiErrorMessage } from '../services/api';
import type { Order } from '../types';
import { formatRupiah } from '../utils/format';
import { Button } from '../components/ui/Button';

interface FormErrors {
  customerName?: string;
  customerPhone?: string;
}

export function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const { submitOrder } = useOrders();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!customerName.trim() || customerName.trim().length < 2) {
      nextErrors.customerName = 'Nama lengkap minimal 2 karakter.';
    }
    const phoneDigits = customerPhone.replace(/\D/g, '');
    if (!phoneDigits || phoneDigits.length < 9 || phoneDigits.length > 15) {
      nextErrors.customerPhone =
        'Masukkan nomor HP / WhatsApp yang valid (9–15 digit).';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!validate() || items.length === 0) return;

    setIsSubmitting(true);
    try {
      const newOrder = await submitOrder({
        customerName,
        customerPhone,
        notes,
        items,
      });
      clearCart();
      setPlacedOrder(newOrder);
    } catch (err) {
      setSubmitError(
        extractApiErrorMessage(err, 'Gagal membuat pesanan. Silakan coba lagi.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Halaman Konfirmasi Berhasil
  if (placedOrder) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-border bg-surface p-8 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-secondary">
            Pesanan Berhasil Dibuat!
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Pesanan Anda telah dikirim ke kantin. Silakan pantau status pesanan
            dan bayar tunai saat mengambil makanan.
          </p>

          <div className="mt-6 rounded-2xl bg-background p-4 text-left text-sm space-y-2 border border-border">
            <div className="flex justify-between">
              <span className="text-gray-500">Kode Pesanan</span>
              <span className="font-bold text-secondary">
                {placedOrder.orderCode}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Nama Pemesan</span>
              <span className="font-semibold text-secondary">
                {placedOrder.customerName}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Metode Pembayaran</span>
              <span className="font-semibold text-secondary">
                Tunai saat Ambil
              </span>
            </div>
            <div className="flex justify-between border-t border-border pt-2">
              <span className="font-bold text-secondary">Total Bayar</span>
              <span className="font-extrabold text-primary">
                {formatRupiah(placedOrder.totalPrice)}
              </span>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link to="/pesanan" className="flex-1">
              <Button size="lg" className="w-full">
                <ClipboardList className="h-4 w-4" />
                Lihat Pesanan Saya
              </Button>
            </Link>
            <Link to="/" className="flex-1">
              <Button variant="outline" size="lg" className="w-full">
                Kembali ke Menu
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 sm:px-6 text-center">
        <div className="rounded-3xl border border-dashed border-border bg-surface p-10">
          <ShoppingBag className="mx-auto h-12 w-12 text-primary/70" />
          <h1 className="mt-4 text-xl font-extrabold text-secondary">
            Belum Ada Item untuk Checkout
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Tambahkan menu ke keranjang terlebih dahulu sebelum melakukan checkout.
          </p>
          <Link to="/" className="mt-6 inline-block">
            <Button>Kembali ke Menu</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        to="/keranjang"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-secondary transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Keranjang
      </Link>

      <h1 className="mt-3 text-2xl font-extrabold text-secondary sm:text-3xl">
        Checkout Pesanan
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        Lengkapi data diri Anda untuk konfirmasi pengambilan di kantin.
      </p>

      {submitError && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">Pesanan Tidak Dapat Diproses</p>
            <p className="mt-0.5">{submitError}</p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 grid gap-8 lg:grid-cols-3"
      >
        {/* Left: Customer Form & Payment */}
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="text-lg font-bold text-secondary">Informasi Pemesan</h2>

            <div className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="customerName"
                  className="block text-sm font-semibold text-secondary"
                >
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>
                <input
                  id="customerName"
                  type="text"
                  value={customerName}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (errors.customerName) {
                      setErrors((prev) => ({ ...prev, customerName: undefined }));
                    }
                  }}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-gray-50"
                />
                {errors.customerName && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="customerPhone"
                  className="block text-sm font-semibold text-secondary"
                >
                  Nomor HP / WhatsApp <span className="text-red-500">*</span>
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  value={customerPhone}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setCustomerPhone(e.target.value);
                    if (errors.customerPhone) {
                      setErrors((prev) => ({ ...prev, customerPhone: undefined }));
                    }
                  }}
                  placeholder="Contoh: 081234567890"
                  className="mt-1.5 h-11 w-full rounded-xl border border-border bg-white px-3.5 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-gray-50"
                />
                {errors.customerPhone && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {errors.customerPhone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="orderNotes"
                  className="block text-sm font-semibold text-secondary"
                >
                  Catatan Pesanan{' '}
                  <span className="text-gray-400 font-normal">(Opsional)</span>
                </label>
                <textarea
                  id="orderNotes"
                  rows={3}
                  value={notes}
                  disabled={isSubmitting}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Sambal dipisah, es batu sedikit, atau diambil jam 12.15"
                  className="mt-1.5 w-full rounded-xl border border-border bg-white p-3.5 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-gray-50"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
            <h2 className="text-lg font-bold text-secondary">Metode Pembayaran</h2>
            <div className="mt-4 flex items-start gap-3.5 rounded-xl border-2 border-primary bg-primary-light/60 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                <Banknote className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-secondary">
                  Tunai saat Ambil (Cash on Pickup)
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
                  Lakukan pembayaran langsung secara tunai di konter kantin saat
                  pesanan Anda sudah berstatus &ldquo;Siap Diambil&rdquo;.
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Right: Order Summary */}
        <aside className="h-fit rounded-2xl border border-border bg-surface p-6 shadow-sm">
          <h2 className="text-lg font-extrabold text-secondary">
            Ringkasan Pesanan
          </h2>

          <ul className="mt-4 divide-y divide-border">
            {items.map(({ product, quantity }) => (
              <li
                key={product.id}
                className="flex justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-secondary">
                    {quantity}x {product.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {formatRupiah(product.price)} / porsi
                  </p>
                </div>
                <span className="font-bold text-secondary shrink-0">
                  {formatRupiah(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 border-t border-border pt-4 flex items-center justify-between">
            <span className="text-base font-bold text-secondary">Total Bayar</span>
            <span className="text-xl font-extrabold text-primary">
              {formatRupiah(totalPrice)}
            </span>
          </div>

          <Button
            type="submit"
            size="lg"
            className="mt-6 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin" />
                Memproses Pesanan...
              </>
            ) : (
              'Buat Pesanan'
            )}
          </Button>
        </aside>
      </form>
    </div>
  );
}
