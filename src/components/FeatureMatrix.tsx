import { useState } from 'react';
import { ADAPTERS } from '../lib/adapters';
import { FEATURE_MATRIX_ROWS } from '../lib/catalog';
import { LibraryId } from '../lib/types';

interface FeatureMatrixProps {
  activeLibraries: LibraryId[];
}

type CategoryFilter =
  | 'All'
  | 'Architecture'
  | 'Timezones & i18n'
  | 'Developer Experience';

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Architecture',
  'Timezones & i18n',
  'Developer Experience',
];

export function FeatureMatrix({ activeLibraries }: FeatureMatrixProps) {
  const [category, setCategory] = useState<CategoryFilter>('All');

  const rows =
    category === 'All'
      ? FEATURE_MATRIX_ROWS
      : FEATURE_MATRIX_ROWS.filter((r) => r.category === category);

  return (
    <section id="matrix" className="section">
      <div className="container">
        <div className="section-header">
          <h2 className="section-title">Technical Capability Matrix</h2>
          <p className="section-subtitle">
            Architectural tradeoffs across immutability, tree-shaking, internationalization, and TypeScript ergonomics.
          </p>
        </div>

        <div className="tab-strip" role="tablist" aria-label="Matrix category filter">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              className={`tab-btn ${category === cat ? 'tab-btn--active' : ''}`}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="matrix-wrap">
          <table className="matrix-table">
            <thead>
              <tr>
                <th style={{ width: '220px' }}>Capability</th>
                {activeLibraries.map((libId) => (
                  <th key={libId}>{ADAPTERS[libId].name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.feature}>
                  <td>
                    <span className="matrix-feature-name">{row.feature}</span>
                    <span className="matrix-feature-cat">{row.category}</span>
                  </td>
                  {activeLibraries.map((libId) => (
                    <td key={libId}>{row.values[libId]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
