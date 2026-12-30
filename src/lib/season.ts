import type { Locale } from '../i18n/config';

/** Countries with holidays of their own. Everyone sees the ones without a country. */
export type Country = 'nigeria' | 'uk' | 'us';

/** One theme's colours; src/styles/global.css mixes text, surfaces and borders from them. */
export interface Look {
  page: string;
  /** Links, highlights and the emphasised part of the headline. */
  accent: string;
  /** The rescue banner and main buttons, and the text on them. */
  fill: string;
  onFill: string;
}

export const SEASON_STORAGE_KEY = 'amjed-season';

/** How solid the drifting pieces are: faint enough to read text over (season.test.ts checks). */
export const DRIFT_OPACITY = { dark: 0.14, light: 0.22 };

export interface Season {
  id: string;
  /** Opens the home page's introduction. */
  greeting: Record<Locale, string>;
  /** Where it is kept. Left out: everywhere. */
  where?: Country[];
  /** First and last day, as [month, day], or as days counted from a holiday that moves. */
  days: { first: [number, number]; last: [number, number] } | { around: 'easter' | 'thanksgiving'; first: number; last: number };
  dark: Look;
  light: Look;
  /** What drifts past behind the page, drawn in a 24 by 24 square. */
  drift: { path: string; dark: string[]; light: string[]; size: number; rises?: true };
}

