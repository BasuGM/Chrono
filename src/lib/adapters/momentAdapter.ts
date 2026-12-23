import moment from 'moment-timezone';
import { DateLibraryAdapter, DurationDelta, FormatPreset } from '../types';

const MOMENT_LOCALE: Record<string, string> = {
  'en-US': 'en',
  'en-GB': 'en-gb',
  'de-DE': 'de',
  'fr-FR': 'fr',
  'ja-JP': 'ja',
  'hi-IN': 'hi',
};

export const momentAdapter: DateLibraryAdapter = {
  id: 'moment',
  name: 'Moment.js',
  version: 'v2.30 + tz',
  tagline: 'Legacy mutable baseline (maintenance mode, monolithic bundle)',
  immutable: false,
  treeShakable: false,
  installCmd: 'npm install moment moment-timezone # legacy only',

  formatDate(iso: string, preset: FormatPreset, locale: string, tz: string) {
    const loc = MOMENT_LOCALE[locale] ?? 'en';
    const m = moment.tz(iso, tz).locale(loc);
    const patternMap: Record<FormatPreset, string> = {
      iso: 'YYYY-MM-DDTHH:mm:ssZ',
      long: 'dddd, MMMM D, YYYY',
      short: 'MM/DD/YYYY, h:mm A',
      time24: 'YYYY-MM-DD HH:mm:ss',
      weekday: 'ddd, MMM D, YYYY',
    };
    const pattern = patternMap[preset];
    return {
      output: m.format(pattern),
      code: `moment.tz('${iso}', '${tz}')\n  .locale('${loc}')\n  .format('${pattern}');`,
      note: 'Legacy: bundles full core (~72 kB) plus timezone tables (~29 kB).',
    };
  },

  parseInput(raw: string, strict: boolean) {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { output: 'Empty input', code: "moment('')", isError: true };
    }

    let m: moment.Moment;
    let code: string;

    if (strict) {
      const formats = [
        moment.ISO_8601,
        'YYYY-MM-DD',
        'MM/DD/YYYY',
        'YYYY-MM',
      ];
      m = moment.utc(trimmed, formats, true);
      code = `moment.utc('${trimmed}', formats, true) // strict`;
    } else {
      m = moment.utc(trimmed);
      code = `moment.utc('${trimmed}') // lenient`;
    }

    if (!m.isValid()) {
      return {
        output: 'Invalid Date',
        code,
        note: strict
          ? 'Strict parsing rejects impossible dates like 2026-02-30.'
          : 'Unparseable input.',
        isError: true,
      };
    }

    return {
      output: m.toISOString(),
      code,
      note: 'Moment instances are mutable — always .clone() before transforming.',
    };
  },

  addDuration(iso: string, delta: DurationDelta, tz: string) {
    const next = moment
      .tz(iso, tz)
      .add({
        years: delta.years,
        months: delta.months,
        days: delta.days,
        hours: delta.hours,
      });

    return {
      output: next.format('YYYY-MM-DD HH:mm (Z)'),
      code: `moment.tz('${iso}', '${tz}').add({\n  years: ${delta.years}, months: ${delta.months}, days: ${delta.days}, hours: ${delta.hours}\n});`,
      note: 'Warning: .add() mutates the Moment instance in place.',
    };
  },

  diffDates(isoA: string, isoB: string, locale: string) {
    const loc = MOMENT_LOCALE[locale] ?? 'en';
    const a = moment(isoA).locale(loc);
    const b = moment(isoB).locale(loc);
    const days = b.diff(a, 'days');
    const hours = b.diff(a, 'hours');
    const rel = b.from(a);
    return {
      output: `${rel} (${days}d / ${hours}h)`,
      code: `moment(b).from(moment(a));\nmoment(b).diff(moment(a), 'days');`,
    };
  },

  convertTimezone(iso: string, targetTz: string) {
    const converted = moment.tz(iso, targetTz);
    return {
      output: converted.format('YYYY-MM-DD HH:mm:ss (z / Z)'),
      code: `moment.tz('${iso}', '${targetTz}').format('YYYY-MM-DD HH:mm:ss (z / Z)');`,
      note: 'Requires shipping IANA timezone rules in your JavaScript bundle.',
    };
  },

  runMutabilityDemo(iso: string, addDays: number) {
    const original = moment.utc(iso);
    const before = original.format('YYYY-MM-DD');
    const derived = original.add(addDays, 'days');
    const afterOriginal = original.format('YYYY-MM-DD');
    const afterDerived = derived.format('YYYY-MM-DD');
    return {
      before,
      afterOriginal,
      afterDerived,
      mutatedOriginal: before !== afterOriginal,
      code: `const original = moment.utc('${iso.slice(0, 10)}');\nconst derived = original.add(${addDays}, 'days');\n// MUTATED! original is now ${afterOriginal}`,
    };
  },
};
