import type { ComponentChildren } from 'preact';

export function Ok() {
  return (
    <svg class="ok" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

/** Dokununca kendi sayfası açılan kart. */
export default function Kart({
  href,
  ad,
  ozet,
  ikon,
}: {
  href: string;
  ad: string;
  ozet?: string | undefined;
  ikon?: ComponentChildren;
}) {
  return (
    <a class="kart" href={href}>
      {ikon}
      <span>
        <b>{ad}</b>
        {ozet && <small>{ozet}</small>}
      </span>
      <Ok />
    </a>
  );
}
