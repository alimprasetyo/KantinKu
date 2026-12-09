import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Search,
  Eye,
  X,
  Banknote,
  Calendar,
  User,
  Phone,
  FileText,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import {
  extractApiErrorMessage,
  fetchOrderByIdApi,
  fetchOrdersApi,
  verifyCustomerOrderAccessApi,
} from '../services/api';
import type { Order } from '../types';
import { formatDate, formatRupiah } from '../utils/format';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { Button } from '../components/ui/Button';
import { FoodImage } from '../components/ui/FoodImage';

function OrdersSkeleton() {
  return (
    <div className="mt-6 space-y-4">
      {Array.from({ length: 3 }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-2xl border border-border bg-surface p-5 shadow-sm animate-pulse space-y-4"
        >
          <div className="flex justify-between">
            <div className="h-4 w-40 rounded bg-gray-200" />
            <div className="h-6 w-24 rounded-full bg-gray-200" />
          </div>
          <div className="h-4 w-2/3 rounded bg-gray-100" />
          <div className="flex justify-between items-center">
            <div className="h-3 w-48 rounded bg-gray-100" />
            <div className="h-9 w-28 rounded-lg bg-gray-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrdersPage() {
  const { savedOrderTokens, registerOrderToken } = useOrders();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Form lacak pesanan (butuh kode pesanan lengkap + nomor HP)
  const [showLookup, setShowLookup] = useState(false);
  const [lookupCode, setLookupCode] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);

  const loadOrders = useCallback(async () => {
    if (savedOrderTokens.length === 0) {
      setOrders([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchOrdersApi(savedOrderTokens);
      setOrders(data);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Gagal memuat riwayat pesanan dari server.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [savedOrderTokens]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleOpenDetail = async (order: Order) => {
    setSelectedOrder(order);
    if (!order.accessToken) return;
    try {
      const freshOrder = await fetchOrderByIdApi(order.id, order.accessToken);
      setSelectedOrder(freshOrder);
    } catch {
      // Pertahankan data pesanan yang sudah ada jika refresh gagal
    }
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);

    if (!lookupCode.trim() || !lookupPhone.trim()) {
      setLookupError('Masukkan kode pesanan lengkap dan nomor HP Anda.');
      return;
    }

    setIsLookingUp(true);
    try {
      const found = await verifyCustomerOrderAccessApi(
        lookupCode.trim(),
        lookupPhone.trim()
      );
      if (found.accessToken) {
        registerOrderToken(found.accessToken);
      }
      setLookupCode('');
      setLookupPhone('');
      setShowLookup(false);
      setSelectedOrder(found);
    } catch (err) {
      setLookupError(
        extractApiErrorMessage(
          err,
          'Pesanan tidak ditemukan atau nomor HP tidak sesuai.'
        )
      );
    } finally {
      setIsLookingUp(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-secondary sm:text-3xl">
            Pesanan Saya
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Pantau riwayat dan status terkini pesanan kantin Anda.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowLookup((prev) => !prev)}
            className="h-10"
          >
            <Search className="h-4 w-4" />
            Lacak Pesanan
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={loadOrders}
            disabled={isLoading}
            aria-label="Muat ulang status pesanan"
            className="h-10 shrink-0"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`}
            />
            <span className="hidden sm:inline">Muat Ulang</span>
          </Button>
        </div>
      </div>

      {/* Form Lacak Pesanan dari Perangkat Lain */}
      {showLookup && (
        <form
          onSubmit={handleLookupSubmit}
          className="mt-5 rounded-2xl border border-border bg-surface p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-secondary">
              Lacak Pesanan dari Perangkat Lain
            </h2>
            <button
              type="button"
              onClick={() => setShowLookup(false)}
              className="text-gray-400 hover:text-secondary"
              aria-label="Tutup form lacak"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-1 text-xs text-gray-500">
            Masukkan kode pesanan lengkap dan nomor HP yang digunakan saat checkout.
          </p>

          {lookupError && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700 border border-red-200">
              {lookupError}
            </p>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="Kode (cth: KTK-20261209-1234)"
              className="h-10 rounded-xl border border-border bg-white px-3.5 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <input
              type="tel"
              value={lookupPhone}
              onChange={(e) => setLookupPhone(e.target.value)}
              placeholder="Nomor HP saat checkout"
              className="h-10 rounded-xl border border-border bg-white px-3.5 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <Button type="submit" size="md" disabled={isLookingUp}>
              {isLookingUp ? 'Memeriksa...' : 'Cari Pesanan'}
            </Button>
          </div>
        </form>
      )}

      {error && (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-6 py-12 text-center">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <h2 className="mt-3 text-base font-bold text-secondary">
            Gagal Memuat Pesanan
          </h2>
          <p className="mt-1 max-w-md text-sm text-gray-600">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={loadOrders}
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {!error && isLoading && <OrdersSkeleton />}

      {!error && !isLoading && orders.length === 0 && (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-primary">
            <ClipboardList className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-secondary">
            Belum Ada Pesanan
          </h2>
          <p className="mt-1 max-w-sm text-sm text-gray-500">
            Anda belum membuat pesanan di perangkat ini. Yuk pesan makanan
            favoritmu atau gunakan tombol Lacak Pesanan!
          </p>
          <Link to="/" className="mt-5">
            <Button>Pesan Sekarang</Button>
          </Link>
        </div>
      )}

      {!error && !isLoading && orders.length > 0 && (
        <div className="mt-6 space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition-shadow hover:shadow-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-extrabold text-secondary">
                    {order.orderCode}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatDate(order.createdAt)}
                  </span>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-secondary">
                    {order.items
                      .map((item) => `${item.quantity}x ${item.productName}`)
                      .join(', ')}
                  </p>
                  <p className="text-xs text-gray-500">
                    Pemesan: {order.customerName} ({order.customerPhone})
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="text-left sm:text-right">
                    <span className="text-xs text-gray-400">Total Bayar</span>
                    <p className="text-base font-extrabold text-primary">
                      {formatRupiah(order.totalPrice)}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDetail(order)}
                  >
                    <Eye className="h-4 w-4" />
                    Lihat Detail
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-surface p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <p className="text-xs font-medium text-gray-400">Detail Pesanan</p>
                <h2 className="text-xl font-extrabold text-secondary">
                  {selectedOrder.orderCode}
                </h2>
                <p className="mt-0.5 text-xs text-gray-500">
                  {formatDate(selectedOrder.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Tutup detail pesanan"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-secondary hover:bg-gray-200"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">
                Status Pesanan
              </span>
              <OrderStatusBadge status={selectedOrder.status} />
            </div>

            <div className="mt-4 space-y-2 rounded-xl bg-background p-4 text-sm border border-border">
              <div className="flex items-center gap-2 text-secondary">
                <User className="h-4 w-4 text-gray-400" />
                <span className="font-semibold">{selectedOrder.customerName}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Phone className="h-4 w-4 text-gray-400" />
                <span>{selectedOrder.customerPhone}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Banknote className="h-4 w-4 text-gray-400" />
                <span>Tunai saat Ambil (Cash on Pickup)</span>
              </div>
              {selectedOrder.notes && (
                <div className="flex items-start gap-2 text-gray-600 pt-1 border-t border-border">
                  <FileText className="h-4 w-4 text-gray-400 shrink-0 mt-0.5" />
                  <span>Catatan: {selectedOrder.notes}</span>
                </div>
              )}
            </div>

            <h3 className="mt-5 text-sm font-bold text-secondary">
              Daftar Menu Dipesan
            </h3>
            <ul className="mt-2 divide-y divide-border">
              {selectedOrder.items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-3">
                  <FoodImage
                    src={item.imageUrl}
                    alt={item.productName}
                    className="h-12 w-12 shrink-0 rounded-lg"
                  />
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-secondary">
                      {item.productName}
                    </p>
                    <p className="text-xs text-gray-400">
                      {item.quantity} x {formatRupiah(item.unitPrice)}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-secondary">
                    {formatRupiah(item.subtotal)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <span className="text-base font-bold text-secondary">
                Total Pembayaran
              </span>
              <span className="text-xl font-extrabold text-primary">
                {formatRupiah(selectedOrder.totalPrice)}
              </span>
            </div>

            <Button
              variant="outline"
              className="mt-5 w-full"
              onClick={() => setSelectedOrder(null)}
            >
              Tutup
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
