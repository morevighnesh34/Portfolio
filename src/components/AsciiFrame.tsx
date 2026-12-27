import type { ReactNode } from 'react';

interface DraftingCellProps {
  children: ReactNode;
  className?: string;
  crosshairs?: boolean;
  label?: string;
  labelRight?: string;
}

export function DraftingCell({
  children,
  className = '',
  crosshairs = false,
  label,
  labelRight,
}: DraftingCellProps) {
  return (
    <div
      className={`relative border border-[var(--line)] bg-[var(--bg)] ${className}`}
    >
      {crosshairs && (
        <>
          <span className="crosshair -left-[6px] -top-[6px]" aria-hidden="true" />
          <span className="crosshair -right-[6px] -top-[6px]" aria-hidden="true" />
          <span className="crosshair -left-[6px] -bottom-[6px]" aria-hidden="true" />
          <span className="crosshair -right-[6px] -bottom-[6px]" aria-hidden="true" />
        </>
      )}
      {(label || labelRight) && (
        <div className="flex items-center justify-between gap-4 border-b border-[var(--line)] px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[var(--ink-muted)]">
          <span className="flex items-center gap-2 truncate">
            <span className="inline-block h-1.5 w-1.5 bg-[var(--accent)]" />
            {label}
          </span>
          {labelRight && <span className="shrink-0 text-[var(--ink-faint)]">{labelRight}</span>}
        </div>
      )}
      {children}
    </div>
  );
}
