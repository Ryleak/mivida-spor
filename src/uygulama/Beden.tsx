import type { Bolge } from '../lib/program';

/** Çalışan bölgeleri boyalı vücut. */
export default function Beden({ bolgeler }: { bolgeler: ReadonlySet<Bolge> }) {
  const f = (b: Bolge) => (bolgeler.has(b) ? '#ef3b42' : 'rgba(255,255,255,.22)');
  return (
    <svg viewBox="0 0 120 220" aria-hidden="true">
      <circle cx="60" cy="20" r="15" fill="rgba(255,255,255,.22)" />
      <rect x="53" y="34" width="14" height="12" rx="5" fill="rgba(255,255,255,.22)" />
      <path d="M30 64q-2-18 18-20-4 12-18 20zM90 64q2-18-18-20 4 12 18 20z" fill={f('omuz')} />
      <path
        d="M36 64q10-16 23-16v30q-18 2-23-14zM84 64q-10-16-23-16v30q18 2 23-14z"
        fill={f('gogus')}
      />
      <path
        d="M36 70l-2 2q0 18 8 32l4-24q-7-2-10-10zM84 70l2 2q0 18-8 32l-4-24q7-2 10-10z"
        fill={f('sirt')}
      />
      <g fill={f('karin')}>
        <rect x="48" y="81" width="11" height="10" rx="4" />
        <rect x="61" y="81" width="11" height="10" rx="4" />
        <rect x="48" y="93" width="11" height="10" rx="4" />
        <rect x="61" y="93" width="11" height="10" rx="4" />
        <rect x="49" y="105" width="22" height="10" rx="5" />
      </g>
      <path
        d="M29 66q-9 14-7 28 6 6 10-1 1-14-3-27zM91 66q9 14 7 28-6 6-10-1-1-14 3-27z"
        fill={f('kol')}
      />
      <path
        d="M22 98q-5 16-4 28 5 5 8 0 6-14 5-28zM98 98q5 16 4 28-5 5-8 0-6-14-5-28z"
        fill={f('kol')}
      />
      <path
        d="M43 112q-6 24 2 52 10 4 13-2 2-26 0-44zM77 112q6 24-2 52-10 4-13-2-2-26 0-44z"
        fill={f('bacak')}
      />
      <path
        d="M45 170q-3 18 3 38 6 4 8 0 4-20 1-38zM75 170q3 18-3 38-6 4-8 0-4-20-1-38z"
        fill={f('baldir')}
      />
    </svg>
  );
}