// No two holidays look alike or share a day (season.test.ts checks both, and
// that text stays readable). Left out on purpose: days of mourning or prayer.
export const seasons: Season[] = [
  {
    id: 'new-year',
    greeting: { en: 'Happy New Year.', fr: 'Bonne année.' },
    days: { first: [12, 31], last: [1, 2] },
    dark: { page: '#0b0e1a', accent: '#f5cd5b', fill: '#f5cd5b', onFill: '#0b0e1a' },
    light: { page: '#fffaed', accent: '#7d5a00', fill: '#151a30', onFill: '#ffdf85' },
    drift: { path: 'M12 0 14 10 24 12 14 14 12 24 10 14 0 12 10 10Z', dark: ['#f5cd5b', '#fff3d6'], light: ['#d9a62e', '#8f98ba'], size: 1 },
  },
  {
    id: 'valentines',
    greeting: { en: 'Happy Valentine’s Day.', fr: 'Joyeuse Saint-Valentin.' },
    days: { first: [2, 10], last: [2, 14] },
    dark: { page: '#3a0615', accent: '#ff9fb6', fill: '#d3163f', onFill: '#ffffff' },
    light: { page: '#fff0f4', accent: '#c0103c', fill: '#c0103c', onFill: '#ffffff' },
    drift: { path: 'M12 21C5 16 1 12 1 7.5 1 4 3.7 2 6.5 2 9 2 11 3.4 12 5.5 13 3.4 15 2 17.5 2 20.3 2 23 4 23 7.5 23 12 19 16 12 21Z', dark: ['#ff7d99', '#ffc2cf'], light: ['#f07a9b', '#f5a9bd'], size: 1.1 },
  },
  {
    id: 'easter',
    greeting: { en: 'Happy Easter.', fr: 'Joyeuses Pâques.' },
    days: { around: 'easter', first: -3, last: 1 },
    dark: { page: '#231b3d', accent: '#ffe98f', fill: '#cdb8ff', onFill: '#231b3d' },
    light: { page: '#fffceb', accent: '#6a3da8', fill: '#6a3da8', onFill: '#ffffff' },
    drift: { path: 'M12 1C18 5 20 11 12 23 4 11 6 5 12 1Z', dark: ['#ffd9ea', '#fff4d9', '#e3c8ff'], light: ['#f0a8cb', '#e8c766', '#b993e0'], size: 0.9 },
  },
  {
    id: 'democracy-day',
    greeting: { en: 'Happy Democracy Day.', fr: 'Bonne fête de la Démocratie.' },
    where: ['nigeria'],
    days: { first: [6, 12], last: [6, 12] },
    dark: { page: '#0d1a13', accent: '#7fdcab', fill: '#008751', onFill: '#ffffff' },
    light: { page: '#f8fbf9', accent: '#00613a', fill: '#00613a', onFill: '#ffffff' },
    drift: { path: 'M3 23C5 12 11 3 21 1 21 11 15 18 6 20Z', dark: ['#ffffff', '#4cc38a'], light: ['#58bd86', '#a5d5bb'], size: 1.2 },
  },
  {
    id: 'fourth-of-july',
    greeting: { en: 'Happy Fourth of July.', fr: 'Bonne fête du 4 juillet.' },
    where: ['us'],
    days: { first: [7, 1], last: [7, 4] },
    dark: { page: '#0a1a40', accent: '#a9c4ff', fill: '#c0203a', onFill: '#ffffff' },
    light: { page: '#f4f7ff', accent: '#1f3f91', fill: '#b22234', onFill: '#ffffff' },
    drift: { path: 'M12 1 15.2 8.6 23.4 9.3 17.2 14.7 19 22.7 12 18.4 5 22.7 6.8 14.7 .6 9.3 8.8 8.6Z', dark: ['#ffffff', '#ff6b62', '#8fb0ff'], light: ['#e5786f', '#7f9be6'], size: 1 },
  },
  {
    id: 'nigerian-independence',
    greeting: { en: 'Happy Independence Day, Naija.', fr: 'Bonne fête de l’Indépendance, Naija.' },
    where: ['nigeria'],
    days: { first: [9, 28], last: [10, 1] },
    dark: { page: '#00321c', accent: '#93f0bd', fill: '#ffffff', onFill: '#00663d' },
    light: { page: '#ecf9f1', accent: '#006b41', fill: '#008751', onFill: '#ffffff' },
    drift: { path: 'M8 1H16V23H8Z', dark: ['#ffffff', '#2fbf71'], light: ['#58bd86', '#a5dcbc'], size: 0.8 },
  },
  {
    id: 'halloween',
    greeting: { en: 'Happy Halloween.', fr: 'Joyeux Halloween.' },
    where: ['us', 'uk'],
    days: { first: [10, 25], last: [10, 31] },
    dark: { page: '#110a16', accent: '#ff9a2e', fill: '#ff7a00', onFill: '#160c1c' },
    light: { page: '#fff5e8', accent: '#6a2a9a', fill: '#ff8a1f', onFill: '#1d1024' },
    drift: { path: 'M12 8 13.5 5.5 14 8.5C17 6 20 6 24 8 21 9 20 11 20 14 18 12.5 16 13 14.5 14L12 19 9.5 14C8 13 6 12.5 4 14 4 11 3 9 0 8 4 6 7 6 10 8.5L10.5 5.5Z', dark: ['#5b3a68', '#ff9a3c'], light: ['#8a6d96', '#ef8b34'], size: 1.6 },
  },
  {
    id: 'bonfire-night',
    greeting: { en: 'Remember, remember.', fr: 'Joyeuse Bonfire Night.' },
    where: ['uk'],
    days: { first: [11, 3], last: [11, 5] },
    dark: { page: '#0c1120', accent: '#ffc04d', fill: '#ff6f2c', onFill: '#160d08' },
    light: { page: '#f3f4fa', accent: '#a83600', fill: '#a83600', onFill: '#ffffff' },
    drift: { path: 'M12 6A6 6 0 1 1 12 18 6 6 0 1 1 12 6Z', dark: ['#ffb765', '#ff6a2b', '#ffe3a8'], light: ['#f0a04a', '#ee6f38'], size: 0.45, rises: true },
  },
  {
    id: 'thanksgiving',
    greeting: { en: 'Happy Thanksgiving.', fr: 'Joyeux Thanksgiving.' },
    where: ['us'],
    days: { around: 'thanksgiving', first: -3, last: 1 },
    dark: { page: '#2b1608', accent: '#f6ad4a', fill: '#b9501a', onFill: '#ffffff' },
    light: { page: '#fdf4e6', accent: '#94400f', fill: '#94400f', onFill: '#ffffff' },
    drift: { path: 'M12 0 14.5 6 20 4 18 10 24 12 17 15 18 20 12.7 18V24H11.3V18L6 20 7 15 0 12 6 10 4 4 9.5 6Z', dark: ['#e8792f', '#b8421a', '#f0b03f'], light: ['#e08a4c', '#c4643f', '#e0ac4d'], size: 1.2 },
  },
  {
    id: 'christmas',
    greeting: { en: 'Merry Christmas.', fr: 'Joyeux Noël.' },
    days: { first: [12, 1], last: [12, 30] },
    dark: { page: '#0a2718', accent: '#f7cf6b', fill: '#c8202f', onFill: '#ffffff' },
    light: { page: '#f4faf6', accent: '#0f6238', fill: '#c1121f', onFill: '#ffffff' },
    drift: { path: 'M12 5A7 7 0 1 1 12 19 7 7 0 1 1 12 5Z', dark: ['#ffffff'], light: ['#94b4cc'], size: 0.75 },
  },
];

