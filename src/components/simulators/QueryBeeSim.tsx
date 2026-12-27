import { useState } from 'react';
import { playTick } from '../../utils/sound';

const QUERIES = [
  {
    q: 'Admission dates?',
    intent: 'admissions.schedule',
    reply: 'Check the official Dahanukar College autonomous portal for FY / TY admission schedule & merit list PDFs.',
    ms: 142,
  },
  {
    q: 'BSc IT syllabus?',
    intent: 'academics.syllabus.bscit',
    reply: 'Semester-wise BSc IT syllabus booklets are linked under Academics → Autonomous Curriculum.',
    ms: 128,
  },
  {
    q: 'Library timings?',
    intent: 'campus.library.hours',
    reply: 'Reading hall operates Mon–Sat during regular autonomous college hours; carry your student ID card.',
    ms: 118,
  },
  {
    q: 'Exam fees?',
    intent: 'exams.fees.info',
    reply: 'Examination fee notices and payment windows are posted by the Autonomous Exam Cell each semester.',
    ms: 156,
  },
];

export function QueryBeeSim() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [hop, setHop] = useState(3);

  const item = QUERIES[activeIdx];

  const runTrace = (idx: number) => {
    playTick('confirm');
    setActiveIdx(idx);
    setHop(0);
    window.setTimeout(() => setHop(1), 110);
    window.setTimeout(() => setHop(2), 230);
    window.setTimeout(() => setHop(3), 360);
  };

  const nodeCls = (step: number) =>
    hop >= step ? 'text-[var(--ok)] font-bold' : 'text-[var(--ink-faint)]';

  return (
    <div className="console-scanlines space-y-4 border border-[var(--line)] bg-[var(--bg-elev)] p-4 font-mono-tech text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-2 text-[10px] uppercase tracking-[0.12em] text-[var(--ink-faint)]">
        <span>SIM: QUERYBEE_EMBED_TRACE</span>
        <span className="text-[var(--ok)]">● {item.ms}ms ROUND-TRIP</span>
      </div>

      {/* Query chips */}
      <div className="flex flex-wrap gap-1.5">
        {QUERIES.map((q, idx) => (
          <button
            key={q.q}
            type="button"
            onClick={() => runTrace(idx)}
            className={`border px-2.5 py-1 text-[10px] transition-colors cursor-pointer ${
              idx === activeIdx
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink-muted)] hover:border-[var(--line-strong)] hover:text-[var(--ink)]'
            }`}
          >
            "{q.q}"
          </button>
        ))}
      </div>

      {/* ASCII Request Hop Diagram */}
      <pre className="overflow-x-auto border border-[var(--line)] bg-[var(--bg)] p-3 text-[10px] leading-[1.6] text-[var(--ink-secondary)]">
        <span className={nodeCls(0)}>[1] widget-standalone.js</span>
        {`  ──►  `}
        <span className={nodeCls(1)}>[2] POST /api/dialogflow</span>
        {`
                                        │
        `}
        <span className={nodeCls(3)}>[4] Radix Bubble UI</span>
        {`       ◄──  `}
        <span className={nodeCls(2)}>[3] Dialogflow Agent</span>
      </pre>

      {/* Response payload */}
      <div className="border border-[var(--line)] bg-[var(--bg)] p-3 text-[10px]">
        <div className="mb-1 flex items-center justify-between text-[var(--ink-faint)]">
          <span>INTENT: {item.intent}</span>
          <span className="text-[var(--accent)]">SAMPLE DEMO FLOW</span>
        </div>
        <p className="text-[11px] leading-relaxed text-[var(--ink)]">
          &gt; {item.reply}
        </p>
      </div>
    </div>
  );
}
