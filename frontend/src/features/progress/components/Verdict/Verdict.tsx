import { useTranslation } from 'react-i18next';
import { useFormat } from '@/hooks/useFormat';
import type { Progress } from '../../types/progress.types';
import { TrackBadge } from './TrackBadge';

export function Verdict({ progress }: { progress: Progress }) {
  const { t } = useTranslation();
  const { tonsPerYear } = useFormat();
  const { onTrack, gap, targetYear } = progress;

  return (
    <section
      className={`rounded-lg border-l-8 bg-white p-6 ring-1 ring-slate-200 ${onTrack ? 'border-good' : 'border-critical'}`}
    >
      <p className="text-2xl">
        <TrackBadge onTrack={onTrack} />
      </p>
      <p className="mt-2 text-ink-muted">
        {onTrack
          ? t('progress.onTrackDetail', { year: targetYear })
          : t('progress.offTrackDetail', {
              year: targetYear,
              gap: tonsPerYear(gap),
            })}
      </p>
    </section>
  );
}
