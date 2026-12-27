import { motion } from 'framer-motion';
import {
  Phone,
  Mail,
  Copy,
  ArrowUpRight,
  Download,
  Printer,
  ArrowUp,
  Code2,
  TerminalSquare,
} from 'lucide-react';
import { GithubMark, InstagramMark } from './BrandIcons';
import { PROFILE, PROJECTS, PLAIN_TEXT_RESUME } from '../data/profile';
import type { GitHubSyncData } from '../hooks/useGitHubSync';
import { DraftingCell } from './AsciiFrame';
import { playTick } from '../utils/sound';

interface ContactColophonProps {
  onCopy: (value: string, label: string) => void;
  ghSync: GitHubSyncData;
}

export function ContactColophon({ onCopy, ghSync }: ContactColophonProps) {
  const downloadResume = () => {
    playTick('confirm');
    const blob = new Blob([PLAIN_TEXT_RESUME], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Vighnesh_More_Dossier.txt';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onCopy('Vighnesh_More_Dossier.txt', 'Dossier downloaded');
  };

  const printPdf = () => {
    playTick('confirm');
    window.print();
  };

  const socialLinks = [
    {
      name: 'GitHub',
      handle: `@${PROFILE.handles.github}`,
      href: PROFILE.socials.github,
      icon: GithubMark,
    },
    {
      name: 'LeetCode',
      handle: PROFILE.handles.leetcode,
      href: PROFILE.socials.leetcode,
      icon: Code2,
    },
    {
      name: 'Codeforces',
      handle: PROFILE.handles.codeforces,
      href: PROFILE.socials.codeforces,
      icon: TerminalSquare,
    },
    {
      name: 'Instagram',
      handle: PROFILE.handles.instagram,
      href: PROFILE.socials.instagram,
      icon: InstagramMark,
    },
  ];

  return (
    <footer id="contact" className="bg-[var(--bg)] pt-16 sm:pt-24">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Direct Contact Card */}
          <div className="lg:col-span-7">
            <DraftingCell
              crosshairs
              label="[ 05 ] // DIRECT CHANNEL"
              labelRight="MUMBAI · IST (UTC+5:30)"
              className="h-full bg-[var(--bg-elev)]/40"
            >
              <div className="p-6 sm:p-8">
                <h2 className="font-display text-3xl font-bold tracking-[-0.03em] text-[var(--ink)] sm:text-5xl">
                  Let&apos;s build something{' '}
                  <span className="font-serif-accent font-normal italic text-[var(--accent)]">
                    worth running.
                  </span>
                </h2>
                <p className="mt-4 max-w-[52ch] text-sm leading-relaxed text-[var(--ink-secondary)]">
                  Reach out directly for collaborations, engineering conversations, or projects —
                  phone and email copy with one click.
                </p>

                <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onCopy(PROFILE.phoneFormatted, 'Phone number copied')}
                    className="group flex items-center justify-between border border-[var(--line-strong)] bg-[var(--bg)] px-4 py-3.5 text-left font-mono-tech transition-colors hover:border-[var(--accent)] cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-[var(--accent)]" />
                      <span>
                        <span className="block text-[9px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                          PHONE
                        </span>
                        <span className="text-xs font-semibold text-[var(--ink)]">
                          {PROFILE.phoneFormatted}
                        </span>
                      </span>
                    </span>
                    <Copy className="h-3.5 w-3.5 text-[var(--ink-faint)] transition-colors group-hover:text-[var(--accent)]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onCopy(PROFILE.email, 'Email copied')}
                    className="group flex items-center justify-between border border-[var(--line-strong)] bg-[var(--bg)] px-4 py-3.5 text-left font-mono-tech transition-colors hover:border-[var(--accent)] cursor-pointer"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Mail className="h-4 w-4 shrink-0 text-[var(--accent)]" />
                      <span className="min-w-0">
                        <span className="block text-[9px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
                          EMAIL
                        </span>
                        <span className="block truncate text-xs font-semibold text-[var(--ink)]">
                          {PROFILE.email}
                        </span>
                      </span>
                    </span>
                    <Copy className="h-3.5 w-3.5 shrink-0 text-[var(--ink-faint)] transition-colors group-hover:text-[var(--accent)]" />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-3 no-print">
                  <button
                    type="button"
                    onClick={downloadResume}
                    className="inline-flex items-center gap-2 border border-[var(--accent)] bg-[var(--accent)] px-4 py-2.5 font-mono-tech text-xs font-semibold uppercase tracking-[0.1em] text-white transition-transform hover:-translate-y-0.5 cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    DOWNLOAD TXT DOSSIER
                  </button>
                  <button
                    type="button"
                    onClick={printPdf}
                    className="inline-flex items-center gap-2 border border-[var(--line-strong)] bg-[var(--bg)] px-4 py-2.5 font-mono-tech text-xs uppercase tracking-[0.1em] text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    <Printer className="h-3.5 w-3.5" />
                    PRINT / PDF
                  </button>
                  <a
                    href={`tel:+91${PROFILE.phone}`}
                    className="inline-flex items-center gap-2 border border-[var(--line)] bg-transparent px-4 py-2.5 font-mono-tech text-xs uppercase tracking-[0.1em] text-[var(--ink-muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--ink)]"
                  >
                    CALL DIRECT
                  </a>
                </div>
              </div>
            </DraftingCell>
          </div>

          {/* Socials & Live Repository Directory */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            <DraftingCell label="SOCIAL &amp; JUDGE PROFILES" className="bg-[var(--bg)]">
              <div className="grid grid-cols-1 divide-y divide-[var(--line)] sm:grid-cols-2 sm:divide-y-0">
                {socialLinks.map((soc, i) => {
                  const Icon = soc.icon;
                  return (
                    <a
                      key={soc.name}
                      href={soc.href}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => playTick('tap')}
                      className={`group flex items-center justify-between px-4 py-3.5 font-mono-tech transition-colors hover:bg-[var(--bg-elev)] ${
                        i % 2 === 1 ? 'sm:border-l sm:border-[var(--line)]' : ''
                      } ${i >= 2 ? 'sm:border-t sm:border-[var(--line)]' : ''}`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon className="h-4 w-4 text-[var(--accent)]" />
                        <span>
                          <span className="block text-[11px] font-semibold text-[var(--ink)]">
                            {soc.name}
                          </span>
                          <span className="block text-[10px] text-[var(--ink-faint)]">
                            {soc.handle}
                          </span>
                        </span>
                      </span>
                      <ArrowUpRight className="h-3.5 w-3.5 text-[var(--ink-faint)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)]" />
                    </a>
                  );
                })}
              </div>
            </DraftingCell>

            <DraftingCell
              label="DIRECT REPOSITORIES &amp; DEMO"
              labelRight={`SYNC ${ghSync.syncedAt.slice(0, 10)}`}
              className="flex-1 bg-[var(--bg)]"
            >
              <div className="divide-y divide-[var(--line)] font-mono-tech text-[11px]">
                {PROJECTS.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2 px-4 py-2.5"
                  >
                    <a
                      href={p.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-w-0 items-center gap-2 text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
                    >
                      <span className="text-[var(--accent)]">{p.index}</span>
                      <span className="truncate font-medium">{p.title}</span>
                    </a>
                    <div className="flex shrink-0 items-center gap-2 text-[10px]">
                      {p.liveUrl && (
                        <a
                          href={p.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="border border-[var(--ok)] px-1.5 py-0.5 text-[9px] text-[var(--ok)] hover:bg-[var(--ok-soft)]"
                        >
                          LIVE
                        </a>
                      )}
                      <a
                        href={p.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-[var(--ink-faint)] hover:text-[var(--ink)]"
                      >
                        REPO <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
                {ghSync.repos
                  .filter(
                    (r) =>
                      !PROJECTS.some(
                        (p) => p.repoUrl.split('/').pop()?.toLowerCase() === r.name.toLowerCase()
                      )
                  )
                  .slice(0, 3)
                  .map((r, idx) => (
                    <div
                      key={r.name}
                      className="flex items-center justify-between gap-2 px-4 py-2.5"
                    >
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-w-0 items-center gap-2 text-[var(--ink-secondary)] transition-colors hover:text-[var(--accent)]"
                      >
                        <span className="text-[var(--ok)]">
                          {String(PROJECTS.length + idx + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate font-medium">{r.name}</span>
                      </a>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-0.5 text-[10px] text-[var(--ink-faint)] hover:text-[var(--ink)]"
                      >
                        REPO <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
              </div>
            </DraftingCell>
          </div>
        </motion.div>

        {/* Bottom signature bar */}
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] py-6 font-mono-tech text-[10px] uppercase tracking-[0.14em] text-[var(--ink-faint)]">
          <span>
            © 2026 {PROFILE.name} · MUMBAI, INDIA · {PROFILE.coords}
          </span>
          <button
            type="button"
            onClick={() => {
              playTick('switch');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="no-print inline-flex items-center gap-1.5 border border-[var(--line)] px-2.5 py-1 text-[10px] text-[var(--ink-muted)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)] cursor-pointer"
          >
            <ArrowUp className="h-3 w-3" />
            BACK TO TOP
          </button>
        </div>
      </div>
    </footer>
  );
}
