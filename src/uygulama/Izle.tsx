import { adresYap } from '../lib/adres';

/** Hareketin nasıl yapıldığını stüdyoda açar. */
export default function Izle({ sahne, ad }: { sahne: string; ad: string }) {
  return (
    <a class="izle" href={adresYap('studyo', sahne)} aria-label={`${ad}: nasıl yapılır, izle`}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M8 5.5v13l10.5-6.5z" />
      </svg>
      İzle
    </a>
  );
}
