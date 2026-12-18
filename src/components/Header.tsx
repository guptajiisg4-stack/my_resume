import { SECTIONS, type SectionId } from '../data/resume';

interface HeaderProps {
  activeSection: SectionId;
  isPlainMode: boolean;
  webglSupported: boolean;
  onToggleMode: () => void;
}

export function Header({
  activeSection,
  isPlainMode,
  webglSupported,
  onToggleMode,
}: HeaderProps) {
  return (
    <header className="site-header" role="banner">
      <div className="header-glass-bar">
        <div className="header-left">
          <a href="#intro" className="brand-mark" title="Shivam Gupta — Back to top">
            <span className="brand-monogram" aria-hidden="true">
              SG
            </span>
            <span className="brand-name">Shivam Gupta</span>
          </a>

          <a href="#resume" className="glass-chip skip-to-resume">
            Skip to résumé
          </a>
        </div>

        <nav className="header-nav" aria-label="Sections">
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className={`nav-link ${activeSection === section.id ? 'is-active' : ''}`}
              aria-current={activeSection === section.id ? 'location' : undefined}
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="glass-chip mode-toggle"
            onClick={onToggleMode}
            disabled={!webglSupported && isPlainMode}
            title={
              !webglSupported
                ? 'WebGL is unavailable in this browser; showing plain layout'
                : isPlainMode
                  ? 'Switch to 3D dusk scene'
                  : 'Switch to Plain View'
            }
          >
            {isPlainMode ? '3D Scene' : 'Plain View'}
          </button>
        </div>
      </div>
    </header>
  );
}
