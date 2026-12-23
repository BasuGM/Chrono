import { DateLibraryAdapter, DurationDelta, FormatPreset } from '../types';

function formatNativeParts(date: Date, tz: string) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZoneName: 'shortOffset',
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  const hour = get('hour') === '24' ? '00' : get('hour');
  return `${get('year')}-${get('month')}-${get('day')} ${hour}:${get('minute')}:${get('second')} (${get('timeZoneName')})`;
}

export const nativeAdapter: DateLibraryAdapter = {
  id: 'native',
  name: 'Native Date + Intl',
  version: 'ES2022 Built-in',
  tagline: 'Zero-dependency runtime Date paired with Intl formatters',
  immutable: false,
  treeShakable: true,
  installCmd: '// Zero dependencies — built into every browser',

  formatDate(iso: string, preset: FormatPreset, locale: string, tz: string) {
    const date = new Date(iso);
    let output: string;
    let code: string;

    switch (preset) {
      case 'iso':
        output = date.toISOString();
        code = `new Date('${iso}').toISOString(); // Always UTC`;
        break;
      case 'long':
        output = new Intl.DateTimeFormat(locale, {
          timeZone: tz,
          dateStyle: 'full',
        }).format(date);
        code = `new Intl.DateTimeFormat('${locale}', {\n  timeZone: '${tz}', dateStyle: 'full'\n}).format(new Date('${iso}'));`;
        break;
      case 'short':
        output = new Intl.DateTimeFormat(locale, {
          timeZone: tz,
          dateStyle: 'short',
          timeStyle: 'short',
        }).format(date);
        code = `new Intl.DateTimeFormat('${locale}', {\n  timeZone: '${tz}', dateStyle: 'short', timeStyle: 'short'\n}).format(new Date('${iso}'));`;
        break;
      case 'time24':
        output = formatNativeParts(date, tz);
        code = `new Intl.DateTimeFormat('en-CA', {\n  timeZone: '${tz}', hour12: false, /* parts */\n}).format(new Date('${iso}'));`;
        break;
      case 'weekday':
        output = new Intl.DateTimeFormat(locale, {
          timeZone: tz,
          weekday: 'short',
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }).format(date);
        code = `new Intl.DateTimeFormat('${locale}', {\n  timeZone: '${tz}', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'\n}).format(new Date('${iso}'));`;
        break;
    }

    return {
      output,
      code,
      note: '0 kB bundle cost, but custom token patterns require manual formatToParts.',
    };
  },

  parseInput(raw: string, strict: boolean) {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { output: 'Empty input', code: "new Date('')", isError: true };
    }

    const d = new Date(trimmed);
    const code = `new Date('${trimmed}')`;

    if (Number.isNaN(d.getTime())) {
      return {
        output: 'Invalid Date',
        code,
        note: 'Native Date returns Invalid Date (NaN timestamp).',
        isError: true,
      };
    }

    // Check overflow if strict
    if (strict && /^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const [y, m, day] = trimmed.split('-').map(Number);
      if (d.getUTCFullYear() !== y || d.getUTCMonth() + 1 !== m || d.getUTCDate() !== day) {
        return {
          output: `Overflowed to ${d.toISOString().slice(0, 10)} (invalid in strict check)`,
          code: `// Manual check required:\nconst d = new Date('${trimmed}');`,
          note: 'Native Date silently rolls 2026-02-30 into 2026-03-02 unless manually verified!',
          isError: true,
        };
      }
    }

    return {
      output: d.toISOString(),
      code,
      note:
        trimmed === '2026-02-30'
          ? 'Silently rolled Feb 30 forward into March 2 without throwing.'
          : 'Parsing non-ISO strings varies across JS engines.',
    };
  },

  addDuration(iso: string, delta: DurationDelta, tz: string) {
    const d = new Date(iso);
    d.setUTCFullYear(d.getUTCFullYear() + delta.years);
    d.setUTCMonth(d.getUTCMonth() + delta.months);
    d.setUTCDate(d.getUTCDate() + delta.days);
    d.setUTCHours(d.getUTCHours() + delta.hours);

    return {
      output: formatNativeParts(d, tz),
      code: `const d = new Date('${iso}');\nd.setUTCFullYear(d.getUTCFullYear() + ${delta.years});\nd.setUTCMonth(d.getUTCMonth() + ${delta.months});\nd.setUTCDate(d.getUTCDate() + ${delta.days});`,
      note: 'Caution: setUTCMonth overflows Jan 31 + 1 month into March instead of clamping to Feb 28!',
    };
  },

  diffDates(isoA: string, isoB: string, locale: string) {
    const a = new Date(isoA).getTime();
    const b = new Date(isoB).getTime();
    const diffMs = b - a;
    const hours = Math.trunc(diffMs / 3_600_000);
    const days = Math.trunc(diffMs / 86_400_000);
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    const rel =
      Math.abs(days) >= 1
        ? rtf.format(days, 'day')
        : rtf.format(hours, 'hour');

    return {
      output: `${rel} (${days}d / ${hours}h)`,
      code: `const days = Math.trunc((b - a) / 86_400_000);\nnew Intl.RelativeTimeFormat('${locale}', { numeric: 'auto' }).format(days, 'day');`,
    };
  },

  convertTimezone(iso: string, targetTz: string) {
    const d = new Date(iso);
    return {
      output: formatNativeParts(d, targetTz),
      code: `new Intl.DateTimeFormat('en-CA', {\n  timeZone: '${targetTz}', dateStyle: 'short', timeStyle: 'long'\n}).format(new Date('${iso}'));`,
      note: 'Intl formats timezones for display, but Date itself cannot store a timezone.',
    };
  },

  runMutabilityDemo(iso: string, addDays: number) {
    const original = new Date(iso);
    const before = original.toISOString().slice(0, 10);
    original.setUTCDate(original.getUTCDate() + addDays);
    const derived = original;
    const afterOriginal = original.toISOString().slice(0, 10);
    const afterDerived = derived.toISOString().slice(0, 10);
    return {
      before,
      afterOriginal,
      afterDerived,
      mutatedOriginal: before !== afterOriginal,
      code: `const original = new Date('${iso.slice(0, 10)}');\noriginal.setUTCDate(original.getUTCDate() + ${addDays});\n// MUTATED! original is now ${afterOriginal}`,
    };
  },
};
