import { useState, type PointerEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  Mail,
  Printer,
} from 'lucide-react';
import { RESUME_DATA, type ProjectItem } from '../data/resume';

interface PortfolioSectionsProps {
  isSolidPanels: boolean;
  isPlainMode: boolean;
  onOpenResumeModal: () => void;
}

function isRealHttpUrl(url?: string): url is string {
  return Boolean(url && /^https?:\/\//i.test(url.trim()));
}

function isRealAssetUrl(url?: string): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) || (trimmed.startsWith('/') && trimmed.length > 1);
}

function ProjectCard({ project }: { project: ProjectItem }) {
  const hasRepo = isRealHttpUrl(project.githubUrl);
  const hasDemo = isRealHttpUrl(project.demoUrl);
  const hasScreenshot = isRealAssetUrl(project.screenshotUrl);
  const hasExternal = isRealHttpUrl(project.externalUrl);

  const cardClass = [
    'sub-panel',
    project.isFlagship ? 'flagship-panel' : '',
    project.isCompact ? 'compact-panel' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={cardClass}>
      <div className="sub-panel-top">
        <div>
          <h3 className={project.isFlagship ? 'flagship-title' : 'project-title'}>
            {project.title}
          </h3>
          <p className="sub-panel-org">{project.subtitle}</p>
        </div>
        {project.isFlagship && <span className="glass-chip flagship-chip">Flagship</span>}
      </div>

      {project.teamLabel && <p className="project-role-line">{project.teamLabel}</p>}

      {hasScreenshot && (
        <div className="project-screenshot-slot">
          <img
            src={project.screenshotUrl}
            alt={`${project.title} preview`}
            loading="lazy"
            decoding="async"
            className="project-screenshot-img"
          />
        </div>
      )}

      <p className="project-description">{project.description}</p>

      <p className="plain-meta">
        <span className="plain-meta-label">Built with:</span>{' '}
        {project.stack.join(', ')}
      </p>

      {(hasRepo || hasDemo || hasScreenshot || hasExternal) && (
        <div className="project-link-row">
          {hasRepo && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-glass btn-sm"
            >
              <span>GitHub</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
          {hasDemo && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-glass btn-sm"
            >
              <span>Live Demo</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
          {hasScreenshot && (
            <a
              href={project.screenshotUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-glass btn-sm"
            >
              <span>Screenshot</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
          {hasExternal && (
            <a
              href={project.externalUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-glass btn-sm"
            >
              <span>{project.externalLabel ?? project.externalUrl}</span>
              <ExternalLink size={13} aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export function PortfolioSections({
  isSolidPanels,
  isPlainMode,
  onOpenResumeModal,
}: PortfolioSectionsProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [showMoreProjects, setShowMoreProjects] = useState(false);

  const primaryProjects = RESUME_DATA.projects.slice(0, 3);
  const extraProjects = RESUME_DATA.projects.slice(3);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(RESUME_DATA.email);
      setCopiedEmail(true);
      globalThis.setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      window.location.href = `mailto:${RESUME_DATA.email}`;
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (isSolidPanels || isPlainMode || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 100;
    const y = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 100;
    event.currentTarget.style.setProperty('--mx', `${x.toFixed(1)}%`);
    event.currentTarget.style.setProperty('--my', `${y.toFixed(1)}%`);
  };

  return (
    <main id="main-content" className="sections-column">
      {/* INTRO */}
      <section id="intro" className="island-section" aria-labelledby="intro-heading">
        <article className="liquid-panel intro-card" onPointerMove={handlePointerMove}>
          <span className="liquid-edge-lens" aria-hidden="true" />
          <div className="liquid-panel-body">
            <div className="intro-hero-row">
              <div className="portrait-frame">
                <img
                  src="/shivam-headshot.jpg"
                  alt="Shivam Gupta"
                  width={132}
                  height={132}
                  className="portrait-img"
                  decoding="async"
                />
              </div>

              <div className="intro-copy glass-text-well">
                <span className="glass-chip location-chip">{RESUME_DATA.location}</span>
                <h1 id="intro-heading" className="hero-title">
                  {RESUME_DATA.name}
                </h1>
                <p className="hero-tagline">{RESUME_DATA.introTagline}.</p>
              </div>
            </div>

            <div className="intro-actions">
              <a href="#resume" className="btn btn-accent">
                Résumé
              </a>
              <a href="#contact" className="btn btn-glass">
                Contact
              </a>
              <a href="#projects" className="btn btn-glass">
                See my work
              </a>
            </div>
          </div>
        </article>
      </section>

      {/* ABOUT */}
      <section id="about" className="island-section" aria-labelledby="about-heading">
        <article className="liquid-panel" onPointerMove={handlePointerMove}>
          <span className="liquid-edge-lens" aria-hidden="true" />
          <div className="liquid-panel-body">
            <h2 id="about-heading" className="section-title">
              About
            </h2>
            <p className="lead-text glass-text-well">{RESUME_DATA.aboutText}</p>

            <h3 className="subsection-heading">Education</h3>
            <div className="stack-list">
              {RESUME_DATA.education.map((edu) => (
                <div key={edu.degree} className="sub-panel">
                  <div className="sub-panel-top">
                    <strong className="sub-panel-title">{edu.degree}</strong>
                    <span className="date-text">{edu.period}</span>
                  </div>
                  <p className="sub-panel-org">{edu.institution}</p>
                  <p className="sub-panel-detail">{edu.score}</p>
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* THINGS I'VE BUILT */}
      <section id="projects" className="island-section" aria-labelledby="projects-heading">
        <article className="liquid-panel" onPointerMove={handlePointerMove}>
          <span className="liquid-edge-lens" aria-hidden="true" />
          <div className="liquid-panel-body">
            <h2 id="projects-heading" className="section-title">
              Things I&apos;ve built
            </h2>

            <div className="stack-list">
              {primaryProjects.map((project) => (
                <ProjectCard key={project.title} project={project} />
              ))}
            </div>

            {extraProjects.length > 0 && (
              <div className="more-projects-wrap">
                <button
                  type="button"
                  className="btn btn-glass more-projects-toggle"
                  aria-expanded={showMoreProjects}
                  aria-controls="more-projects-panel"
                  onClick={() => setShowMoreProjects((prev) => !prev)}
                >
                  <span>
                    {showMoreProjects
                      ? 'Show fewer projects'
                      : `More projects (${extraProjects.length})`}
                  </span>
                  {showMoreProjects ? (
                    <ChevronUp size={16} aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} aria-hidden="true" />
                  )}
                </button>

                {showMoreProjects && (
                  <div id="more-projects-panel" className="stack-list more-projects-panel">
                    {extraProjects.map((project) => (
                      <ProjectCard key={project.title} project={project} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </article>
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="island-section" aria-labelledby="experience-heading">
        <article className="liquid-panel" onPointerMove={handlePointerMove}>
          <span className="liquid-edge-lens" aria-hidden="true" />
          <div className="liquid-panel-body">
            <h2 id="experience-heading" className="section-title">
              Experience
            </h2>

            <div className="stack-list">
              {RESUME_DATA.experience.map((exp) => (
                <div key={`${exp.role}-${exp.period}`} className="sub-panel">
                  <div className="sub-panel-top">
                    <div>
                      <h3 className="project-title">{exp.role}</h3>
                      <p className="sub-panel-org">{exp.organization}</p>
                    </div>
                    <span className="date-text">{exp.period}</span>
                  </div>

                  {exp.summary && <p className="project-description">{exp.summary}</p>}
                </div>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* SKILLS */}
      <section id="skills" className="island-section" aria-labelledby="skills-heading">
        <article className="liquid-panel" onPointerMove={handlePointerMove}>
          <span className="liquid-edge-lens" aria-hidden="true" />
          <div className="liquid-panel-body">
            <h2 id="skills-heading" className="section-title">
              Skills
            </h2>

            <div className="skills-plain-list glass-text-well">
              {RESUME_DATA.skills.map((group) => (
                <p key={group.category} className="skills-plain-row">
                  <strong>{group.category}:</strong> {group.items.join(', ')}
                </p>
              ))}
            </div>
          </div>
        </article>
      </section>

      {/* CONTACT & RÉSUMÉ */}
      <section id="contact" className="island-section" aria-labelledby="contact-heading">
        <article className="liquid-panel" onPointerMove={handlePointerMove}>
          <span className="liquid-edge-lens" aria-hidden="true" />
          <div className="liquid-panel-body">
            <h2 id="contact-heading" className="section-title">
              Contact
            </h2>
            <p className="lead-text glass-text-well">
              I&apos;m looking for software development internships. Feel free to reach
              out by email.
            </p>

            <div className="contact-primary-row">
              <a href={`mailto:${RESUME_DATA.email}`} className="btn btn-accent">
                <Mail size={16} aria-hidden="true" />
                <span>{RESUME_DATA.email}</span>
              </a>
              <button
                type="button"
                className="btn btn-glass"
                onClick={handleCopyEmail}
              >
                {copiedEmail ? (
                  <>
                    <Check size={16} aria-hidden="true" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy size={16} aria-hidden="true" />
                    <span>Copy email</span>
                  </>
                )}
              </button>
            </div>

            <div className="social-links" aria-label="Social links">
              {RESUME_DATA.socialLinks.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="sub-panel social-panel"
                >
                  <div className="social-card-top">
                    <span className="social-label">{item.label}</span>
                    <ExternalLink size={14} className="social-arrow" aria-hidden="true" />
                  </div>
                  <span className="social-value">{item.display}</span>
                </a>
              ))}
            </div>

            <div id="resume" className="sub-panel resume-anchor-box">
              <div className="resume-anchor-copy">
                <h3>Résumé</h3>
                <p>
                  Download my PDF résumé or open a printable formal view in your browser.
                </p>
              </div>

              <div className="resume-anchor-actions">
                <a
                  href={RESUME_DATA.resumePdfPath}
                  download={RESUME_DATA.resumePdfFilename}
                  className="btn btn-accent"
                >
                  <Download size={16} aria-hidden="true" />
                  <span>Download PDF</span>
                </a>

                <button
                  type="button"
                  className="btn btn-glass"
                  onClick={onOpenResumeModal}
                >
                  <Printer size={16} aria-hidden="true" />
                  <span>View / Print</span>
                </button>
              </div>
            </div>
          </div>
        </article>
      </section>
    </main>
  );
}
