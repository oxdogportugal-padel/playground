"use client";

export function QuantityStepper({
  quantity,
  onChange,
  max,
}: {
  quantity: number;
  onChange: (next: number) => void;
  max?: number;
}) {
  return (
    <div className="flex items-center rounded-xl border border-border">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, quantity - 1))}
        className="flex h-11 w-11 items-center justify-center text-lg font-medium active:bg-background"
        aria-label="Decrease quantity"
      >
        −
      </button>
      <span className="w-8 text-center text-base font-medium tabular-nums">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(max ? Math.min(max, quantity + 1) : quantity + 1)}
        className="flex h-11 w-11 items-center justify-center text-lg font-medium active:bg-background"
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
