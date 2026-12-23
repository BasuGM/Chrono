import { ADAPTERS } from '../lib/adapters';
import { LIBRARY_ORDER } from '../lib/catalog';
import { LibraryId } from '../lib/types';

interface LibrarySelectorBarProps {
  activeLibraries: LibraryId[];
  onToggleLibrary: (id: LibraryId) => void;
  onSelectPreset: (libs: LibraryId[]) => void;
}

export function LibrarySelectorBar({
  activeLibraries,
  onToggleLibrary,
  onSelectPreset,
}: LibrarySelectorBarProps) {
  return (
    <div id="library-bar" className="lib-bar" aria-label="Active library filter">
      <div className="container lib-bar__inner">
        <div className="lib-bar__group">
          <span className="lib-bar__label">Comparing:</span>
          {LIBRARY_ORDER.map((id) => {
            const active = activeLibraries.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                className={`toggle-pill ${active ? 'toggle-pill--active' : ''}`}
                onClick={() => onToggleLibrary(id)}
              >
                {ADAPTERS[id].name}
              </button>
            );
          })}
        </div>

        <div className="lib-bar__group">
          <button
            type="button"
            className="text-link"
            onClick={() => onSelectPreset([...LIBRARY_ORDER])}
          >
            Select all
          </button>
          <span style={{ color: 'var(--color-pale-silver)' }}>·</span>
          <button
            type="button"
            className="text-link"
            onClick={() => onSelectPreset(['date-fns', 'dayjs', 'luxon'])}
          >
            Modern only
          </button>
          <span style={{ color: 'var(--color-pale-silver)' }}>·</span>
          <button
            type="button"
            className="text-link"
            onClick={() => onSelectPreset(['date-fns', 'dayjs', 'native'])}
          >
            Lightweight
          </button>
        </div>
      </div>
    </div>
  );
}
