import { useEffect, useState } from 'react';
import { Layers, Menu, RotateCcw, SlidersHorizontal, X } from 'lucide-react';

interface NavbarProps {
  activeCount: number;
  totalCount: number;
  onResetAll: () => void;
  onJumpToSection: (sectionId: string) => void;
}

const NAV_ITEMS = [
  { id: 'playground', label: 'Playground' },
  { id: 'mutability', label: 'Mutability' },
  { id: 'bundle', label: 'Bundle Size' },
  { id: 'benchmarks', label: 'Benchmarks' },
  { id: 'advisor', label: 'Advisor' },
];

export function Navbar({
  activeCount,
  totalCount,
  onResetAll,
  onJumpToSection,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (id: string) => {
    setMobileOpen(false);
    onJumpToSection(id);
  };

  return (
    <>
      <header
        className={`site-header ${scrolled ? 'site-header--scrolled' : ''}`}
      >
        <div className="site-header__inner">
          <a
            href="#hero"
            className="brand-wordmark"
            onClick={(e) => {
              e.preventDefault();
              handleNav('hero');
            }}
          >
            CHRONO
          </a>

          <nav className="nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nav-btn"
                onClick={() => handleNav(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="nav-count-pill"
              onClick={() => handleNav('library-bar')}
              title="Filter active date libraries"
            >
              <Layers size={15} strokeWidth={1.6} />
              <span>
                {activeCount}/{totalCount} Active
              </span>
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={() => handleNav('matrix')}
              aria-label="Jump to feature matrix"
              title="Feature Matrix"
            >
              <SlidersHorizontal size={16} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              className="icon-btn"
              onClick={onResetAll}
              aria-label="Reset playground to defaults"
              title="Reset playground"
            >
              <RotateCcw size={16} strokeWidth={1.6} />
            </button>

            <button
              type="button"
              className="icon-btn mobile-menu-toggle"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={18} strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      {mobileOpen && (
        <div
          className="mobile-drawer-backdrop"
          onClick={() => setMobileOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="mobile-drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mobile-drawer__head">
              <span className="brand-wordmark">CHRONO</span>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
              >
                <X size={18} strokeWidth={1.6} />
              </button>
            </div>

            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                className="mobile-drawer__link nav-btn"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => handleNav(item.id)}
              >
                {item.label}
              </button>
            ))}

            <button
              type="button"
              className="mobile-drawer__link nav-btn"
              style={{ justifyContent: 'flex-start' }}
              onClick={() => handleNav('matrix')}
            >
              Feature Matrix
            </button>
          </div>
        </div>
      )}
    </>
  );
}
