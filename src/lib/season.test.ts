import { describe, expect, test } from 'bun:test';
import { DRIFT_OPACITY, SEASON_STORAGE_KEY, countryOf, easter, seasonFor, seasonScript, seasons, thanksgiving, type Country } from './season';

const countries: Array<Country | null> = ['nigeria', 'uk', 'us', null];
const on = (year: number, month: number, day: number, country: Country | null, hour = 12) =>
  seasonFor(seasons, new Date(year, month - 1, day, hour), country)?.id ?? null;

describe('holiday dates', () => {
  test('the moving holidays fall on the right days', () => {
    expect([2024, 2025, 2026, 2027, 2028, 2038].map(easter)).toEqual([[3, 31], [4, 20], [4, 5], [3, 28], [4, 16], [4, 25]]);
    expect([2024, 2025, 2026, 2027, 2028].map(thanksgiving)).toEqual([[11, 28], [11, 27], [11, 26], [11, 25], [11, 23]]);
  });

  test('everyone sees Christmas, then New Year, then the usual look', () => {
    for (const country of countries) {
      expect(on(2026, 12, 30, country, 23)).toBe('christmas');
      expect(on(2026, 12, 31, country, 0)).toBe('new-year');
      expect(on(2027, 1, 2, country, 23)).toBe('new-year');
      expect(on(2027, 1, 3, country, 0)).toBeNull();
      expect(on(2027, 2, 14, country)).toBe('valentines');
      expect(on(2027, 3, 24, country, 23)).toBeNull();
      expect(on(2027, 3, 25, country, 0)).toBe('easter');
      expect(on(2027, 3, 29, country, 23)).toBe('easter');
      expect(on(2027, 3, 30, country, 0)).toBeNull();
    }
  });

  test('each country sees its own days, and only those', () => {
    const days: Record<string, [number, number]> = { 'nigerian-independence': [10, 1], 'democracy-day': [6, 12], 'fourth-of-july': [7, 4], halloween: [10, 31], 'bonfire-night': [11, 5], thanksgiving: [11, 25] };
    const kept = (country: Country | null) => Object.entries(days).filter(([id, [month, day]]) => on(2027, month, day, country) === id).map(([id]) => id);
    expect(kept('nigeria')).toEqual(['nigerian-independence', 'democracy-day']);
    expect(kept('us')).toEqual(['fourth-of-july', 'halloween', 'thanksgiving']);
    expect(kept('uk')).toEqual(['halloween', 'bonfire-night']);
    expect(kept(null)).toEqual([]);
  });

  test('reads the country from the time zone', () => {
    expect(['Africa/Lagos', 'Europe/London', 'America/New_York', 'America/Indiana/Knox', 'America/Toronto', 'Europe/Paris', ''].map(countryOf))
      .toEqual(['nigeria', 'uk', 'us', 'us', null, null, null]);
  });

  test('no two holidays share a day', () => {
    for (let year = 2026; year < 2040; year += 1) {
      for (let day = 1; day <= 366; day += 1) {
        const now = new Date(year, 0, day, 12);
        for (const country of countries) {
          expect(seasons.filter((season) => seasonFor([season], now, country)).length).toBeLessThanOrEqual(1);
        }
      }
    }
  });
});

