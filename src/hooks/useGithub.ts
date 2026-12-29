import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, fetchSnapshot, refreshSnapshot } from '../services/github/client';
import type { GithubSnapshot } from '../types/github';

const AUTO_REFRESH_MS = 10 * 60 * 1000;

export interface GithubState {
  snapshot: GithubSnapshot | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  cooldownSeconds: number;
  refresh: () => void;
}

/** Memuat data GitHub dari backend, memperbarui berkala, dan menangani refresh manual. */
export function useGithub(): GithubState {
  const [snapshot, setSnapshot] = useState<GithubSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const mounted = useRef(true);

  const load = useCallback(async (fn: (s?: AbortSignal) => Promise<GithubSnapshot>, signal?: AbortSignal) => {
    try {
      const data = await fn(signal);
      if (!mounted.current) return;
      setSnapshot(data);
      setError(null);
      setCooldownSeconds(0);
    } catch (err) {
      if (!mounted.current || (err instanceof DOMException && err.name === 'AbortError')) return;
      if (err instanceof ApiError && err.status === 429) {
        setCooldownSeconds(err.retryAfterSeconds ?? 60);
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Koneksi ke backend gagal');
      }
    } finally {
      if (mounted.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const ctrl = new AbortController();
    // Pengambilan data eksternal: setState hanya terjadi setelah await di dalam load().
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load(fetchSnapshot, ctrl.signal);
    const timer = window.setInterval(() => void load(fetchSnapshot), AUTO_REFRESH_MS);
    return () => {
      mounted.current = false;
      ctrl.abort();
      window.clearInterval(timer);
    };
  }, [load]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const t = window.setTimeout(() => setCooldownSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearTimeout(t);
  }, [cooldownSeconds]);

  const refresh = useCallback(() => {
    if (refreshing || cooldownSeconds > 0) return;
    setRefreshing(true);
    void load(refreshSnapshot);
  }, [load, refreshing, cooldownSeconds]);

  return { snapshot, loading, refreshing, error, cooldownSeconds, refresh };
}
