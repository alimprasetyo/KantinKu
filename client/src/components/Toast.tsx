import { CheckCircle2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export function Toast() {
  const { toastMessage, dismissToast } = useCart();

  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-xl bg-secondary px-4 py-3 text-sm font-medium text-white shadow-lg">
      <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
      <span>{toastMessage}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Tutup notifikasi"
        className="text-gray-400 hover:text-white transition-colors"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