// The functions below are also printed into every page's <head> (seasonScript),
// so they may only use each other and their own arguments: no imports, and no
// constants from this file.

/** Easter Sunday in the Gregorian calendar, as [month, day]. */
export function easter(year: number): [number, number] {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return [Math.floor(n / 31), (n % 31) + 1];
}

/** The fourth Thursday of November, as [month, day]. */
export function thanksgiving(year: number): [number, number] {
  return [11, 22 + ((11 - new Date(Date.UTC(year, 10, 1)).getUTCDay()) % 7)];
}

/** A guess from the device's time zone; nothing is looked up or sent anywhere. */
export function countryOf(zone: string): Country | null {
  if (zone === 'Africa/Lagos') return 'nigeria';
  if (zone === 'Europe/London') return 'uk';
  return /^(America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Detroit|Boise|Juneau|Indiana\/.+|Kentucky\/.+|North_Dakota\/.+)|Pacific\/Honolulu)$/.test(zone) ? 'us' : null;
}

/** What is being celebrated on this date, by the visitor's own clock, or null. */
export function seasonFor<T extends Pick<Season, 'days' | 'where'>>(all: T[], now: Date, country: Country | null): T | null {
  const today = (now.getMonth() + 1) * 100 + now.getDate();
  return all.find(({ where, days }) => {
    if (where && !(country && where.includes(country))) return false;
    if ('around' in days) {
      const [month, day] = (days.around === 'easter' ? easter : thanksgiving)(now.getFullYear());
      const from = new Date(now.getFullYear(), month - 1, day + days.first);
      const until = new Date(now.getFullYear(), month - 1, day + days.last + 1);
      return now >= from && now < until;
    }
    const first = days.first[0] * 100 + days.first[1];
    const last = days.last[0] * 100 + days.last[1];
    // New Year runs from one year into the next.
    return first <= last ? today >= first && today <= last : today >= first || today <= last;
  }) ?? null;
}

type PageSeason = Pick<Season, 'id' | 'where' | 'days' | 'dark' | 'light'> & { greeting: string };

/**
 * Dresses the page. `data-holiday` names today's holiday; `data-season` is there only
 * while its look is on, and switches the colours in global.css. The visitor can turn
 * it off in the preferences menu. `?season=easter` shows any holiday on any day, even
 * then; `?season=none` shows none.
 */
export function dressPage(all: PageSeason[], storageKey: string): void {
  const asked = new URLSearchParams(location.search).get('season');
  const season = asked
    ? all.find(({ id }) => id === asked)
    : seasonFor(all, new Date(), countryOf(Intl.DateTimeFormat().resolvedOptions().timeZone));
  if (!season) return;

  const root = document.documentElement;
  root.dataset.holiday = season.id;
  root.dataset.holidayGreeting = season.greeting;
  for (const theme of ['dark', 'light'] as const) {
    root.style.setProperty(`--season-page-${theme}`, season[theme].page);
    root.style.setProperty(`--season-accent-${theme}`, season[theme].accent);
    root.style.setProperty(`--season-fill-${theme}`, season[theme].fill);
    root.style.setProperty(`--season-on-fill-${theme}`, season[theme].onFill);
  }

  let off = false;
  try {
    off = localStorage.getItem(storageKey) === 'off';
  } catch {
    // Blocked storage: the holiday look stays on.
  }
  if (off && !asked) return;
  root.dataset.season = season.id;
  document.querySelector('[data-theme-color]')?.setAttribute('content', season[root.dataset.theme === 'light' ? 'light' : 'dark'].page);
}

/**
 * The inline <head> script. Pages are prerendered, so the visitor's date is only
 * known in the browser, and it has to be read before the first paint.
 */
export function seasonScript(locale: Locale): string {
  const all: PageSeason[] = seasons.map(({ id, greeting, where, days, dark, light }) => ({ id, greeting: greeting[locale], where, days, dark, light }));
  const functions = [easter, thanksgiving, countryOf, seasonFor, dressPage].map(String).join('\n');
  return `(() => {\n${functions}\n${dressPage.name}(${JSON.stringify(all)}, ${JSON.stringify(SEASON_STORAGE_KEY)});\n})();`;
}
