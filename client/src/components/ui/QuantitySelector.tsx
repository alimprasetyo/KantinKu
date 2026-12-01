import { Minus, Plus } from 'lucide-react';
import { cn } from '../../lib/utils';

interface QuantitySelectorProps {
  quantity: number;
  onDecrease: () => void;
  onIncrease: () => void;
  min?: number;
  size?: 'sm' | 'md';
}

export function QuantitySelector({
  quantity,
  onDecrease,
  onIncrease,
  min = 1,
  size = 'md',
}: QuantitySelectorProps) {
  const btnSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center rounded-xl border border-border bg-white p-0.5">
      <button
        type="button"
        onClick={onDecrease}
        disabled={quantity <= min}
        aria-label="Kurangi jumlah"
        className={cn(
          btnSize,
          'inline-flex items-center justify-center rounded-lg text-secondary hover:bg-gray-100 disabled:opacity-40 disabled:pointer-events-none transition-colors'
        )}
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-[2.25rem] text-center text-sm font-semibold text-secondary">
        {quantity}
      </span>
      <button
        type="button"
        onClick={onIncrease}
        aria-label="Tambah jumlah"
        className={cn(
          btnSize,
          'inline-flex items-center justify-center rounded-lg text-secondary hover:bg-orange-50 hover:text-primary transition-colors'
        )}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
