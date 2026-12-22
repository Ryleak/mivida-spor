import { sonYedek, yedekSorulsun } from '../lib/yedekHatirlat';
import Kart from './Kart';

/** Veri yalnız cihazda durur; kaydı biriken kişiye haftada bir hatırlatılır. */
export default function YedekKarti({ gunler, bugun }: { gunler: string[]; bugun: string }) {
  if (!yedekSorulsun(gunler, sonYedek(), bugun)) return null;
  return <Kart href="#ayar-yedek" ad="Yedeğini al" ozet="Verin yalnız bu cihazda duruyor" />;
}
