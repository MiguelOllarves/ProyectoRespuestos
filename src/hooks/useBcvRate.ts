import { useCallback, useEffect, useState } from 'react';
import {
  fetchLiveBcvRate,
  loadCachedBcvRate,
  subscribeBcvRate,
  type BcvRateSnapshot,
} from '../utils/bcvRate';

export function useBcvRate() {
  const [snapshot, setSnapshot] = useState<BcvRateSnapshot>(() => loadCachedBcvRate());
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeBcvRate((next) => {
      setSnapshot(next);
    });

    void fetchLiveBcvRate(false).then((next) => {
      setSnapshot(next);
    });

    return unsubscribe;
  }, []);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const next = await fetchLiveBcvRate(true);
      setSnapshot(next);
      return next;
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  return {
    rate: snapshot.rate,
    updatedAt: snapshot.updatedAt,
    source: snapshot.source,
    live: snapshot.live,
    isRefreshing,
    refresh,
  };
}
