import type { GithubSnapshot } from '../../types/github';

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly retryAfterSeconds?: number,
  ) {
    super(message);
  }
}

async function parse(res: Response): Promise<GithubSnapshot> {
  const body: unknown = await res.json().catch(() => ({}));
  if (!res.ok) {
    const data = body as { error?: string; retryAfterSeconds?: number };
    throw new ApiError(data.error ?? `HTTP ${res.status}`, res.status, data.retryAfterSeconds);
  }
  return body as GithubSnapshot;
}

// Mode statis (build --mode static): tidak ada backend. Data dibaca dari file yang dibuat saat build.
export const IS_STATIC = import.meta.env.MODE === 'static';

/** Mengambil snapshot dari backend, atau dari file statis pada mode statis. Token tidak pernah sampai browser. */
export async function fetchSnapshot(signal?: AbortSignal): Promise<GithubSnapshot> {
  if (IS_STATIC) {
    const res = await fetch(`${import.meta.env.BASE_URL}data/snapshot.json`, { signal });
    return parse(res);
  }
  const res = await fetch('/api/github/snapshot', { signal, headers: { Accept: 'application/json' } });
  return parse(res);
}

export async function refreshSnapshot(signal?: AbortSignal): Promise<GithubSnapshot> {
  if (IS_STATIC) {
    throw new ApiError('Sinkronisasi ulang hanya tersedia saat backend berjalan. Data diperbarui otomatis saat build.', 501);
  }
  const res = await fetch('/api/github/refresh', {
    method: 'POST',
    signal,
    headers: { Accept: 'application/json' },
  });
  return parse(res);
}
