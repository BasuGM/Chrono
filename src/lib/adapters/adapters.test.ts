import { describe, expect, it } from 'vitest';
import { ADAPTERS } from './index';
import { LIBRARY_ORDER } from '../catalog';

const EOM_ISO = '2026-01-31T15:30:00.000Z';
const NEXT_ISO = '2026-02-15T15:30:00.000Z';

describe('Date Library Adapters', () => {
  it('formats dates cleanly across all 5 adapters', () => {
    for (const id of LIBRARY_ORDER) {
      const res = ADAPTERS[id].formatDate(EOM_ISO, 'time24', 'en-US', 'UTC');
      expect(res.output).toContain('2026-01-31');
      expect(res.output).toContain('15:30');
      expect(res.code.length).toBeGreaterThan(5);
    }
  });

  it('distinguishes strict parsing of impossible calendar date 2026-02-30', () => {
    for (const id of LIBRARY_ORDER) {
      const strictRes = ADAPTERS[id].parseInput('2026-02-30', true);
      expect(strictRes.isError).toBe(true);
    }
  });

  it('demonstrates end-of-month clamping vs native Date overflow', () => {
    const delta = { years: 0, months: 1, days: 0, hours: 0 };
    expect(ADAPTERS['date-fns'].addDuration(EOM_ISO, delta, 'UTC').output).toContain('2026-02-28');
    expect(ADAPTERS.dayjs.addDuration(EOM_ISO, delta, 'UTC').output).toContain('2026-02-28');
    expect(ADAPTERS.luxon.addDuration(EOM_ISO, delta, 'UTC').output).toContain('2026-02-28');
    expect(ADAPTERS.moment.addDuration(EOM_ISO, delta, 'UTC').output).toContain('2026-02-28');
    // Native setUTCMonth overflows Jan 31 + 1 month into March
    expect(ADAPTERS.native.addDuration(EOM_ISO, delta, 'UTC').output).toContain('2026-03-03');
  });

  it('computes timezone conversions to America/New_York', () => {
    for (const id of LIBRARY_ORDER) {
      const res = ADAPTERS[id].convertTimezone(EOM_ISO, 'America/New_York');
      expect(res.output).toContain('10:30:00');
    }
  });

  it('computes relative diffs across all 5 adapters', () => {
    for (const id of LIBRARY_ORDER) {
      const res = ADAPTERS[id].diffDates(EOM_ISO, NEXT_ISO, 'en-US');
      expect(res.output).toContain('15d');
    }
  });

  it('accurately demonstrates immutability vs in-place mutation', () => {
    expect(ADAPTERS['date-fns'].runMutabilityDemo(EOM_ISO, 7).mutatedOriginal).toBe(false);
    expect(ADAPTERS.dayjs.runMutabilityDemo(EOM_ISO, 7).mutatedOriginal).toBe(false);
    expect(ADAPTERS.luxon.runMutabilityDemo(EOM_ISO, 7).mutatedOriginal).toBe(false);
    expect(ADAPTERS.moment.runMutabilityDemo(EOM_ISO, 7).mutatedOriginal).toBe(true);
    expect(ADAPTERS.native.runMutabilityDemo(EOM_ISO, 7).mutatedOriginal).toBe(true);
  });
});
