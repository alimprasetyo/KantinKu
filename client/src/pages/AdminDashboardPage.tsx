import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChefHat,
  Clock,
  Eye,
  PackageCheck,
  RefreshCw,
  ShoppingBag,
} from 'lucide-react';
import { useAdminAuth } from '../context/AdminAuthContext';
import {
  extractApiErrorMessage,
  fetchAdminDashboardApi,
  updateAdminOrderStatusApi,
} from '../services/api';
import type { AdminDashboardData, Order, OrderStatus } from '../types';
import { formatDate, formatRupiah } from '../utils/format';
import { OrderStatusBadge } from '../components/OrderStatusBadge';
import { AdminOrderDetailModal } from '../components/AdminOrderDetailModal';
import { Button } from '../components/ui/Button';

export function AdminDashboardPage() {
  const { token } = useAdminAuth();
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchAdminDashboardApi(token);
      setData(res);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, 'Gagal memuat data dashboard admin.')
      );
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleUpdateStatus = async (orderId: number, status: OrderStatus) => {
    if (!token) return;
    setIsUpdating(true);
    try {
      const updated = await updateAdminOrderStatusApi(token, orderId, status);
      setSelectedOrder(updated);
      await loadDashboard();
    } catch (err) {
      alert(extractApiErrorMessage(err, 'Gagal memperbarui status pesanan.'));
    } finally {
      setIsUpdating(false);
    }
  };

  const statCards = data
    ? [
        {
          label: 'Pesanan Hari Ini',
          value: data.stats.todayTotal,
          icon: ShoppingBag,
          color: 'bg-orange-50 text-primary',
        },
        {
          label: 'Menunggu (Pending)',
          value: data.stats.pendingCount,
          icon: Clock,
          color: 'bg-amber-50 text-amber-600',
        },
        {
          label: 'Diproses (Processing)',
          value: data.stats.processingCount,
          icon: ChefHat,
          color: 'bg-orange-50 text-orange-600',
        },
        {
          label: 'Siap Diambil (Ready)',
          value: data.stats.readyCount,
          icon: PackageCheck,
          color: 'bg-emerald-50 text-emerald-600',
        },
        {
          label: 'Selesai (Completed)',
          value: data.stats.completedCount,
          icon: CheckCircle2,
          color: 'bg-green-50 text-green-600',
        },
      ]
    : [];

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-secondary">
            Dashboard Kantin
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Ringkasan pesanan masuk dan status pelayanan hari ini.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={loadDashboard}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Muat Ulang
        </Button>
      </div>

      {error && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-red-200 bg-red-50/70 px-6 py-10 text-center">
          <AlertCircle className="h-8 w-8 text-red-600" />
          <p className="mt-2 text-sm font-semibold text-red-700">{error}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={loadDashboard}
          >
            Coba Lagi
          </Button>
        </div>
      )}

      {isLoading && !error && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="h-28 rounded-2xl border border-border bg-surface p-5 animate-pulse"
            >
              <div className="h-4 w-24 rounded bg-gray-200" />
              <div className="mt-4 h-7 w-12 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      )}

      {!isLoading && !error && data && (
        <>
          {/* Stat Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-500">
                      {card.label}
                    </span>
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.color}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-3xl font-extrabold text-secondary">
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Recent Orders */}
          <section className="rounded-2xl border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2 className="text-base font-extrabold text-secondary">
                  Pesanan Terbaru
                </h2>
                <p className="text-xs text-gray-500">
                  5 pesanan terakhir yang masuk ke sistem.
                </p>
              </div>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Kelola Semua
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {data.recentOrders.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-gray-500">
                Belum ada pesanan yang masuk.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-background text-xs font-semibold uppercase text-gray-500">
                    <tr>
                      <th className="px-6 py-3.5">Kode</th>
                      <th className="px-6 py-3.5">Customer</th>
                      <th className="px-6 py-3.5">Waktu</th>
                      <th className="px-6 py-3.5">Total</th>
                      <th className="px-6 py-3.5">Status</th>
                      <th className="px-6 py-3.5 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {data.recentOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-gray-50/70">
                        <td className="px-6 py-4 font-bold text-secondary whitespace-nowrap">
                          {order.orderCode}
                        </td>
                        <td className="px-6 py-4">
                          <p className="font-semibold text-secondary">
                            {order.customerName}
                          </p>
                          <p className="text-xs text-gray-400">
                            {order.customerPhone}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="px-6 py-4 font-bold text-secondary whitespace-nowrap">
                          {formatRupiah(order.totalPrice)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <OrderStatusBadge status={order.status} />
                        </td>
                        <td className="px-6 py-4 text-right whitespace-nowrap">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="h-4 w-4" />
                            Detail
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      <AdminOrderDetailModal
        order={selectedOrder}
        isUpdating={isUpdating}
        onClose={() => setSelectedOrder(null)}
        onUpdateStatus={handleUpdateStatus}
      />
    </div>
  );
}
