import { useOpenCountdown } from '../hooks/useOpenCountdown';
import { getPreOrderEndMs, getPreOrderStartMs, getPublishAtMs } from '../lib/productAvailability';

const PHASE_COPY = {
  'pre-upcoming': { eyebrow: 'Pre-order opens in', date: getPreOrderStartMs },
  'pre-active': { eyebrow: 'Pre-order closes in', date: getPreOrderEndMs },
  'open-upcoming': { eyebrow: 'Opens in', date: getPublishAtMs },
};

export default function OpenCountdown({ product, className = '' }) {
  const { isOpen, phase, parts } = useOpenCountdown(product);
  const copy = PHASE_COPY[phase];

  if (phase === 'pre-ended' || !copy) return null;
  if (isOpen && phase !== 'pre-active') return null;

  const dateMs = copy.date(product);

  return (
    <div className={`open-countdown ${className}`.trim()} role="timer" aria-live="polite">
      <div className="open-countdown__eyebrow">{copy.eyebrow}</div>
      <div className="open-countdown__time">{parts.label}</div>
      {dateMs ? (
        <div className="open-countdown__date">
          {new Date(dateMs).toLocaleString('ko-KR', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      ) : null}
    </div>
  );
}
