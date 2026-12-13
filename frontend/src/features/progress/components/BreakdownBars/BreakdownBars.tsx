import { useFormat } from '@/hooks/useFormat';

type BreakdownBarsProps = { items: { label: string; value: number }[] };

/** Horizontal bars. Every value is printed, so no axis or tooltip is needed. */
export function BreakdownBars({ items }: BreakdownBarsProps) {
  const { tonsPerYear } = useFormat();
  const max = Math.max(...items.map(({ value }) => value), 1);

  return (
    <dl className="space-y-3">
      {items.map(({ label, value }) => (
        <div key={label}>
          <div className="flex justify-between gap-4 text-sm">
            <dt>{label}</dt>
            <dd className="tabular-nums">{tonsPerYear(value)}</dd>
          </div>
          <div
            aria-hidden="true"
            className="mt-1 h-3 rounded-r-sm bg-series"
            style={{ width: `${(value / max) * 100}%` }}
          />
        </div>
      ))}
    </dl>
  );
}
