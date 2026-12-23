import {
  add,
  differenceInDays,
  differenceInHours,
  format,
  formatDistance,
  isValid,
  parse,
  parseISO,
} from 'date-fns';
import { TZDate } from '@date-fns/tz';
import { de, enGB, enUS, fr, hi, ja } from 'date-fns/locale';
import { DateLibraryAdapter, DurationDelta, FormatPreset } from '../types';

const LOCALE_MAP: Record<string, typeof enUS> = {
  'en-US': enUS,
  'en-GB': enGB,
  'de-DE': de,
  'fr-FR': fr,
  'ja-JP': ja,
  'hi-IN': hi,
};

function getLocaleObj(locale: string) {
  return LOCALE_MAP[locale] ?? enUS;
}

export const dateFnsAdapter: DateLibraryAdapter = {
  id: 'date-fns',
  name: 'date-fns',
  version: 'v4 + @date-fns/tz',
  tagline: 'Modular, tree-shakable pure functions over native Date',
  immutable: true,
  treeShakable: true,
  installCmd: 'npm install date-fns @date-fns/tz',

  formatDate(iso: string, preset: FormatPreset, locale: string, tz: string) {
    const loc = getLocaleObj(locale);
    const tzDate = new TZDate(iso, tz);
    const patternMap: Record<FormatPreset, string> = {
      iso: "yyyy-MM-dd'T'HH:mm:ssXXX",
      long: 'PPPP',
      short: 'Pp',
      time24: 'yyyy-MM-dd HH:mm:ss',
      weekday: 'EEE, MMM d, yyyy',
    };
    const pattern = patternMap[preset];
    const output = format(tzDate, pattern, { locale: loc });
    const localeImport = locale === 'en-US' ? '' : `, { locale: ${locale.slice(0, 2)} }`;
    return {
      output,
      code: `const d = new TZDate('${iso}', '${tz}');\nformat(d, "${pattern}"${localeImport});`,
      note: 'Tree-shakes down to only imported functions.',
    };
  },

  parseInput(raw: string, strict: boolean) {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { output: 'Empty input', code: "parseISO('')", isError: true };
    }

    let parsed: Date;
    let code: string;

    if (/^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
      parsed = parse(trimmed, 'MM/dd/yyyy', new Date());
      code = `parse('${trimmed}', 'MM/dd/yyyy', new Date())`;
    } else {
      parsed = parseISO(trimmed);
      code = `parseISO('${trimmed}')`;
    }

    if (!isValid(parsed)) {
      return {
        output: 'Invalid Date',
        code,
        note: strict
          ? 'Rejects invalid calendar dates (e.g. Feb 30) automatically.'
          : 'parseISO strictly validates ISO 8601 dates.',
        isError: true,
      };
    }

    return {
      output: parsed.toISOString(),
      code,
      note: 'Returns a standard native Date instance.',
    };
  },

  addDuration(iso: string, delta: DurationDelta, tz: string) {
    const base = new TZDate(iso, tz);
    const next = add(base, {
      years: delta.years,
      months: delta.months,
      days: delta.days,
      hours: delta.hours,
    });
    return {
      output: format(next, 'yyyy-MM-dd HH:mm (XXX)'),
      code: `add(new TZDate('${iso}', '${tz}'), {\n  years: ${delta.years}, months: ${delta.months}, days: ${delta.days}, hours: ${delta.hours}\n});`,
      note: 'Clamps end-of-month overflow cleanly without mutating input.',
    };
  },

  diffDates(isoA: string, isoB: string, locale: string) {
    const a = parseISO(isoA);
    const b = parseISO(isoB);
    const days = differenceInDays(b, a);
    const hours = differenceInHours(b, a);
    const relative = formatDistance(b, a, {
      addSuffix: true,
      locale: getLocaleObj(locale),
    });
    return {
      output: `${relative} (${days}d / ${hours}h)`,
      code: `formatDistance(parseISO(b), parseISO(a), { addSuffix: true });\ndifferenceInDays(parseISO(b), parseISO(a));`,
    };
  },

  convertTimezone(iso: string, targetTz: string) {
    const converted = new TZDate(iso, targetTz);
    return {
      output: format(converted, 'yyyy-MM-dd HH:mm:ss (zzz / XXX)'),
      code: `const z = new TZDate('${iso}', '${targetTz}');\nformat(z, 'yyyy-MM-dd HH:mm:ss (zzz / XXX)');`,
      note: 'TZDate extends native Date using the browser Intl API.',
    };
  },

  runMutabilityDemo(iso: string, addDays: number) {
    const original = parseISO(iso);
    const before = format(original, 'yyyy-MM-dd');
    const derived = add(original, { days: addDays });
    const afterOriginal = format(original, 'yyyy-MM-dd');
    const afterDerived = format(derived, 'yyyy-MM-dd');
    return {
      before,
      afterOriginal,
      afterDerived,
      mutatedOriginal: before !== afterOriginal,
      code: `const original = parseISO('${iso.slice(0, 10)}');\nconst derived = add(original, { days: ${addDays} });\n// original stays ${afterOriginal}`,
    };
  },
};
