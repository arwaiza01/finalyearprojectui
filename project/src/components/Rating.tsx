import { Star } from 'lucide-react';

export function Rating({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <div className="flex items-center gap-1">
      <Star size={size} className="fill-amber-400 text-amber-400" />
      <span className="font-semibold text-sm">{value.toFixed(1)}</span>
    </div>
  );
}
