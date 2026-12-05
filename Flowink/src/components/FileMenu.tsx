import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  CopyPlus,
  Download,
  FilePlus2,
  FolderOpen,
  LayoutTemplate,
  Pencil,
  Printer,
  Save,
  SaveAll,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { RecentProjectEntry } from '../types/diagram';
import { TranslationStrings } from '../i18n/translations';

interface FileMenuProps {
  projectName: string;
  onRenameProject: (nextName: string) => void;
  recentProjects: RecentProjectEntry[];
  onOpenTemplates: () => void;
  onNewProject: () => void;
  onImportFile: (file: File) => void;
  onLoadRecent: (entry: RecentProjectEntry) => void;
  onDeleteRecent: (id: string) => void;
  onSaveProject: () => void;
  onSaveAsProject: () => void;
  onMakeCopy: () => void;
  onShareLink: () => void;
  onOpenExport: () => void;
  onPrint: () => void;
  onClose: () => void;
  t: TranslationStrings;
}

function formatRecentTime(ts: number): string {
  try {
    const d = new Date(ts);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const FileMenu: React.FC<FileMenuProps> = ({
  projectName,
  onRenameProject,
  recentProjects,
  onOpenTemplates,
  onNewProject,
  onImportFile,
  onLoadRecent,
  onDeleteRecent,
  onSaveProject,
  onSaveAsProject,
  onMakeCopy,
  onShareLink,
  onOpenExport,
  onPrint,
  onClose,
  t,
}) => {
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(projectName);
  const [recentsOpen, setRecentsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setNameDraft(projectName);
  }, [projectName]);

  useEffect(() => {
    if (editingName) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editingName]);

  const commitName = () => {
    const trimmed = nameDraft.trim();
    if (trimmed && trimmed !== projectName) {
      onRenameProject(trimmed);
    } else if (!trimmed) {
      setNameDraft(projectName);
    }
    setEditingName(false);
  };

  return (
    <div
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      role="menu"
      aria-label={t.fileMenu}
      className="neo-popover animate-pop-in fixed left-2 right-2 top-[70px] sm:absolute sm:left-0 sm:right-auto sm:top-full sm:mt-2 sm:w-80 max-h-[calc(100dvh-92px)] flex flex-col rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden z-50"
    >
      {/* Hidden File Import Input (.flowink.json, .json, .txt, .mmd) */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".flowink.json,.json,.txt,.mmd,application/json,text/plain"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) {
            onImportFile(file);
            onClose();
          }
          e.target.value = '';
        }}
      />

      {/* Sticky Header: Active Project Filename + Inline Rename */}
      <div className="px-3.5 py-2.5 bg-[#C6F662] border-b-2 border-[#111111] shrink-0">
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#111111]/80">
            {t.projectFilename}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close file menu"
            className="w-6 h-6 rounded-[7px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {editingName ? (
          <div className="flex items-center gap-1.5">
            <input
              ref={inputRef}
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitName();
                } else if (e.key === 'Escape') {
                  e.stopPropagation();
                  setNameDraft(projectName);
                  setEditingName(false);
                }
              }}
              onBlur={commitName}
              aria-label={t.projectFilename}
              className="flex-1 min-w-0 h-8 px-2 rounded-[8px] border-2 border-[#111111] bg-[#FFFDF7] text-xs font-extrabold text-[#111111] focus:outline-none"
            />
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                commitName();
              }}
              aria-label={t.apply}
              className="h-8 w-8 rounded-[8px] border-2 border-[#111111] bg-[#111111] text-white flex items-center justify-center cursor-pointer shrink-0"
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setEditingName(true)}
              className="flex-1 min-w-0 text-left font-display text-sm font-extrabold text-[#111111] truncate hover:underline cursor-pointer"
              title={t.renameFile}
            >
              {projectName || t.untitledFlow}
            </button>
            <button
              type="button"
              onClick={() => setEditingName(true)}
              aria-label={t.renameFile}
              title={t.renameFile}
              className="h-7 px-2 rounded-[8px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>{t.renameFile}</span>
            </button>
          </div>
        )}
      </div>

      {/* Scrollable Menu Actions */}
      <div className="p-2 space-y-1 overflow-y-auto overscroll-contain flex-1">
        {/* Template Gallery (Moved from top toolbar) */}
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onOpenTemplates();
          }}
          className="w-full px-3 py-2 rounded-[10px] bg-[#FFD17A] border-2 border-[#111111] text-[#111111] text-xs font-extrabold flex items-center justify-between gap-2 cursor-pointer hover:brightness-95 transition-all"
        >
          <span className="flex items-center gap-2 min-w-0">
            <LayoutTemplate className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{t.templateGalleryMenu}</span>
          </span>
        </button>

        <div className="h-[2px] bg-[#111111]/10 dark:bg-[#F4F1EA]/15 my-1.5" />

        {/* New... */}
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onNewProject();
          }}
          className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <FilePlus2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.newProject}</span>
          </span>
        </button>

        {/* Import File... */}
        <button
          type="button"
          role="menuitem"
          onClick={() => fileInputRef.current?.click()}
          className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.importFile}</span>
          </span>
          <span className="text-[10px] font-mono-code opacity-60">.json .mmd .txt</span>
        </button>

        {/* Open Recent (Expandable Submenu) */}
        <div className="rounded-[10px] border-2 border-transparent">
          <button
            type="button"
            role="menuitem"
            aria-expanded={recentsOpen}
            onClick={() => setRecentsOpen((v) => !v)}
            className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.openRecent}</span>
              {recentProjects.length > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[#B6A1FF] text-[#111111] text-[10px] font-extrabold border border-[#111111] tabular-nums">
                  {recentProjects.length}
                </span>
              )}
            </span>
            {recentsOpen ? (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>

          {recentsOpen && (
            <div className="mt-1 ml-2 pl-2 border-l-2 border-[#111111]/25 dark:border-[#F4F1EA]/25 space-y-1">
              {recentProjects.length === 0 ? (
                <p className="px-2 py-2 text-[11px] font-semibold text-[#52525B] dark:text-[#B8B5AD]">
                  {t.noRecentProjects}
                </p>
              ) : (
                recentProjects.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center gap-1 rounded-[9px] bg-[#FFFDF7] dark:bg-[#141416] border-2 border-[#111111]/20 dark:border-[#F4F1EA]/25 hover:border-[#111111] dark:hover:border-[#F4F1EA] p-1"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onLoadRecent(entry);
                        onClose();
                      }}
                      className="flex-1 min-w-0 text-left px-1.5 py-0.5 cursor-pointer"
                    >
                      <div className="text-[11px] font-extrabold text-[#111111] dark:text-[#F4F1EA] truncate">
                        {entry.name}
                      </div>
                      <div className="text-[10px] font-semibold text-[#52525B] dark:text-[#B8B5AD] tabular-nums">
                        {formatRecentTime(entry.savedAt)}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteRecent(entry.id)}
                      aria-label={`${t.deleteLabel} ${entry.name}`}
                      className="w-7 h-7 rounded-[7px] hover:bg-[#FF7A59] text-[#111111] dark:text-[#F4F1EA] hover:text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <div className="h-[2px] bg-[#111111]/10 dark:bg-[#F4F1EA]/15 my-1.5" />

        {/* Save (Ctrl+S) */}
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onSaveProject();
            onClose();
          }}
          className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Save className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.saveProject}</span>
          </span>
          <span className="text-[10px] font-mono-code opacity-60">Ctrl+S</span>
        </button>

        {/* Save As... (Ctrl+Shift+S) */}
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onSaveAsProject();
            onClose();
          }}
          className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <SaveAll className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.saveAsProject}</span>
          </span>
          <span className="text-[10px] font-mono-code opacity-60">Ctrl+Shift+S</span>
        </button>

        {/* Make a Copy */}
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onMakeCopy();
            onClose();
          }}
          className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <CopyPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.makeCopy}</span>
          </span>
        </button>

        <div className="h-[2px] bg-[#111111]/10 dark:bg-[#F4F1EA]/15 my-1.5" />

        {/* Share Link */}
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onShareLink();
            onClose();
          }}
          className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.shareLink}</span>
          </span>
        </button>

        {/* Export */}
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onOpenExport();
          }}
          className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.export}...</span>
          </span>
        </button>

        {/* Print (Ctrl+P) */}
        <button
          type="button"
          role="menuitem"
          onClick={() => {
            onClose();
            onPrint();
          }}
          className="w-full px-3 py-2 rounded-[10px] text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#26262C] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] text-xs font-bold flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.printDiagram}</span>
          </span>
          <span className="text-[10px] font-mono-code opacity-60">Ctrl+P</span>
        </button>
      </div>
    </div>
  );
};
