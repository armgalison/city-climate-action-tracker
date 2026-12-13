import { useTranslation } from 'react-i18next';

export function TrackBadge({ onTrack }: { onTrack: boolean }) {
  const { t } = useTranslation();

  return (
    <span className="inline-flex items-center gap-2 font-semibold">
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={`size-5 ${onTrack ? 'text-good' : 'text-critical'}`}
      >
        <circle cx="10" cy="10" r="10" fill="currentColor" />
        <path
          d={onTrack ? 'M5.5 10.5l3 3 6-7' : 'M6.5 6.5l7 7m0-7l-7 7'}
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {t(onTrack ? 'progress.onTrack' : 'progress.offTrack')}
    </span>
  );
}
