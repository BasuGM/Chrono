import { useMemo, useState } from 'react';
import { ADAPTERS } from '../lib/adapters';
import { BASE_BUNDLE_KB, BUNDLE_FEATURES } from '../lib/catalog';
import { BundleFeatureId, LibraryId } from '../lib/types';

interface BundleEstimatorProps {
  activeLibraries: LibraryId[];
}

export function BundleEstimator({ activeLibraries }: BundleEstimatorProps) {
  const [selectedFeatures, setSelectedFeatures] = useState<BundleFeatureId[]>([
    'format',
    'arithmetic',
    'timezone',
  ]);

  const toggleFeature = (id: BundleFeatureId) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  const totals = useMemo(() => {
    const entries = activeLibraries.map((libId) => {
      const base = BASE_BUNDLE_KB[libId];
      const added = BUNDLE_FEATURES.filter((f) =>
        selectedFeatures.includes(f.id)
      ).reduce((sum, f) => sum + f.costsKb[libId], 0);
      const total = Number((base + added).toFixed(1));
      return {
        libId,
        name: ADAPTERS[libId].name,
        base,
        added: Number(added.toFixed(1)),
        total,
        treeShakable: ADAPTERS[libId].treeShakable,
      };
    });

    return entries.sort((a, b) => a.total - b.total);
  }, [activeLibraries, selectedFeatures]);

  const maxKb = Math.max(25, ...totals.map((t) => t.total));

  return (
    <section id="bundle" className="section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Bundle & Tree-Shaking Estimator</h2>
          <p className="section-subtitle">
            Toggle the capabilities your React bundle actually requires. Observe how tree-shakable libraries scale incrementally compared to monolithic builds (estimated minified + gzipped kB).
          </p>
        </div>

        <div className="check-grid" role="group" aria-label="Bundle features">
          {BUNDLE_FEATURES.map((feat) => {
            const checked = selectedFeatures.includes(feat.id);
            return (
              <label
                key={feat.id}
                className={`check-tile ${checked ? 'check-tile--checked' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleFeature(feat.id)}
                />
                <span>
                  <span className="check-tile__name">{feat.name}</span>
                  <span className="check-tile__desc">{feat.description}</span>
                </span>
              </label>
            );
          })}
        </div>

        <div className="bar-list" aria-live="polite">
          {totals.map((item, idx) => {
            const pct = item.total === 0 ? 1.5 : Math.max(3, (item.total / maxKb) * 100);
            const isSmallestNonZero = idx === 0 || (totals[0].total === 0 && idx === 1);
            return (
              <div key={item.libId} className="bar-item">
                <div className="bar-item__head">
                  <span className="bar-item__title">{item.name}</span>
                  <span
                    className="bar-item__metrics"
                    data-testid={`bundle-kb-${item.libId}`}
                  >
                    {item.total.toFixed(1)} kB gzip
                  </span>
                </div>
                <div className="bar-track" aria-hidden="true">
                  <div
                    className={`bar-fill ${isSmallestNonZero ? 'bar-fill--accent' : ''}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="bar-item__foot">
                  Base {item.base.toFixed(1)} kB + Selected features{' '}
                  {item.added.toFixed(1)} kB ·{' '}
                  {item.libId === 'native'
                    ? 'Built into browser runtime'
                    : item.treeShakable
                      ? 'Scales per imported function/plugin'
                      : 'Monolithic core footprint'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
