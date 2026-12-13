import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useFormat } from '@/hooks/useFormat';
import type { Progress } from '../../types/progress.types';

export function StatTiles({ progress }: { progress: Progress }) {
  const { t } = useTranslation();
  const { tonsPerYear, percent } = useFormat();
  const { baselineEmissions, totalReduction, targetYear } = progress;
  const share = totalReduction / baselineEmissions;

  return (
    <dl className="grid gap-4 md:grid-cols-3">
      <Tile label={t('city.baselineEmissions')}>
        {tonsPerYear(baselineEmissions)}
      </Tile>
      <Tile
        label={t('progress.totalReduction')}
        detail={
          <>
            <div
              aria-hidden="true"
              className="mt-3 h-2 overflow-hidden rounded-full bg-series-track"
            >
              <div
                className="h-full bg-series"
                style={{ width: `${Math.min(share, 1) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-ink-muted">
              {t('progress.shareOfBaseline', { share: percent(share) })}
            </p>
          </>
        }
      >
        {tonsPerYear(totalReduction)}
      </Tile>
      <Tile label={t('city.netZeroTarget')}>{targetYear}</Tile>
    </dl>
  );
}

type TileProps = { label: string; detail?: ReactNode; children: ReactNode };

function Tile({ label, detail, children }: TileProps) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <dt className="text-sm text-ink-muted">{label}</dt>
      <dd>
        <p className="mt-1 text-2xl font-semibold">{children}</p>
        {detail}
      </dd>
    </div>
  );
}
