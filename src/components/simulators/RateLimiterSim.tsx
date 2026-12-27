import { useEffect, useState } from 'react';
import { Zap, ShieldCheck, Send } from 'lucide-react';
import { playTick } from '../../utils/sound';

interface RuleConfig {
  endpoint: string;
  limit: number;
  windowSec: number;
}

const RULES: RuleConfig[] = [
  { endpoint: '/api/otp', limit: 3, windowSec: 15 },
  { endpoint: '/api/login', limit: 4, windowSec: 15 },
  { endpoint: '/api/search', limit: 6, windowSec: 10 },
  { endpoint: '/api/export', limit: 2, windowSec: 20 },
];

interface LogEntry {
  id: number;
  ts: string;
  endpoint: string;
  status: 200 | 429;
  msg: string;
}

export function RateLimiterSim() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [hits, setHits] = useState<Record<string, number[]>>({});
  const [blockedUntil, setBlockedUntil] = useState<Record<string, number>>({});
  const [logs, setLogs] = useState<LogEntry[]>([
    { id: 1, ts: 'INIT', endpoint: '/api/otp', status: 200, msg: 'RateLimitAspect initialized (sliding window)' },
  ]);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [seq, setSeq] = useState(2);

  const rule = RULES[selectedIdx];

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(id);
  }, []);

  const pruneWindow = (endpoint: string, windowSec: number, current: number) => {
    const cutoff = current - windowSec * 1000;
    return (hits[endpoint] ?? []).filter((t) => t > cutoff);
  };

  const activeHits = pruneWindow(rule.endpoint, rule.windowSec, nowMs);
  const blockedLeftSec = Math.max(0, Math.ceil(((blockedUntil[rule.endpoint] ?? 0) - nowMs) / 1000));

  const formatTime = () =>
    new Date().toLocaleTimeString('en-GB', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const fireRequests = (count: number) => {
    const t0 = Date.now();
    const cutoff = t0 - rule.windowSec * 1000;
    let bucket = (hits[rule.endpoint] ?? []).filter((t) => t > cutoff);
    let blockExp = blockedUntil[rule.endpoint] ?? 0;
    const newLogs: LogEntry[] = [];
    let nextSeq = seq;
    let hadBlock = false;

    for (let i = 0; i < count; i++) {
      const ts = formatTime();
      if (blockExp > t0 || bucket.length >= rule.limit) {
        hadBlock = true;
        const oldest = bucket[0] ?? t0;
        if (blockExp <= t0) {
          blockExp = oldest + rule.windowSec * 1000;
        }
        const retryAfter = Math.max(1, Math.ceil((blockExp - t0) / 1000));
        newLogs.push({
          id: nextSeq++,
          ts,
          endpoint: rule.endpoint,
          status: 429,
          msg: `BLOCKED · Retry-After: ${retryAfter}s`,
        });
      } else {
        bucket = [...bucket, t0];
        newLogs.push({
          id: nextSeq++,
          ts,
          endpoint: rule.endpoint,
          status: 200,
          msg: `ALLOWED (${bucket.length}/${rule.limit} in ${rule.windowSec}s)`,
        });
      }
    }

    playTick(hadBlock ? 'alert' : 'confirm');
    setHits((prev) => ({ ...prev, [rule.endpoint]: bucket }));
    if (blockExp > t0) {
      setBlockedUntil((prev) => ({ ...prev, [rule.endpoint]: blockExp }));
    }
    setLogs((prev) => [...newLogs.reverse(), ...prev].slice(0, 5));
    setSeq(nextSeq);
  };

  const unblock = () => {
    playTick('switch');
    setHits((prev) => ({ ...prev, [rule.endpoint]: [] }));
    setBlockedUntil((prev) => ({ ...prev, [rule.endpoint]: 0 }));
    setLogs((prev) =>
      [
        {
          id: seq,
          ts: formatTime(),
          endpoint: rule.endpoint,
          status: 200 as const,
          msg: 'ADMIN_UNBLOCK → window cleared live',
        },
        ...prev,
      ].slice(0, 5)
    );
    setSeq((s) => s + 1);
  };

  const used = Math.min(rule.limit, activeHits.length);
  const slots = Array.from({ length: rule.limit }, (_, i) => (i < used ? '█' : '░')).join('');

  return (
    <div className="console-scanlines space-y-4 border border-[var(--line)] bg-[var(--bg-elev)] p-4 font-mono-tech text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
        <span>SIM: SLIDING_WINDOW_@RateLimit</span>
        <span style={{ color: blockedLeftSec > 0 ? 'var(--bad)' : 'var(--ok)' }}>
          {blockedLeftSec > 0 ? `● HTTP 429 (RETRY ${blockedLeftSec}s)` : '● HTTP 200 READY'}
        </span>
      </div>

      {/* Endpoint tabs */}
      <div className="flex flex-wrap gap-1.5">
        {RULES.map((r, i) => (
          <button
            key={r.endpoint}
            type="button"
            onClick={() => {
              playTick('switch');
              setSelectedIdx(i);
            }}
            className={`border px-2.5 py-1 text-[10px] transition-colors cursor-pointer ${
              i === selectedIdx
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
            }`}
          >
            {r.endpoint} ({r.limit}/{r.windowSec}s)
          </button>
        ))}
      </div>

      {/* Live Sliding Window Bar */}
      <div className="border border-[var(--line)] bg-[var(--bg)] p-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <span className="text-[var(--ink-muted)]">
            WINDOW: <span className="text-[var(--ink)]">[{slots}]</span> {used}/{rule.limit}
          </span>
          <span className="text-[10px] text-[var(--ink-faint)]">
            Map&lt;Client:Endpoint, List&lt;Long&gt;&gt;
          </span>
        </div>

        {blockedLeftSec > 0 && (
          <div className="mt-2 border border-[var(--bad)] bg-[var(--bad-soft)] px-2.5 py-1.5 text-[10px] text-[var(--bad)]">
            HTTP 429 Too Many Requests · Retry-After: {blockedLeftSec}s · X-RateLimit-Remaining: 0
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fireRequests(1)}
            className="inline-flex items-center gap-1.5 border border-[var(--line-strong)] bg-[var(--bg-elev)] px-3 py-1.5 text-[10px] uppercase tracking-[0.08em] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <Send className="h-3 w-3" />
            FIRE 1 REQ
          </button>
          <button
            type="button"
            onClick={() => fireRequests(rule.limit + 2)}
            className="inline-flex items-center gap-1.5 border border-[var(--accent)] bg-[var(--accent-soft)] px-3 py-1.5 text-[10px] uppercase tracking-[0.08em] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white cursor-pointer"
          >
            <Zap className="h-3 w-3" />
            BURST x{rule.limit + 2}
          </button>
          <button
            type="button"
            onClick={unblock}
            className="inline-flex items-center gap-1.5 border border-[var(--line)] bg-[var(--bg-elev)] px-3 py-1.5 text-[10px] uppercase tracking-[0.08em] text-[var(--ok)] hover:border-[var(--ok)] cursor-pointer"
          >
            <ShieldCheck className="h-3 w-3" />
            UNBLOCK
          </button>
        </div>
      </div>

      {/* Live traffic log */}
      <div className="space-y-1 border border-[var(--line)] bg-[var(--bg)] p-2.5 text-[10px]">
        <div className="mb-1 border-b border-[var(--line)] pb-1 text-[9px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
          TRAFFIC_LOGS (MYSQL JDBCTEMPLATE SIM)
        </div>
        {logs.map((entry) => (
          <div key={entry.id} className="flex items-center gap-2 truncate">
            <span className="shrink-0 text-[var(--ink-faint)]">{entry.ts}</span>
            <span
              className="shrink-0 font-bold"
              style={{ color: entry.status === 200 ? 'var(--ok)' : 'var(--bad)' }}
            >
              {entry.status}
            </span>
            <span className="shrink-0 text-[var(--ink-secondary)]">{entry.endpoint}</span>
            <span className="truncate text-[var(--ink-muted)]">{entry.msg}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
