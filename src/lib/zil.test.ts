import { expect, it } from 'vitest';
import { zilDosyasi } from './zil';

it('ses tam süre dolunca başlar, öncesi sessizdir', () => {
  const d = zilDosyasi(2000);
  expect(new TextDecoder().decode(d.slice(0, 4))).toBe('RIFF');
  expect(new DataView(d.buffer).getUint32(40, true)).toBe(d.length - 44);
  const ses = d.slice(44);
  expect(ses).toHaveLength(3 * 8000);
  expect(ses.slice(0, 2 * 8000).every((x) => x === 128)).toBe(true);
  expect(ses.slice(2 * 8000, 2 * 8000 + 800).some((x) => x > 200)).toBe(true);
  expect(ses.at(-1)).toBe(128);
});
