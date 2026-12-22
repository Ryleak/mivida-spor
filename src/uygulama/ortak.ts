import type { Durum } from '../lib/depo';

export interface EkranOzellik {
  durum: Durum;
  bugun: string;
  /** Kaydeder; metin verilirse "Geri al" ile bildirir. Kaydedemezse false döner. */
  degistir: (yeni: Durum, metin?: string) => boolean;
}
