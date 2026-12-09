import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ClipboardList,
  Eye,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  extractApiErrorMessage,
  fetchAdminOrderByIdApi,
  fetchAdminOrdersApi,
  updateAdminOrderStatusApi,
} from '../services/api';
import type { Order, OrderStatus } from '../types';
import { formatDate, formatRupiah } from '../utils/format';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import {
  AdminOrderDetailModal,
  ALLOWED_NEXT_STATUSES,
} from '../components/AdminOrderDetailModal';
import { Button } from '../components/ui/Button';

const STATUS_FILTER_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'Semua Status' },
  { value: 'pending', label: 'Menunggu (Pending)' },
  { value: 'processing', label: 'Diproses (Processing)' },
  { value: 'ready', label: 'Siap Diambil (Ready)' },
  { value: 'completed', label: 'Selesai (Completed)' },
  { value: 'cancelled', label: 'Dibatalkan (Cancelled)' },
];

export function AdminOrdersPage() {
  const { token } = useAdminAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updatingOrderId, setUpdatingOrderId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAdminOrdersApi(token, {
        search: search.trim() || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        date: dateFilter || undefined,
      });
      setOrders(data);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Gagal memuat daftar pesanan admin.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [token, search, statusFilter, dateFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOrders();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadOrders]);

  const handleOpenDetail = async (order: Order) => {
    setSelectedOrder(order);
    if (!token) return;
    try {
      const fresh = await fetchAdminOrderByIdApi(token, order.id);
      setSelectedOrder(fresh);
    } catch {
      // Pertahankan data yang sudah ada
    }
  };

  const handleUpdateStatus = async (orderId: number, nextStatus: OrderStatus) => {
    if (!token) return;
    setActionError(null);
    setUpdatingOrderId(orderId);
    try {
      const updated = await updateAdminOrderStatusApi(token, orderId, nextStatus);
      setOrders((prev) =>
        prev.map((item) => (item.id === orderId ? updated : item))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(updated);
      }
    } catch (err) {
      setActionError(
        extractApiErrorMessage(err, 'Gagal memperbarui status pesanan.')
      );
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-secondary">
            Manajemen Pesanan
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola pesanan masuk, lihat detail item, dan perbarui status pesanan.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadOrders}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </Button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode pesanan, nama, no. HP..."
            className="h-10 w-full rounded-xl border border-border bg-white pl-10 pr-3.5 text-sm text-secondary placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter status pesanan"
          className="h-10 rounded-xl border border-border bg-white px-3.5 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          {STATUS_FILTER_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            aria-label="Filter tanggal pesanan"
            className="h-10 flex-1 rounded-xl border border-border bg-white px-3.5 text-sm text-secondary focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
          {dateFilter && (
            <button
              type="button"
              onClick={() => setDateFilter('')}
              aria-label="Hapus filter tanggal"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-border text-gray-500 hover:bg-gray-100"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            className="text-red-500 hover:text-red-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-6 py-10 text-center">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>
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

      {isLoading && !error && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-2xl border border-border bg-surface animate-pulse"
            />
          ))}
        </div>
      )}

      {!isLoading && !error && orders.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface px-6 py-14 text-center">
          <ClipboardList className="h-10 w-10 text-primary/70" />
          <h2 className="mt-3 text-base font-bold text-secondary">
            Tidak Ada Pesanan Ditemukan
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Coba ubah filter pencarian, status, atau tanggal pesanan.
          </p>
        </div>
      )}

      {!isLoading && !error && orders.length > 0 && (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-background text-xs font-semibold uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-3.5">Kode Pesanan</th>
                    <th className="px-5 py-3.5">Customer</th>
                    <th className="px-5 py-3.5">Tanggal & Waktu</th>
                    <th className="px-5 py-3.5">Total</th>
                    <th className="px-5 py-3.5">Pembayaran</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((order) => {
                    const nextActions = ALLOWED_NEXT_STATUSES[order.status];
                    const isRowUpdating = updatingOrderId === order.id;

                    return (
                      <tr key={order.id} className="hover:bg-gray-50/70">
                        <td className="px-5 py-4 font-bold text-secondary whitespace-nowrap">
                          {order.orderCode}
                        </td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-secondary">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-gray-400">
                            {order.customerPhone}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-xs text-gray-500 whitespace-nowrap">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-5 py-4 font-bold text-secondary whitespace-nowrap">
                          {formatRupiah(order.totalPrice)}
                        </td>
                        <td className="px-5 py-4 text-xs text-gray-500 whitespace-nowrap">
                          Tunai saat Ambil
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            {nextActions.map((action) => (
                              <Button
                                key={action.status}
                                variant={action.variant}
                                size="sm"
                                disabled={isRowUpdating}
                                onClick={() =>
                                  handleUpdateStatus(order.id, action.status)
                                }
                              >
                                {action.label}
                              </Button>
                            ))}
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenDetail(order)}
                            >
                              <Eye className="h-4 w-4" />
                              Detail
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile / Tablet Cards */}
          <div className="space-y-4 lg:hidden">
            {orders.map((order) => {
              const nextActions = ALLOWED_NEXT_STATUSES[order.status];
              const isRowUpdating = updatingOrderId === order.id;

              return (
                <article
                  key={order.id}
                  className="rounded-2xl border border-border bg-surface p-4 shadow-sm space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-border pb-3">
                    <div>
                      <p className="text-sm font-extrabold text-secondary">
                        {order.orderCode}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatDate(order.createdAt)}
                      </p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>

                  <div className="flex justify-between text-sm">
                    <div>
                      <p className="font-semibold text-secondary">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-gray-500">
                        {order.customerPhone} • Tunai saat Ambil
                      </p>
                    </div>
                    <p className="font-extrabold text-primary">
                      {formatRupiah(order.totalPrice)}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenDetail(order)}
                    >
                      <Eye className="h-4 w-4" />
                      Detail
                    </Button>
                    {nextActions.map((action) => (
                      <Button
                        key={action.status}
                        variant={action.variant}
                        size="sm"
                        disabled={isRowUpdating}
                        onClick={() =>
                          handleUpdateStatus(order.id, action.status)
                        }
                      >
                        {action.label}
                      </Button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      <AdminOrderDetailModal
        order={selectedOrder}
        isUpdating={updatingOrderId === selectedOrder?.id}
        onClose={() => setSelectedOrder(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
