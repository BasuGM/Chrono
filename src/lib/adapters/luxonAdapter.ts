import { DateTime } from 'luxon';
import { DateLibraryAdapter, DurationDelta, FormatPreset } from '../types';

export const luxonAdapter: DateLibraryAdapter = {
  id: 'luxon',
  name: 'Luxon',
  version: 'v3.5',
  tagline: 'Immutable DateTime, Duration & Interval powered by native Intl',
  immutable: true,
  treeShakable: false,
  installCmd: 'npm install luxon && npm install -D @types/luxon',

  formatDate(iso: string, preset: FormatPreset, locale: string, tz: string) {
    const dt = DateTime.fromISO(iso, { zone: tz }).setLocale(locale);
    let output: string;
    let codeLine: string;

    switch (preset) {
      case 'iso':
        output = dt.toISO() ?? 'Invalid';
        codeLine = '.toISO()';
        break;
      case 'long':
        output = dt.toLocaleString(DateTime.DATE_HUGE);
        codeLine = '.toLocaleString(DateTime.DATE_HUGE)';
        break;
      case 'short':
        output = dt.toLocaleString(DateTime.DATETIME_SHORT);
        codeLine = '.toLocaleString(DateTime.DATETIME_SHORT)';
        break;
      case 'time24':
        output = dt.toFormat('yyyy-MM-dd HH:mm:ss');
        codeLine = ".toFormat('yyyy-MM-dd HH:mm:ss')";
        break;
      case 'weekday':
        output = dt.toFormat('ccc, LLL d, yyyy');
        codeLine = ".toFormat('ccc, LLL d, yyyy')";
        break;
    }

    return {
      output,
      code: `DateTime.fromISO('${iso}', { zone: '${tz}' })\n  .setLocale('${locale}')${codeLine};`,
      note: 'Zero extra bytes for locales or IANA timezone databases.',
    };
  },

  parseInput(raw: string, strict: boolean) {
    const trimmed = raw.trim();
    if (!trimmed) {
      return { output: 'Empty input', code: "DateTime.fromISO('')", isError: true };
    }

    let dt = DateTime.fromISO(trimmed, { zone: 'utc' });
    let code = `DateTime.fromISO('${trimmed}', { zone: 'utc' })`;

    if (!dt.isValid && /^\d{2}\/\d{2}\/\d{4}$/.test(trimmed)) {
      dt = DateTime.fromFormat(trimmed, 'MM/dd/yyyy', { zone: 'utc' });
      code = `DateTime.fromFormat('${trimmed}', 'MM/dd/yyyy', { zone: 'utc' })`;
    }

    if (!dt.isValid) {
      return {
        output: `Invalid (${dt.invalidReason ?? 'unparseable'})`,
        code,
        note: strict
          ? `Luxon exposes structured invalidReason: "${dt.invalidReason}".`
          : 'Luxon always validates calendar dates strictly.',
        isError: true,
      };
    }

    return {
      output: dt.toISO() ?? 'Invalid',
      code,
      note: 'Always validates calendar boundaries (never silently overflows Feb 30).',
    };
  },

  addDuration(iso: string, delta: DurationDelta, tz: string) {
    const next = DateTime.fromISO(iso, { zone: tz }).plus({
      years: delta.years,
      months: delta.months,
      days: delta.days,
      hours: delta.hours,
    });
    return {
      output: next.toFormat('yyyy-MM-dd HH:mm (ZZ)'),
      code: `DateTime.fromISO('${iso}', { zone: '${tz}' }).plus({\n  years: ${delta.years}, months: ${delta.months}, days: ${delta.days}, hours: ${delta.hours}\n});`,
      note: 'Preserves DST wall-clock intuition when adding days vs. hours.',
    };
  },

  diffDates(isoA: string, isoB: string, locale: string) {
    const a = DateTime.fromISO(isoA);
    const b = DateTime.fromISO(isoB);
    const diff = b.diff(a, ['days', 'hours']);
    const days = Math.trunc(diff.days);
    const totalHours = Math.trunc(b.diff(a, 'hours').hours);
    const rel = b.toRelative({ base: a, locale }) ?? 'same time';
    return {
      output: `${rel} (${days}d / ${totalHours}h)`,
      code: `dtB.toRelative({ base: dtA, locale: '${locale}' });\ndtB.diff(dtA, ['days', 'hours']);`,
    };
  },

  convertTimezone(iso: string, targetTz: string) {
    const converted = DateTime.fromISO(iso).setZone(targetTz);
    return {
      output: converted.toFormat('yyyy-MM-dd HH:mm:ss (ZZZZ / ZZ)'),
      code: `DateTime.fromISO('${iso}')\n  .setZone('${targetTz}')\n  .toFormat('yyyy-MM-dd HH:mm:ss (ZZZZ / ZZ)');`,
      note: `DST active: ${converted.isInDST ? 'Yes' : 'No'} · Zone: ${converted.zoneName}`,
    };
  },

  runMutabilityDemo(iso: string, addDays: number) {
    const original = DateTime.fromISO(iso, { zone: 'utc' });
    const before = original.toISODate() ?? '';
    const derived = original.plus({ days: addDays });
    const afterOriginal = original.toISODate() ?? '';
    const afterDerived = derived.toISODate() ?? '';
    return {
      before,
      afterOriginal,
      afterDerived,
      mutatedOriginal: before !== afterOriginal,
      code: `const original = DateTime.fromISO('${iso.slice(0, 10)}');\nconst derived = original.plus({ days: ${addDays} });\n// original stays ${afterOriginal}`,
    };
  },
};
