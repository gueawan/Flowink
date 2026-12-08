import React, { useEffect, useMemo, useState } from 'react';
import { X, Search, LayoutTemplate, GitBranch, Network, Trash2 } from 'lucide-react';
import {
  STARTER_TEMPLATES,
  StarterTemplate,
  TemplateCategory,
} from '../data/templates';
import { TranslationStrings } from '../i18n/translations';

interface TemplateGalleryModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTemplate: (template: StarterTemplate) => void;
  onClearCanvas: () => void;
  t: TranslationStrings;
}

export const TemplateGalleryModal: React.FC<TemplateGalleryModalProps> = ({
  open,
  onClose,
  onSelectTemplate,
  onClearCanvas,
  t,
}) => {
  const [activeCat, setActiveCat] = useState<TemplateCategory>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const categories: Array<{ id: TemplateCategory; label: string }> = [
    { id: 'all', label: t.catAll },
    { id: 'it-system', label: t.catItSystem },
    { id: 'algorithms', label: t.catAlgorithms },
    { id: 'business', label: t.catBusiness },
    { id: 'erd-uml', label: t.catErdUml },
    { id: 'mindmaps', label: t.catMindmaps },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STARTER_TEMPLATES.filter((tpl) => {
      if (activeCat !== 'all' && tpl.category !== activeCat) return false;
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.category.toLowerCase().includes(q)
      );
    });
  }, [activeCat, query]);

  if (!open) return null;

  const catBadgeColor = (cat: StarterTemplate['category']): string => {
    switch (cat) {
      case 'it-system':
        return 'bg-[#A5E3FF] text-[#111111]';
      case 'algorithms':
        return 'bg-[#FFD17A] text-[#111111]';
      case 'business':
        return 'bg-[#C6F662] text-[#111111]';
      case 'erd-uml':
        return 'bg-[#B6A1FF] text-[#111111]';
      case 'mindmaps':
      default:
        return 'bg-[#FF9E80] text-[#111111]';
    }
  };

  return (
    <div
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5 bg-black/15 dark:bg-black/40 backdrop-blur-[3px] animate-backdrop-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t.templateGalleryTitle}
    >
      <div
        className="w-full max-w-3xl max-h-[calc(100dvh-28px)] flex flex-col rounded-[20px] neo-border neo-shadow-lg bg-[var(--surface-panel)] overflow-hidden animate-pop-in overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#FFD17A] text-[#111111] border-b-2 border-[#111111] shrink-0">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5" />
            <h2 className="font-display font-extrabold text-base sm:text-lg">
              {t.templateGalleryTitle}
            </h2>
            <span className="px-2 py-0.5 rounded-[7px] border-2 border-[#111111] bg-[#FFFDF7] text-[11px] font-extrabold">
              {STARTER_TEMPLATES.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-[9px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center hover:bg-[#C6F662] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sticky Search & Category Tabs */}
        <div className="px-5 pt-4 pb-3 border-b-2 border-[var(--border-ink)] bg-[var(--surface-panel)] space-y-3 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchTemplates}
              className="w-full pl-9 pr-3 py-2 text-sm font-medium rounded-[10px] border-2 border-[var(--border-ink)] bg-[var(--surface-card)] text-[var(--text-primary)] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {categories.map((cat) => {
              const active = activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCat(cat.id)}
                  className={`px-3 py-1.5 rounded-[10px] border-2 border-[var(--border-ink)] text-xs font-extrabold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#C6F662] text-[#111111] shadow-[2px_2px_0px_var(--shadow-ink)]'
                      : 'bg-[var(--surface-card)] text-[var(--text-primary)] hover:bg-[#FFD17A]/40'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Grid */}
        <div className="p-4 sm:p-5 overflow-y-auto flex-1">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm font-bold text-[var(--text-muted)]">
              {t.noTemplatesMatch}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filtered.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    onSelectTemplate(tpl);
                    onClose();
                  }}
                  className="text-left p-3.5 rounded-[14px] border-2 border-[var(--border-ink)] bg-[var(--surface-card)] hover:bg-[#C6F662]/20 transition-all shadow-[3px_3px_0px_var(--shadow-ink)] active:translate-x-[2px] active:translate-y-[2px] active:shadow-[1px_1px_0px_var(--shadow-ink)] cursor-pointer flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1.5">
                      <span className="font-display font-extrabold text-sm text-[var(--text-primary)] leading-snug">
                        {tpl.name}
                      </span>
                      <span
                        className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-[7px] border-2 border-[#111111] text-[10px] font-extrabold uppercase ${catBadgeColor(
                          tpl.category
                        )}`}
                      >
                        {tpl.mode === 'mindmap' ? (
                          <Network className="w-3 h-3" />
                        ) : (
                          <GitBranch className="w-3 h-3" />
                        )}
                        {tpl.mode === 'mindmap' ? t.mindMap : t.flowchart}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[var(--text-muted)] leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Bottom Bar */}
        <div className="px-5 py-3 border-t-2 border-[var(--border-ink)] bg-[var(--surface-card)] flex items-center justify-between gap-3 shrink-0">
          <span className="text-xs font-bold text-[var(--text-muted)]">
            {filtered.length} / {STARTER_TEMPLATES.length}
          </span>
          <button
            type="button"
            onClick={() => {
              onClearCanvas();
              onClose();
            }}
            className="neo-btn flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] bg-[#FF7A59] text-[#111111] text-xs font-extrabold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{t.clearCanvasAction}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
