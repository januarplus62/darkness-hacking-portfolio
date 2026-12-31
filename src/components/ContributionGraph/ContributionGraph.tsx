import { useEffect, useRef, useState } from 'react';
import { IS_STATIC } from '../../services/github/client';
import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import type { ContributionData, ContributionDay, SnapshotMeta } from '../../types/github';
import { formatDateTime, formatNumber, NOT_AVAILABLE } from '../../utils/format';

const LEVEL_CLASS = [
  'bg-white/[0.04] border-white/[0.06]',
  'bg-neon/20 border-neon/20',
  'bg-neon/40 border-neon/40',
  'bg-neon/70 border-neon/70 shadow-[0_0_6px_rgba(57,255,20,0.6)]',
  'bg-neon border-neon shadow-[0_0_10px_rgba(57,255,20,0.9)]',
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_LABELS: Record<number, string> = { 1: 'Sen', 3: 'Rab', 5: 'Jum' };

const STATUS_TEXT: Record<SnapshotMeta['status'], string> = {
  live: 'LIVE',
  partial: 'PARTIAL',
  cached: 'CACHED',
  offline: 'OFFLINE',
};

function dateLabel(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

interface Props {
  contributions: ContributionData | null;
  meta: SnapshotMeta | null;
  loading: boolean;
  refreshing: boolean;
  cooldownSeconds: number;
  error: string | null;
  onRefresh: () => void;
}

/** Contribution heatmap cyberpunk dari data GitHub yang nyata. Tidak mengklaim real-time. */
export function ContributionGraph({ contributions, meta, loading, refreshing, cooldownSeconds, error, onRefresh }: Props) {
  const [hover, setHover] = useState<{ date: string; count: number; x: number; y: number } | null>(null);

  // Susun per minggu (kolom). Hari pertama dimulai dari hari Minggu; sel kosong = null.
  const days = contributions?.days ?? [];
  // Di layar sempit grid lebih lebar dari kartu: mulai dari bulan terbaru, bukan dari setahun lalu.
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasDays = days.length > 0;
  useEffect(() => {
    const el = scrollRef.current;
    if (hasDays && el) el.scrollLeft = el.scrollWidth;
  }, [hasDays]);
  const weeks: (ContributionDay | null)[][] = [];
  if (days.length) {
    const firstDow = new Date(`${days[0]?.date}T00:00:00Z`).getUTCDay();
    const padded: (ContributionDay | null)[] = [...Array<null>(firstDow).fill(null), ...days];
    for (let i = 0; i < padded.length; i += 7) weeks.push(padded.slice(i, i + 7));
  }
  const monthMarks: { col: number; label: string }[] = [];
  let lastMonth = -1;
  weeks.forEach((w, col) => {
    const first = w.find((d): d is ContributionDay => d !== null);
    if (!first) return;
    const m = new Date(`${first.date}T00:00:00Z`).getUTCMonth();
    if (m !== lastMonth) {
      monthMarks.push({ col, label: MONTHS[m] ?? '' });
      lastMonth = m;
    }
  });

  // Hindari label bulan pertama bertabrakan dengan bulan kedua di awal grid.
  const visibleMarks = monthMarks.filter((m, i) => !(i === 0 && monthMarks[1] && monthMarks[1].col - m.col < 3));

  const total = contributions?.total ?? null;
  const firstYear = days[0]?.date.slice(0, 4);
  const lastYear = days.at(-1)?.date.slice(0, 4);
  const year = firstYear ? (firstYear === lastYear ? firstYear : `${firstYear}–${lastYear}`) : NOT_AVAILABLE;
  const conn = meta?.status ?? (error ? 'offline' : 'cached');
  const busiest = days.reduce<ContributionDay | null>((top, d) => (!top || d.count > top.count ? d : top), null);
  const graphSummary =
    `Grafik kontribusi GitHub ${year}: ${total === null ? NOT_AVAILABLE : formatNumber(total)} kontribusi dalam setahun terakhir.` +
    (busiest && busiest.count > 0 ? ` Terbanyak ${formatNumber(busiest.count)} pada ${dateLabel(busiest.date)}.` : '');
  const showDay = (el: HTMLElement, d: ContributionDay) => {
    const r = el.getBoundingClientRect();
    setHover({ date: d.date, count: d.count, x: r.left + r.width / 2, y: r.top });
  };
  const ConnIcon = conn === 'offline' ? WifiOff : Wifi;

  return (
    <div className="glass neon-border relative overflow-hidden rounded-lg p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs text-electric">$ gh api users/januarplus62/contributions --year {year}</p>
          <p className="mt-2 font-display text-2xl text-neon glow-text">
            {total === null ? NOT_AVAILABLE : formatNumber(total)}
            <span className="ml-2 font-sans text-sm text-ash">contributions in the last year</span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-2 font-mono text-[11px] text-ash">
          <span className={`flex items-center gap-1.5 rounded border px-2 py-1 ${conn === 'live' ? 'border-neon/50 text-neon' : conn === 'offline' ? 'border-blood/50 text-blood' : 'border-electric/50 text-electric'}`}>
            <ConnIcon size={12} /> {STATUS_TEXT[conn]}
            {meta?.contributionSource && <span className="text-ash">· {meta.contributionSource === 'graphql' ? 'GraphQL API' : 'public page'}</span>}
          </span>
          <span>
            Last synchronized: <span className="text-[#cfe9cf]">{formatDateTime(meta?.lastSynchronized)}</span>
          </span>
          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing || cooldownSeconds > 0 || IS_STATIC}
            title={IS_STATIC ? "Tersedia saat backend berjalan" : undefined}
            className="flex items-center gap-1.5 rounded border border-neon/50 px-3 py-1.5 text-neon transition hover:bg-neon/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RefreshCw size={12} className={refreshing ? 'animate-spin' : ''} />
            {refreshing ? 'SYNCING...' : cooldownSeconds > 0 ? `WAIT ${cooldownSeconds}s` : 'REFRESH'}
          </button>
        </div>
      </div>

      {meta?.errors?.length ? (
        <p className="mt-3 font-mono text-[11px] text-blood">
          Sinkronisasi terakhir belum lengkap ({meta.errors.length} sumber gagal). Menampilkan data terakhir yang tersimpan.
        </p>
      ) : null}
      {error && <p className="mt-2 font-mono text-[11px] text-blood">Backend: {error}</p>}

      <div ref={scrollRef} className="relative mt-6 overflow-x-auto pb-2" role="region" aria-label="Grafik kontribusi" tabIndex={0}>
        {loading && !contributions ? (
          <div className="relative h-[120px] overflow-hidden rounded border border-electric/20 p-4 font-mono text-xs text-electric" role="status">
            <div className="scan-line" />
            $ loading contribution matrix<span className="cursor-blink" />
          </div>
        ) : !contributions || days.length === 0 ? (
          <p className="font-mono text-sm text-ash">
            {conn === 'offline' ? 'Data kontribusi belum tersedia dan belum ada cache. Coba REFRESH nanti.' : NOT_AVAILABLE}
          </p>
        ) : (
          <div className="relative inline-block" role="img" aria-label={graphSummary}>
            <div className="relative h-4 font-mono text-[10px] text-ash">
              {visibleMarks.map((m) => (
                <span key={`${m.col}-${m.label}`} className="absolute top-0" style={{ left: `${m.col * 15 + 34}px` }}>
                  {m.label}
                </span>
              ))}
            </div>
            <div className="mt-2 flex gap-[3px]">
              <div className="mr-1 flex flex-col justify-between py-0.5 font-mono text-[10px] text-ash" style={{ gap: '3px' }}>
                {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                  <span key={d} className="h-[12px] leading-[12px]">{DAY_LABELS[d] ?? ''}</span>
                ))}
              </div>
              {weeks.map((w, col) => (
                <div key={col} className="flex flex-col gap-[3px]">
                  {Array.from({ length: 7 }, (_, row) => {
                    const d = w[row] ?? null;
                    if (!d) return <span key={row} className="h-[12px] w-[12px]" />;
                    return (
                      // Bukan <button>: sel hanya menampilkan keterangan (onClick supaya ketukan di HP juga memunculkannya).
                      <span
                        key={row}
                        onMouseEnter={(e) => showDay(e.currentTarget, d)}
                        onMouseLeave={() => setHover(null)}
                        onClick={(e) => showDay(e.currentTarget, d)}
                        className={`h-[12px] w-[12px] rounded-[2px] border transition duration-150 hover:scale-150 hover:shadow-[0_0_12px_#39ff14] ${LEVEL_CLASS[d.level] ?? LEVEL_CLASS[0]}`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
            <div className="sticky left-0 mt-3 flex w-max items-center gap-2 font-mono text-[10px] text-ash">
              Less
              {LEVEL_CLASS.map((c, i) => (
                <span key={i} className={`inline-block h-[10px] w-[10px] rounded-[2px] border ${c}`} />
              ))}
              More
            </div>
          </div>
        )}
      </div>

      {hover && (
        <div
          role="tooltip"
          className="glass pointer-events-none fixed z-[70] whitespace-nowrap -translate-x-1/2 -translate-y-full rounded px-2 py-1 font-mono text-[11px] text-neon shadow-[0_0_12px_rgba(57,255,20,0.5)]"
          // Jaga setengah lebar keterangan (maks. ±8.5rem) agar tidak keluar dari tepi layar.
          style={{ left: `clamp(8.5rem, ${hover.x}px, calc(100vw - 8.5rem))`, top: hover.y - 8 }}
        >
          <span className="text-white">{formatNumber(hover.count)} contributions</span> · {dateLabel(hover.date)}
        </div>
      )}

      <div className="scanlines pointer-events-none absolute inset-0 opacity-30" aria-hidden="true" />
      {refreshing && <div className="scan-line" aria-hidden="true" />}
      <p className="mt-4 font-mono text-[10px] text-ash">
        Data diambil dari GitHub saat sinkronisasi. Bukan streaming real-time; tekan REFRESH untuk memperbarui (dibatasi cooldown).
      </p>
    </div>
  );
}
