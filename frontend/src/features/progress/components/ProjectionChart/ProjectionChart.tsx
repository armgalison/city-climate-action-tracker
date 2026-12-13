import { useTranslation } from 'react-i18next';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceDot,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFormat } from '@/hooks/useFormat';
import type { Progress } from '../../types/progress.types';

const SERIES = 'var(--color-series)';
const INK = 'var(--color-ink)';
const INK_MUTED = 'var(--color-ink-muted)';

export function ProjectionChart({ progress }: { progress: Progress }) {
  const { t } = useTranslation();
  const { tonsPerYear, compact } = useFormat();
  const { projection, baselineEmissions } = progress;
  const last = projection[projection.length - 1];
  const baselineLabel = t('progress.baselineLine', {
    value: tonsPerYear(baselineEmissions),
  });

  return (
    <>
      <div className="h-80 text-xs">
        <ResponsiveContainer>
          <AreaChart
            data={projection}
            title={t('progress.projection')}
            margin={{ top: 24, right: 48, bottom: 0, left: 0 }}
          >
            <CartesianGrid vertical={false} stroke="var(--color-grid)" />
            <XAxis
              dataKey="year"
              tickLine={false}
              tick={{ fill: INK_MUTED }}
              minTickGap={24}
            />
            <YAxis
              domain={[0, 'auto']}
              tickFormatter={compact}
              tickLine={false}
              axisLine={false}
              tick={{ fill: INK_MUTED }}
            />
            <Tooltip
              formatter={(value) => [
                tonsPerYear(Number(value)),
                t('progress.projectedEmissions'),
              ]}
              itemStyle={{ color: INK }}
              cursor={{ stroke: INK_MUTED }}
            />
            <ReferenceLine
              y={baselineEmissions}
              ifOverflow="extendDomain"
              stroke={INK_MUTED}
              strokeWidth={1.5}
              strokeDasharray="6 4"
              label={{
                value: baselineLabel,
                position: 'insideBottomRight',
                fill: INK_MUTED,
              }}
            />
            <Area
              dataKey="emissions"
              stroke={SERIES}
              strokeWidth={2}
              fill={SERIES}
              fillOpacity={0.1}
              isAnimationActive={false}
              activeDot={{ r: 5, stroke: 'white', strokeWidth: 2 }}
            />
            <ReferenceDot
              x={last.year}
              y={last.emissions}
              r={5}
              fill={SERIES}
              stroke="white"
              strokeWidth={2}
              ifOverflow="visible"
              label={{
                value: compact(last.emissions),
                position: 'top',
                fill: INK,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-brand">
          {t('progress.showTable')}
        </summary>
        <table className="mt-2 w-full max-w-sm text-left">
          <thead className="border-b border-slate-300 text-ink-muted">
            <tr>
              <th className="py-1 font-medium">{t('progress.year')}</th>
              <th className="py-1 text-right font-medium">
                {t('progress.projectedEmissions')}
              </th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {projection.map(({ year, emissions }) => (
              <tr key={year}>
                <td className="py-1">{year}</td>
                <td className="py-1 text-right">{tonsPerYear(emissions)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  );
}
