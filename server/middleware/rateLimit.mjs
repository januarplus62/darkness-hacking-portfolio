// Membatasi permintaan refresh paksa agar GitHub API tidak dipanggil berlebihan.
export function createRefreshLimiter(cooldownMs, now = () => Date.now()) {
  let lastAllowed = Number.NEGATIVE_INFINITY;
  return {
    /** @returns {{allowed: boolean, retryAfterSeconds: number}} */
    check() {
      const t = now();
      const wait = lastAllowed + cooldownMs - t;
      if (wait > 0) return { allowed: false, retryAfterSeconds: Math.ceil(wait / 1000) };
      lastAllowed = t;
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
