import { useEffect, useState } from 'react';
import {
  canPurchase,
  formatCountdown,
  getCountdownTargetMs,
  getPurchasePhase,
} from '../lib/productAvailability';

export function useOpenCountdown(product) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const phase = getPurchasePhase(product);
    const target = getCountdownTargetMs(product);
    if (!target || !['pre-upcoming', 'pre-active', 'open-upcoming'].includes(phase)) {
      return undefined;
    }
    const tick = () => setNow(Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [product?.id, product?.preOrder, product?.preOrderStartAt, product?.preOrderEndAt, product?.publishAt, product?.showBeforeOpen]);

  const phase = getPurchasePhase(product, now);
  const target = getCountdownTargetMs(product, now);
  const remainingMs = target ? Math.max(0, target - now) : 0;
  const isOpen = canPurchase(product, now);

  return {
    isOpen,
    phase,
    remainingMs,
    parts: formatCountdown(remainingMs),
  };
}
