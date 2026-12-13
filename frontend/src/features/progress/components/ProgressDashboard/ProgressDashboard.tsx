import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';
import { QueryView } from '@/components/shared/QueryView';
import { Card } from '@/components/ui/Card';
import { useProgress } from '../../hooks/useProgress';
import { BreakdownBars } from '../BreakdownBars/BreakdownBars';
import { StatTiles } from '../StatTiles/StatTiles';
import { Verdict } from '../Verdict/Verdict';

// The chart library is larger than the rest of the app.
const ProjectionChart = lazy(async () => ({
  default: (await import('../ProjectionChart/ProjectionChart')).ProjectionChart,
}));

export function ProgressDashboard({ citySlug }: { citySlug: string }) {
  const { t } = useTranslation();
  const query = useProgress(citySlug);

  return (
    <QueryView query={query}>
      {(progress) => (
        <div className="space-y-4">
          <Verdict progress={progress} />
          <StatTiles progress={progress} />
          <Card
            title={t('progress.projection')}
            hint={t('progress.projectionHint')}
          >
            <Suspense fallback={<div className="h-80" />}>
              <ProjectionChart progress={progress} />
            </Suspense>
          </Card>
          <div className="grid gap-4 md:grid-cols-2">
            <Card title={t('progress.bySector')}>
              <BreakdownBars
                items={progress.bySector.map((item) => ({
                  label: t(`sector.${item.sector}`),
                  value: item.annualReduction,
                }))}
              />
            </Card>
            <Card title={t('progress.byStatus')}>
              <BreakdownBars
                items={progress.byStatus.map((item) => ({
                  label: t(`status.${item.status}`),
                  value: item.annualReduction,
                }))}
              />
            </Card>
          </div>
        </div>
      )}
    </QueryView>
  );
}
