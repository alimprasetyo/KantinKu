import { Banknote, FileText, Phone, User, X } from 'lucide-react';
import type { Order, OrderStatus } from '../types';
import { formatDate, formatRupiah } from '../utils/format';
import { OrderStatusBadge } from './OrderStatusBadge';
import { Button } from './ui/Button';
import { FoodImage } from './ui/FoodImage';

export const ALLOWED_NEXT_STATUSES: Record<
  OrderStatus,
  Array<{ status: OrderStatus; label: string; variant: 'primary' | 'danger' }>
> = {
  pending: [
    { status: 'processing', label: 'Proses Pesanan', variant: 'primary' },
    { status: 'cancelled', label: 'Batalkan', variant: 'danger' },
  ],
  processing: [
    { status: 'ready', label: 'Siap Diambil', variant: 'primary' },
    { status: 'cancelled', label: 'Batalkan', variant: 'danger' },
  ],
  ready: [
    { status: 'completed', label: 'Selesaikan Pesanan', variant: 'primary' },
    { status: 'cancelled', label: 'Batalkan', variant: 'danger' },
  ],
  completed: [],
  cancelled: [],
};

interface AdminOrderDetailModalProps {
  order: Order | null;
  isUpdating: boolean;
  onClose: () => void;
  onUpdateStatus: (orderId: number, status: OrderStatus) => void;
}

export function AdminOrderDetailModal({
  order,
  isUpdating,
  onClose,
  onUpdateStatus,
}: AdminOrderDetailModalProps) {
  if (!order) return null;

  const nextActions = ALLOWED_NEXT_STATUSES[order.status];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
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
              {order.orderCode}
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              {formatDate(order.createdAt)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pesanan"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-secondary hover:bg-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm font-medium text-gray-500">
            Status Saat Ini
          </span>
          <OrderStatusBadge status={order.status} />
        </div>

        {/* Customer Info */}
        <div className="mt-4 space-y-2 rounded-xl border border-border bg-background p-4 text-sm">
          <div className="flex items-center gap-2 text-secondary">
            <User className="h-4 w-4 text-gray-400" />
            <span className="font-semibold">{order.customerName}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Phone className="h-4 w-4 text-gray-400" />
            <span>{order.customerPhone}</span>
          </div>
          <div className="flex items-center gap-2 text-gray-600">
            <Banknote className="h-4 w-4 text-gray-400" />
            <span>Tunai saat Ambil (Cash on Pickup)</span>
          </div>
          {order.notes && (
            <div className="flex items-start gap-2 border-t border-border pt-2 text-gray-600">
              <FileText className="mt-0.5 h-4 w-4 shrink-0 text-gray-400" />
              <span>Catatan: {order.notes}</span>
            </div>
          )}
        </div>

        {/* Ordered Items */}
        <h3 className="mt-5 text-sm font-bold text-secondary">
          Daftar Produk Dipesan
        </h3>
        <ul className="mt-2 divide-y divide-border">
          {order.items.map((item) => (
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
            {formatRupiah(order.totalPrice)}
          </span>
        </div>

        {/* Status Actions */}
        {nextActions.length > 0 && (
          <div className="mt-5 border-t border-border pt-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Perbarui Status Pesanan
            </p>
            <div className="flex flex-wrap gap-2.5">
              {nextActions.map((action) => (
                <Button
                  key={action.status}
                  variant={action.variant}
                  size="sm"
                  disabled={isUpdating}
                  onClick={() => onUpdateStatus(order.id, action.status)}
                  className="flex-1"
                >
                  {action.label}
                </Button>
              ))}
            </div>
          </div>
        )}

        <Button
          variant="outline"
          className="mt-4 w-full"
          onClick={onClose}
        >
          Tutup
        </Button>
      </div>
    </div>
  );
}
