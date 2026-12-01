import { useCallback, useEffect, useState } from 'react';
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
  const { savedOrderIds } = useOrders();
  const [orders, setOrders] = useState<Order[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const loadOrders = useCallback(async () => {
    const query = searchQuery.trim();

    if (!query && savedOrderIds.length === 0) {
      setOrders([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      let data: Order[];
      if (query) {
        const isOrderCode = query.toUpperCase().startsWith('KTK-');
        data = await fetchOrdersApi(
          isOrderCode ? { code: query } : { phone: query }
        );
      } else {
        data = await fetchOrdersApi({ ids: savedOrderIds.join(',') });
      }
      setOrders(data);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Gagal memuat riwayat pesanan dari server.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [savedOrderIds, searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const handleOpenDetail = async (order: Order) => {
    setSelectedOrder(order);
    try {
      const freshOrder = await fetchOrderByIdApi(order.id);
      setSelectedOrder(freshOrder);
    } catch {
      // Tetap tampilkan data pesanan yang sudah ada jika refresh gagal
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
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari no. HP atau kode KTK-..."
              aria-label="Cari pesanan"
              className="h-10 w-full rounded-xl border border-border bg-surface pl-10 pr-4 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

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
            {searchQuery
              ? 'Tidak ada pesanan yang cocok dengan nomor HP atau kode pesanan tersebut.'
              : 'Anda belum membuat pesanan di perangkat ini. Yuk pesan makanan favoritmu atau cari dengan nomor HP!'}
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
