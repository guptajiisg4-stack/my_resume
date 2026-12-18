import { useEffect } from 'react';
import { Printer, X, Mail, MapPin, Download } from 'lucide-react';
import { RESUME_DATA } from '../data/resume';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeModal({ open, onClose }: ResumeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <div className="modal-toolbar no-print">
          <div className="modal-toolbar-title">
            <h2 id="resume-modal-title">Résumé</h2>
          </div>
          <div className="modal-toolbar-actions">
            <a
              href={RESUME_DATA.resumePdfPath}
              download={RESUME_DATA.resumePdfFilename}
              className="btn btn-accent btn-sm"
            >
              <Download size={15} aria-hidden="true" />
              <span>Download PDF</span>
            </a>
            <button
              type="button"
              className="btn btn-glass btn-sm"
              onClick={() => window.print()}
            >
              <Printer size={15} aria-hidden="true" />
              <span>Print / Save PDF</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onClose}
              aria-label="Close résumé preview"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <article className="printable-resume">
          <header className="pr-header">
            <h1>{RESUME_DATA.name}</h1>
            <p className="pr-role">{RESUME_DATA.introTagline}</p>
            <div className="pr-meta">
              <span>
                <MapPin size={13} aria-hidden="true" /> {RESUME_DATA.location}
              </span>
              <span>
                <Mail size={13} aria-hidden="true" /> {RESUME_DATA.email}
              </span>
              <span>{RESUME_DATA.previousPortfolioLabel}</span>
              {RESUME_DATA.socialLinks.map((link) => (
                <a key={link.label} href={link.href} target="_blank" rel="noreferrer">
                  {link.display}
                </a>
              ))}
            </div>
          </header>

          <section className="pr-block">
            <h3>Summary</h3>
            <p>{RESUME_DATA.formalSummary}</p>
          </section>

          <section className="pr-block">
            <h3>Education</h3>
            {RESUME_DATA.education.map((edu) => (
              <div key={edu.degree} className="pr-row">
                <div>
                  <strong>{edu.degree}</strong>
                  <div className="pr-sub">
                    {edu.institution} · {edu.score}
                  </div>
                </div>
                <span className="pr-date">{edu.period}</span>
              </div>
            ))}
          </section>

          <section className="pr-block">
            <h3>Projects</h3>
            {RESUME_DATA.projects.map((proj) => (
              <div key={proj.title} className="pr-item">
                <div className="pr-row">
                  <strong>
                    {proj.title} — {proj.subtitle}
                  </strong>
                  <span className="pr-date">{proj.stack.join(', ')}</span>
                </div>
                {proj.teamLabel && <div className="pr-sub">{proj.teamLabel}</div>}
                <ul>
                  {proj.formalHighlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>

          <section className="pr-block">
            <h3>Experience</h3>
            {RESUME_DATA.experience.map((exp) => (
              <div key={`${exp.role}-${exp.period}`} className="pr-item">
                <div className="pr-row">
                  <div>
                    <strong>{exp.role}</strong>
                    <div className="pr-sub">{exp.organization}</div>
                  </div>
                  <span className="date-text pr-date">{exp.period}</span>
                </div>
                {exp.highlights.length > 0 && (
                  <ul>
                    {exp.highlights.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </section>

          <section className="pr-block">
            <h3>Skills</h3>
            <div className="pr-skills">
              {RESUME_DATA.skills.map((group) => (
                <p key={group.category}>
                  <strong>{group.category}:</strong> {group.items.join(', ')}
                </p>
              ))}
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
