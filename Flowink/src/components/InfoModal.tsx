import React, { useEffect } from 'react';
import { X, Github, Instagram, Globe, Sparkles, ShieldCheck, KeyRound } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';

interface InfoModalProps {
  open: boolean;
  onClose: () => void;
  t: TranslationStrings;
}

// Creator social links — update Instagram and Portfolio URLs below whenever ready
const CREATOR_LINKS = {
  github: 'https://github.com/gueawan',
  instagram: 'https://instagram.com/your-instagram-handle', // TODO: Replace with your Instagram URL
  portfolio: 'https://your-portfolio-url.com', // TODO: Replace with your Portfolio URL
};

export const InfoModal: React.FC<InfoModalProps> = ({ open, onClose, t }) => {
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
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/15 dark:bg-black/40 backdrop-blur-[3px] animate-backdrop-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.aboutFlowInk}
    >
      <div
        className="w-full max-w-md max-h-[calc(100dvh-32px)] flex flex-col rounded-[20px] neo-border neo-shadow-lg bg-[var(--surface-panel)] overflow-hidden animate-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#B6A1FF] text-[#111111] border-b-2 border-[#111111] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[9px] border-2 border-[#111111] bg-[#C6F662] flex items-center justify-center shadow-[2px_2px_0px_#111111]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <rect x="2.5" y="3" width="8.5" height="6.5" rx="2" fill="#111111" />
                <rect x="13" y="14.5" width="8.5" height="6.5" rx="2" fill="#111111" />
                <path
                  d="M11 6.25H16.5V14.5"
                  stroke="#111111"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <h2 className="font-display font-extrabold text-base leading-tight">
                {t.aboutFlowInk}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-[9px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center hover:bg-[#FFD17A] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-5 space-y-4 overflow-y-auto overscroll-contain">
          <div>
            <h3 className="font-display font-extrabold text-lg text-[var(--text-primary)] mb-1.5">
              {t.aboutHeadline}
            </h3>
            <p className="text-sm leading-relaxed text-[var(--text-muted)] font-medium">
              {t.aboutBody}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="p-2.5 rounded-[12px] border-2 border-[var(--border-ink)] bg-[#C6F662] text-[#111111] flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" />
              <span className="text-xs font-extrabold leading-tight">
                {t.aboutBadgeFree}
              </span>
            </div>
            <div className="p-2.5 rounded-[12px] border-2 border-[var(--border-ink)] bg-[#FFD17A] text-[#111111] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="text-xs font-extrabold leading-tight">
                {t.aboutBadgePrivate}
              </span>
            </div>
            <div className="p-2.5 rounded-[12px] border-2 border-[var(--border-ink)] bg-[#A5E3FF] text-[#111111] flex items-center gap-2">
              <KeyRound className="w-4 h-4 shrink-0" />
              <span className="text-xs font-extrabold leading-tight">
                {t.aboutBadgeNoKeys}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <a
              href={CREATOR_LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="neo-btn flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-[11px] bg-[#111111] text-white text-xs font-bold"
            >
              <Github className="w-4 h-4 shrink-0" />
              <span>{t.socialGithub}</span>
            </a>
            <a
              href={CREATOR_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="neo-btn flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-[11px] bg-[var(--surface-card)] text-[var(--text-primary)] text-xs font-bold"
            >
              <Instagram className="w-4 h-4 shrink-0" />
              <span>{t.socialInstagram}</span>
            </a>
            <a
              href={CREATOR_LINKS.portfolio}
              target="_blank"
              rel="noopener noreferrer"
              className="neo-btn flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-[11px] bg-[var(--surface-card)] text-[var(--text-primary)] text-xs font-bold"
            >
              <Globe className="w-4 h-4 shrink-0" />
              <span>{t.socialPortfolio}</span>
            </a>
          </div>
        </div>

        {/* Minimal Footer */}
        <div className="px-5 py-3 border-t-2 border-[var(--border-ink)] bg-[var(--surface-card)] flex items-center justify-center shrink-0">
          <p className="text-xs font-light tracking-wide text-[var(--text-muted)]">
            {t.madeByAwan}
          </p>
        </div>
      </div>
    </div>
  );
};
