import { useState } from 'react';
import { Play } from 'lucide-react';
import { runLiveBenchmark } from '../lib/benchmark';
import { BENCHMARK_WORKLOADS } from '../lib/catalog';
import {
  BenchmarkEntry,
  BenchmarkWorkloadId,
  LibraryId,
} from '../lib/types';

interface BenchmarkRunnerProps {
  activeLibraries: LibraryId[];
}

const ITERATION_OPTIONS = [2000, 10000, 25000];

export function BenchmarkRunner({ activeLibraries }: BenchmarkRunnerProps) {
  const [workload, setWorkload] = useState<BenchmarkWorkloadId>('format');
  const [iterations, setIterations] = useState<number>(10000);
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<BenchmarkEntry[] | null>(null);

  const handleRun = async () => {
    setRunning(true);
    try {
      const entries = await runLiveBenchmark(
        activeLibraries,
        workload,
        iterations
      );
      setResults(entries);
    } finally {
      setRunning(false);
    }
  };

  const maxOps = results
    ? Math.max(1, ...results.map((r) => r.opsPerSec))
    : 1;

  const currentWorkloadMeta = BENCHMARK_WORKLOADS.find(
    (w) => w.id === workload
  );

  return (
    <section id="benchmarks" className="section section--ash">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">In-Browser Performance Benchmark</h2>
          <p className="section-subtitle">
            Measure actual execution throughput on your current machine and browser engine. Includes a short JIT warmup before timing each library.
          </p>
        </div>

        <div
          className="control-grid"
          style={{ backgroundColor: 'var(--color-white)' }}
        >
          <div className="field" style={{ gridColumn: 'span 2' }}>
            <span className="field__label">Workload</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {BENCHMARK_WORKLOADS.map((w) => (
                <button
                  key={w.id}
                  type="button"
                  className={`toggle-pill ${workload === w.id ? 'toggle-pill--active' : ''}`}
                  onClick={() => {
                    setWorkload(w.id);
                    setResults(null);
                  }}
                >
                  {w.label}
                </button>
              ))}
            </div>
            {currentWorkloadMeta && (
              <span className="lib-card__note">
                {currentWorkloadMeta.description}
              </span>
            )}
          </div>

          <div className="field">
            <span className="field__label">Iterations per library</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {ITERATION_OPTIONS.map((count) => (
                <button
                  key={count}
                  type="button"
                  className={`toggle-pill ${iterations === count ? 'toggle-pill--active' : ''}`}
                  onClick={() => setIterations(count)}
                >
                  {count.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="btn btn--primary"
              disabled={running}
              onClick={handleRun}
            >
              <Play size={15} strokeWidth={1.6} />
              {running ? 'Running Benchmark...' : 'Run Live Benchmark'}
            </button>
          </div>
        </div>

        {results ? (
          <div className="bar-list" aria-live="polite" data-testid="benchmark-results">
            {results.map((entry, idx) => {
              const pct = Math.max(4, (entry.opsPerSec / maxOps) * 100);
              return (
                <div key={entry.libraryId} className="bar-item">
                  <div className="bar-item__head">
                    <span className="bar-item__title">
                      {idx + 1}. {entry.name}
                    </span>
                    <span className="bar-item__metrics">
                      {entry.opsPerSec.toLocaleString()} ops/sec ·{' '}
                      {entry.totalMs.toFixed(2)} ms ·{' '}
                      {idx === 0 ? 'Fastest' : `${entry.relativeFactor}x slower`}
                    </span>
                  </div>
                  <div className="bar-track" aria-hidden="true">
                    <div
                      className={`bar-fill ${idx === 0 ? 'bar-fill--accent' : ''}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="bar-item"
            style={{
              textAlign: 'center',
              padding: '40px 24px',
              color: 'var(--color-pewter)',
            }}
          >
            Select a workload and click <strong>Run Live Benchmark</strong> to execute{' '}
            {iterations.toLocaleString()} real iterations across{' '}
            {activeLibraries.length} active libraries.
          </div>
        )}
      </div>
    </section>
  );
}
