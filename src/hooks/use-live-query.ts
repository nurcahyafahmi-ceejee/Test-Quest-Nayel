import { useCallback, useEffect, useRef, useState } from "react";
import { subscribeDb } from "@/services";
import { APP_CONFIG } from "@/config/app";

/**
 * Menjalankan fetcher dan mengulanginya saat data berubah (dan berkala),
 * mensimulasikan Supabase Realtime. Ganti dengan React Query + channel saat migrasi.
 */
export function useLiveQuery<T>(fetcher: () => Promise<T>, deps: unknown[], poll = true) {
  const [data, setData] = useState<T | undefined>(undefined);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const ref = useRef(fetcher);
  ref.current = fetcher;

  const run = useCallback(async () => {
    try {
      setData(await ref.current());
      setError(null);
    } catch (e) {
      setError(e as Error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    void run();
    const unsub = subscribeDb(() => void run());
    const t = poll ? window.setInterval(() => void run(), APP_CONFIG.pollIntervalMs) : undefined;
    return () => {
      unsub();
      if (t) window.clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, error, loading, refetch: run };
}