describe('holiday colours', () => {
  const channels = (hex: string) => [1, 3, 5].map((start) => Number.parseInt(hex.slice(start, start + 2), 16));
  const luminance = (rgb: number[]) => {
    const [r, g, b] = rgb.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: number[], b: number[]) => {
    const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (light + 0.05) / (dark + 0.05);
  };
  /** Works out a colour as the browser does: hex, var() or a two-colour color-mix(in srgb). */
  const resolve = (value: string, tokens: Record<string, string>): number[] => {
    const reference = /^var\(--([\w-]+)\)$/.exec(value);
    if (reference) return resolve(tokens[reference[1]], tokens);
    const mixed = /^color-mix\(in srgb, (.+?) (\d+)%, (.+)\)$/.exec(value);
    if (mixed) {
      const [a, b] = [resolve(mixed[1], tokens), resolve(mixed[3], tokens)];
      return a.map((channel, index) => (channel * Number(mixed[2]) + b[index] * (100 - Number(mixed[2]))) / 100);
    }
    if (!/^#[0-9a-f]{6}$/i.test(value)) throw new Error(`Can't work out ${value}`);
    return channels(value);
  };

  test('text stays readable everywhere it appears, in both themes', async () => {
    const css = await Bun.file(new URL('../styles/global.css', import.meta.url)).text();
    const declared = (selector: string) => Object.fromEntries(
      [...css.split(`\n${selector} {`)[1].split('}')[0].matchAll(/--([\w-]+): ([^;]+);/g)].map(([, name, value]) => [name, value]),
    );
    const failures: string[] = [];
    for (const theme of ['dark', 'light'] as const) {
      for (const season of seasons) {
        const look = season[theme];
        const tokens = {
          ...declared(`:root[data-theme="${theme}"]`),
          ...declared(`:root[data-season][data-theme="${theme}"]`),
          ...declared(':root[data-season]'),
          [`season-page-${theme}`]: look.page,
          [`season-accent-${theme}`]: look.accent,
          [`season-fill-${theme}`]: look.fill,
          [`season-on-fill-${theme}`]: look.onFill,
        };
        const pairs = [
          ...['fg', 'dim', 'accent', 'project-founder', 'project-client', 'project-oss'].flatMap((text) => [[text, 'bg'], [text, 'surface']]),
          ['on-fill', 'fill'], ['on-fill', 'fill-hover'],
        ];
        const page = channels(look.page);
        for (const colour of season.drift[theme]) {
          const piece = channels(colour).map((channel, index) => channel * DRIFT_OPACITY[theme] + page[index] * (1 - DRIFT_OPACITY[theme]));
          for (const text of ['fg', 'dim', 'accent', 'project-founder', 'project-client', 'project-oss']) {
            const ratio = contrast(resolve(`var(--${text})`, tokens), piece);
            if (ratio < 4.5) failures.push(`${season.id} ${theme}: ${text} over a drifting ${colour} is ${ratio.toFixed(2)}:1`);
          }
        }
        for (const [text, background] of pairs) {
          const ratio = contrast(resolve(`var(--${text})`, tokens), resolve(`var(--${background})`, tokens));
          if (ratio < 4.5) failures.push(`${season.id} ${theme}: ${text} on ${background} is ${ratio.toFixed(2)}:1`);
        }
      }
    }
    expect(failures).toEqual([]);
  });

  test('no two holidays look alike', () => {
    const looks = [
      ...(['dark', 'light'] as const).flatMap((theme) => (['page', 'accent'] as const).map((key) => seasons.map((season) => season[theme][key]))),
      seasons.map(({ drift }) => drift.path),
      seasons.map(({ greeting }) => greeting.en),
      seasons.map(({ greeting }) => greeting.fr),
    ];
    for (const values of looks) expect(new Set(values).size).toBe(seasons.length);
  });
});

describe('the script in <head>', () => {
  const run = (search: string, { theme = 'dark', zone = 'Europe/Paris', locale = 'en' as 'en' | 'fr', stored = null as string | null, blocked = false } = {}) => {
    const styles = new Map<string, string>();
    const root = { dataset: { theme } as Record<string, string>, style: { setProperty: (name: string, value: string) => styles.set(name, value) } };
    let bar = 'usual';
    const page = { documentElement: root, querySelector: () => ({ setAttribute: (_: string, value: string) => { bar = value; } }) };
    const intl = { DateTimeFormat: () => ({ resolvedOptions: () => ({ timeZone: zone }) }) };
    const storage = { getItem: (key: string) => { if (blocked) throw new Error('blocked'); return key === SEASON_STORAGE_KEY ? stored : null; } };
    // Runs with nothing else in scope, as it does on the page.
    new Function('document', 'location', 'Intl', 'localStorage', seasonScript(locale))(page, { search }, intl, storage);
    return { data: root.dataset, styles, bar };
  };
  const christmas = seasons.find(({ id }) => id === 'christmas')!;

  test('dresses the page in the asked-for holiday', () => {
    const { data, styles, bar } = run('?season=christmas', { theme: 'light', locale: 'fr' });
    expect(data).toEqual({ theme: 'light', holiday: 'christmas', holidayGreeting: 'Joyeux Noël.', season: 'christmas' });
    expect(styles.get('--season-fill-dark')).toBe(christmas.dark.fill);
    expect(bar).toBe(christmas.light.page);
  });

  test('leaves the page alone when asked for none', () => {
    const { data, styles, bar } = run('?season=none');
    expect(data).toEqual({ theme: 'dark' });
    expect(styles.size).toBe(0);
    expect(bar).toBe('usual');
  });

  test('without a request, agrees with the calendar', () => {
    expect(run('', { zone: 'Africa/Lagos' }).data.season).toBe(seasonFor(seasons, new Date(), 'nigeria')?.id as string);
  });

  test('turned off, it keeps the usual look but still names the holiday, so it can be turned on', () => {
    const { data, bar } = run('', { stored: 'off' });
    expect(data.season).toBeUndefined();
    expect(data.holiday).toBe(seasonFor(seasons, new Date(), null)?.id as string);
    expect(bar).toBe('usual');
  });

  test('an address that asks for a holiday wins over the setting, and blocked storage changes nothing', () => {
    expect(run('?season=easter', { stored: 'off' }).data.season).toBe('easter');
    expect(run('?season=easter', { blocked: true }).data.season).toBe('easter');
  });

  // <html> itself carries data-holiday-greeting. A page looking its own slot up by
  // that name would find <html> first and replace the whole document with the greeting.
  test('the home page looks up its greeting by another name than the one on <html>', async () => {
    const home = await Bun.file(new URL('../views/HomePage.astro', import.meta.url)).text();
    expect(home).toContain('data-greeting-slot');
    expect(home).not.toContain('data-holiday-greeting');
  });

  test('cannot close its own <script> element', () => {
    for (const locale of ['en', 'fr'] as const) expect(seasonScript(locale)).not.toMatch(/<\/script|<!--/i);
  });
});
