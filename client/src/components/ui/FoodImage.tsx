import { useState } from 'react';
import { UtensilsCrossed } from 'lucide-react';
import { cn } from '../../lib/utils';

interface FoodImageProps {
  src?: string;
  alt: string;
  className?: string;
}

export function FoodImage({ src, alt, className }: FoodImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={cn(
          'flex flex-col items-center justify-center bg-orange-50 text-orange-400',
          className
        )}
        role="img"
        aria-label={alt}
      >
        <UtensilsCrossed className="h-8 w-8 mb-1 opacity-70" />
        <span className="text-xs font-medium text-orange-500/80 px-2 text-center line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setHasError(true)}
      className={cn('object-cover', className)}
    />
  );
}
