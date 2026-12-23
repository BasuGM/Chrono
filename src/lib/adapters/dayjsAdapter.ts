import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import relativeTime from 'dayjs/plugin/relativeTime';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import 'dayjs/locale/en-gb';
import 'dayjs/locale/de';
import 'dayjs/locale/fr';
import 'dayjs/locale/ja';
import 'dayjs/locale/hi';
import { DateLibraryAdapter, DurationDelta, FormatPreset } from '../types';

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);

const DAYJS_LOCALE: Record<string, string> = {
  'en-US': 'en',
  'en-GB': 'en-gb',
  'de-DE': 'de',
  'fr-FR': 'fr',
  'ja-JP': 'ja',
  'hi-IN': 'hi',
};

export const dayjsAdapter: DateLibraryAdapter = {
  id: 'dayjs',
  name: 'Day.js',
  version: 'v1.11 + plugins',
  tagline: 'Ultra-lightweight (~2 kB) immutable Moment-compatible API',
  immutable: true,
  treeShakable: true,
  installCmd: 'npm install dayjs',

  formatDate(iso: string, preset: FormatPreset, locale: string, tz: string) {
    const loc = DAYJS_LOCALE[locale] ?? 'en';
    const d = dayjs(iso).tz(tz).locale(loc);
    const patternMap: Record<FormatPreset, string> = {
      iso: 'YYYY-MM-DDTHH:mm:ssZ',
      long: 'dddd, MMMM D, YYYY',
      short: 'MM/DD/YYYY, h:mm A',
      time24: 'YYYY-MM-DD HH:mm:ss',
      weekday: 'ddd, MMM D, YYYY',
    };
    const pattern = patternMap[preset];
    return {
      output: d.format(pattern),
      code: `dayjs('${iso}')\n  .tz('${tz}')\n  .locale('${loc}')\n  .format('${pattern}');`,
      note: 'Requires utc + timezone plugins (~1.5 kB combined).',
    };
  },

  parseInput(raw: string, strict: boolean) {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { output: 'Empty input', code: "dayjs('')", isError: true };
    }

    let d: dayjs.Dayjs;
    let code: string;

    if (strict) {
      const formats = [
        'YYYY-MM-DDTHH:mm:ss[Z]',
        'YYYY-MM-DDTHH:mm:ss.SSS[Z]',
        'YYYY-MM-DD',
        'MM/DD/YYYY',
        'YYYY-MM',
      ];
      d = dayjs(trimmed, formats, true);
      code = `dayjs('${trimmed}', formats, true) // strict`;
    } else {
      d = dayjs(trimmed);
      code = `dayjs('${trimmed}') // lenient`;
    }

    if (!d.isValid()) {
      return {
        output: 'Invalid Date',
        code,
        note: strict
          ? 'Strict mode rejects impossible dates like Feb 30.'
          : 'Unparseable date string.',
        isError: true,
      };
    }

    return {
      output: d.toISOString(),
      code,
      note: !strict && trimmed === '2026-02-30'
        ? 'Notice: lenient mode rolled Feb 30 forward into March!'
        : 'Returns an immutable Dayjs wrapper.',
    };
  },

  addDuration(iso: string, delta: DurationDelta, tz: string) {
    const next = dayjs(iso)
      .tz(tz)
      .add(delta.years, 'year')
      .add(delta.months, 'month')
      .add(delta.days, 'day')
      .add(delta.hours, 'hour');

    return {
      output: next.format('YYYY-MM-DD HH:mm (Z)'),
      code: `dayjs('${iso}').tz('${tz}')\n  .add(${delta.years}, 'year').add(${delta.months}, 'month')\n  .add(${delta.days}, 'day').add(${delta.hours}, 'hour');`,
      note: 'Chainable immutable calls return a fresh Day.js instance each step.',
    };
  },

  diffDates(isoA: string, isoB: string, locale: string) {
    const loc = DAYJS_LOCALE[locale] ?? 'en';
    const a = dayjs(isoA).locale(loc);
    const b = dayjs(isoB).locale(loc);
    const days = b.diff(a, 'day');
    const hours = b.diff(a, 'hour');
    const rel = b.from(a);
    return {
      output: `${rel} (${days}d / ${hours}h)`,
      code: `dayjs(b).locale('${loc}').from(dayjs(a));\ndayjs(b).diff(dayjs(a), 'day');`,
    };
  },

  convertTimezone(iso: string, targetTz: string) {
    const converted = dayjs(iso).tz(targetTz);
    return {
      output: converted.format('YYYY-MM-DD HH:mm:ss (Z)'),
      code: `dayjs('${iso}').tz('${targetTz}').format('YYYY-MM-DD HH:mm:ss (Z)');`,
      note: 'Delegates zone offsets to the runtime Intl API.',
    };
  },

  runMutabilityDemo(iso: string, addDays: number) {
    const original = dayjs(iso);
    const before = original.format('YYYY-MM-DD');
    const derived = original.add(addDays, 'day');
    const afterOriginal = original.format('YYYY-MM-DD');
    const afterDerived = derived.format('YYYY-MM-DD');
    return {
      before,
      afterOriginal,
      afterDerived,
      mutatedOriginal: before !== afterOriginal,
      code: `const original = dayjs('${iso.slice(0, 10)}');\nconst derived = original.add(${addDays}, 'day');\n// original stays ${afterOriginal}`,
    };
  },
};
