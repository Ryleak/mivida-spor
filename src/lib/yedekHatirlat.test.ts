import { expect, it } from 'vitest';
import { uygulamaIciTarayici, yedekGecikti, yedekSorulsun } from './yedekHatirlat';

it('yedek bir haftada bir hatırlatılır', () => {
  expect(yedekGecikti(null, '2026-12-10')).toBe(true);
  expect(yedekGecikti('2026-12-04', '2026-12-10')).toBe(false);
  expect(yedekGecikti('2026-12-03', '2026-12-10')).toBe(true);
  expect(yedekGecikti('bozuk', '2026-12-10')).toBe(true);
});

it('yeni başlayana yedek sorulmaz, bir haftalık kaydı olana sorulur', () => {
  expect(yedekSorulsun([], null, '2026-12-10')).toBe(false);
  expect(yedekSorulsun(['2026-12-09'], null, '2026-12-10')).toBe(false);
  expect(yedekSorulsun(['2026-12-03'], null, '2026-12-10')).toBe(true);
  expect(yedekSorulsun(['2026-12-03'], '2026-12-08', '2026-12-10')).toBe(false);
});

it('uygulama içi tarayıcı tanınır', () => {
  expect(uygulamaIciTarayici('Mozilla/5.0 (iPhone) Mobile/15E148 [LinkedInApp]/9.30')).toBe(true);
  expect(uygulamaIciTarayici('Mozilla/5.0 (iPhone) Version/18.0 Safari/604.1')).toBe(false);
});
