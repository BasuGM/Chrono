import { addDays, differenceInDays, format, parseISO } from 'date-fns';
import { TZDate } from '@date-fns/tz';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { DateTime } from 'luxon';
import moment from 'moment-timezone';
import { ADAPTERS } from './adapters';
import { BenchmarkEntry, BenchmarkWorkloadId, LibraryId } from './types';

dayjs.extend(utc);
dayjs.extend(timezone);

const SAMPLE_ISO = '2026-12-23T18:30:00.000Z';
const SAMPLE_ISO_B = '2027-02-14T10:15:00.000Z';
const TARGET_TZ = 'America/New_York';

function buildRunner(lib: LibraryId, workload: BenchmarkWorkloadId): () => unknown {
  const nativeA = new Date(SAMPLE_ISO);
  const nativeB = new Date(SAMPLE_ISO_B);
  const nativeFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'UTC',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const nativeTzFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: TARGET_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  const dfA = parseISO(SAMPLE_ISO);
  const dfB = parseISO(SAMPLE_ISO_B);
  const djA = dayjs(SAMPLE_ISO);
  const djB = dayjs(SAMPLE_ISO_B);
  const lxA = DateTime.fromISO(SAMPLE_ISO, { zone: 'utc' });
  const lxB = DateTime.fromISO(SAMPLE_ISO_B, { zone: 'utc' });
  const mmA = moment.utc(SAMPLE_ISO);
  const mmB = moment.utc(SAMPLE_ISO_B);

  switch (workload) {
    case 'parse':
      if (lib === 'date-fns') return () => parseISO(SAMPLE_ISO);
      if (lib === 'dayjs') return () => dayjs(SAMPLE_ISO);
      if (lib === 'luxon') return () => DateTime.fromISO(SAMPLE_ISO);
      if (lib === 'moment') return () => moment.utc(SAMPLE_ISO);
      return () => new Date(SAMPLE_ISO);

    case 'format':
      if (lib === 'date-fns') return () => format(dfA, 'yyyy-MM-dd HH:mm:ss');
      if (lib === 'dayjs') return () => djA.format('YYYY-MM-DD HH:mm:ss');
      if (lib === 'luxon') return () => lxA.toFormat('yyyy-MM-dd HH:mm:ss');
      if (lib === 'moment') return () => mmA.format('YYYY-MM-DD HH:mm:ss');
      return () => nativeFmt.format(nativeA);

    case 'add':
      if (lib === 'date-fns') return () => addDays(dfA, 30);
      if (lib === 'dayjs') return () => djA.add(30, 'day');
      if (lib === 'luxon') return () => lxA.plus({ days: 30 });
      if (lib === 'moment') return () => mmA.clone().add(30, 'days');
      return () => {
        const c = new Date(nativeA.getTime());
        c.setUTCDate(c.getUTCDate() + 30);
        return c;
      };

    case 'diff':
      if (lib === 'date-fns') return () => differenceInDays(dfB, dfA);
      if (lib === 'dayjs') return () => djB.diff(djA, 'day');
      if (lib === 'luxon') return () => lxB.diff(lxA, 'days').days;
      if (lib === 'moment') return () => mmB.diff(mmA, 'days');
      return () => Math.trunc((nativeB.getTime() - nativeA.getTime()) / 86_400_000);

    case 'timezone':
      if (lib === 'date-fns') return () => format(new TZDate(SAMPLE_ISO, TARGET_TZ), 'yyyy-MM-dd HH:mm');
      if (lib === 'dayjs') return () => dayjs(SAMPLE_ISO).tz(TARGET_TZ).format('YYYY-MM-DD HH:mm');
      if (lib === 'luxon') return () => DateTime.fromISO(SAMPLE_ISO).setZone(TARGET_TZ).toFormat('yyyy-MM-dd HH:mm');
      if (lib === 'moment') return () => moment.tz(SAMPLE_ISO, TARGET_TZ).format('YYYY-MM-DD HH:mm');
      return () => nativeTzFmt.format(new Date(SAMPLE_ISO));
  }
}

function nextFrame(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 16));
}

export async function runLiveBenchmark(
  libraries: LibraryId[],
  workload: BenchmarkWorkloadId,
  iterations: number
): Promise<BenchmarkEntry[]> {
  const raw: { libraryId: LibraryId; name: string; totalMs: number; opsPerSec: number }[] = [];

  for (const lib of libraries) {
    await nextFrame();
    const fn = buildRunner(lib, workload);

    // Brief JIT warmup
    const warmup = Math.min(200, Math.floor(iterations / 10));
    let sink: unknown;
    for (let i = 0; i < warmup; i++) {
      sink = fn();
    }

    const start = performance.now();
    for (let i = 0; i < iterations; i++) {
      sink = fn();
    }
    const elapsed = Math.max(0.05, performance.now() - start);
    void sink;

    raw.push({
      libraryId: lib,
      name: ADAPTERS[lib].name,
      totalMs: Number(elapsed.toFixed(2)),
      opsPerSec: Math.round((iterations / elapsed) * 1000),
    });
  }

  const fastestMs = Math.min(...raw.map((r) => r.totalMs));
  return raw
    .map((r) => ({
      ...r,
      relativeFactor: Number((r.totalMs / fastestMs).toFixed(2)),
    }))
    .sort((a, b) => a.totalMs - b.totalMs);
}
