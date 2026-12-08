import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  FileText,
  Globe,
  Home,
  Info,
  LayoutGrid,
  LayoutTemplate,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Palette,
  Redo2,
  Save,
  Settings,
  Share2,
  SlidersHorizontal,
  Sun,
  Undo2,
  X,
} from 'lucide-react';
import {
  CustomPalette,
  DiagramMode,
  DiagramThemeId,
  EdgeRouting,
  LanguageCode,
  LayoutDirection,
  RecentProjectEntry,
} from '../types/diagram';
import { DEFAULT_CUSTOM_PALETTE, THEME_LIST } from '../data/templates';
import { LANGUAGES, TranslationStrings } from '../i18n/translations';
import { FileMenu } from './FileMenu';

interface TopToolbarProps {
  projectName: string;
  onRenameProject: (nextName: string) => void;
  recentProjects: RecentProjectEntry[];
  onNewProject: () => void;
  onImportFile: (file: File) => void;
  onLoadRecent: (entry: RecentProjectEntry) => void;
  onDeleteRecent: (id: string) => void;
  onSaveProject: () => void;
  onSaveAsProject: () => void;
  onMakeCopy: () => void;
  onPrint: () => void;
  mode: DiagramMode;
  onModeChange: (mode: DiagramMode) => void;
  canvasMode: boolean;
  onToggleCanvasMode: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  direction: LayoutDirection;
  onDirectionChange: (dir: LayoutDirection) => void;
  routing: EdgeRouting;
  onRoutingChange: (routing: EdgeRouting) => void;
  themeId: DiagramThemeId;
  onThemeChange: (id: DiagramThemeId) => void;
  customPalette: CustomPalette;
  onCustomPaletteChange: (patch: Partial<CustomPalette>) => void;
  onSaveCustomPalette: () => void;
  customBg: string | null;
  onCustomBgChange: (color: string | null) => void;
  transparentCanvas: boolean;
  onTransparentCanvasChange: (transparent: boolean) => void;
  onOpenTemplates: () => void;
  onShareLink: () => void;
  onOpenExport: () => void;
  onOpenInfo: () => void;
  isDark: boolean;
  onToggleDark: (e: React.MouseEvent<HTMLButtonElement>) => void;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  showCoverOnStartup: boolean;
  onToggleShowCoverOnStartup: (show: boolean) => void;
  customCursor: boolean;
  onToggleCustomCursor: (enabled: boolean) => void;
  onGoHome: () => void;
  editorCollapsed: boolean;
  onToggleEditorCollapsed: () => void;
  t: TranslationStrings;
}

export const TopToolbar: React.FC<TopToolbarProps> = ({
  projectName,
  onRenameProject,
  recentProjects,
  onNewProject,
  onImportFile,
  onLoadRecent,
  onDeleteRecent,
  onSaveProject,
  onSaveAsProject,
  onMakeCopy,
  onPrint,
  mode,
  onModeChange,
  canvasMode,
  onToggleCanvasMode,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  direction,
  onDirectionChange,
  routing,
  onRoutingChange,
  themeId,
  onThemeChange,
  customPalette,
  onCustomPaletteChange,
  onSaveCustomPalette,
  customBg,
  onCustomBgChange,
  transparentCanvas,
  onTransparentCanvasChange,
  onOpenTemplates,
  onShareLink,
  onOpenExport,
  onOpenInfo,
  isDark,
  onToggleDark,
  language,
  onLanguageChange,
  showCoverOnStartup,
  onToggleShowCoverOnStartup,
  customCursor,
  onToggleCustomCursor,
  onGoHome,
  editorCollapsed,
  onToggleEditorCollapsed,
  t,
}) => {
  const [openMenu, setOpenMenu] = useState<'file' | 'diagram' | 'settings' | 'mobile' | null>(null);
  const [diagramTab, setDiagramTab] = useState<'presets' | 'custom'>(
    themeId === 'custom' ? 'custom' : 'presets'
  );
  const barRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (barRef.current && !barRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const routingOptions: Array<{ value: EdgeRouting; label: string }> = [
    { value: 'orthogonal', label: t.orthogonal },
    { value: 'curved', label: t.curved },
    { value: 'straight', label: t.straight },
  ];

  const palette = customPalette ?? DEFAULT_CUSTOM_PALETTE;

  const customColorFields: Array<{
    key: keyof Pick<
      CustomPalette,
      'canvasBg' | 'primaryFill' | 'decisionFill' | 'accentFill' | 'strokeColor' | 'textColor'
    >;
    label: string;
  }> = [
    { key: 'canvasBg', label: t.customCanvasFill },
    { key: 'primaryFill', label: t.primaryNodeFill },
    { key: 'decisionFill', label: t.decisionNodeFill },
    { key: 'accentFill', label: t.accentNodeFill },
    { key: 'strokeColor', label: t.borderLineColor },
    { key: 'textColor', label: t.textColor },
  ];

  return (
    <header
      ref={barRef}
      className={`relative shrink-0 px-1.5 sm:px-4 pt-2 sm:pt-3 pb-1.5 sm:pb-2 bg-[#FFFDF7] dark:bg-[#141416] ${
        openMenu ? 'z-50' : 'z-30'
      }`}
    >
      {/* Subtle Dim + Blur Backdrop behind open File / Diagram / Settings / Mobile popovers */}
      {openMenu && (
        <div
          data-ui-overlay="true"
          onWheel={(e) => e.stopPropagation()}
          onClick={() => setOpenMenu(null)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-black/15 dark:bg-black/40 backdrop-blur-[3px] animate-backdrop-fade"
        />
      )}

      <div className="relative z-50 neo-panel bg-white dark:bg-[#1C1C20] rounded-2xl px-2 sm:px-3.5 h-13 sm:h-14 flex flex-nowrap items-center justify-between gap-1.5 sm:gap-2">
        {/* LEFT ZONE: Home Icon + Static FlowInk Logo + File/Berkas Dropdown + Undo/Redo */}
        <div className="flex flex-nowrap items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onGoHome}
            aria-label={t.homeCover}
            title={t.homeCover}
            className="neo-btn h-10 w-10 md:h-9 md:w-9 rounded-[10px] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center shrink-0"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 select-none">
            <span
              className="w-8 h-8 rounded-[10px] bg-[#C6F662] border-2 border-[#111111] flex items-center justify-center shrink-0"
              aria-hidden="true"
            >
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
                <rect x="2" y="2" width="7" height="6" rx="1.5" fill="#111111" />
                <rect x="11" y="12" width="7" height="6" rx="1.5" fill="#111111" />
                <path
                  d="M9 5H13.5C14.3 5 15 5.7 15 6.5V12"
                  stroke="#111111"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <span className="hidden sm:inline font-display text-base sm:text-xl font-extrabold tracking-tight text-[#111111] dark:text-[#F4F1EA] whitespace-nowrap">
              FlowInk
            </span>
          </div>

          {/* File / Berkas Dropdown Trigger (Visible on Desktop, Tablet & Mobile) */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'file' ? null : 'file')}
              aria-expanded={openMenu === 'file'}
              aria-haspopup="menu"
              data-testid="file-menu-button"
              title={`${t.fileMenu} — ${projectName || t.untitledFlow}`}
              className={`neo-btn h-10 md:h-9 px-2.5 rounded-[10px] text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0 ${
                openMenu === 'file'
                  ? 'bg-[#C6F662] text-[#111111]'
                  : 'bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA]'
              }`}
            >
              <FileText className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.fileMenu}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>

            {openMenu === 'file' && (
              <FileMenu
                projectName={projectName}
                onRenameProject={onRenameProject}
                recentProjects={recentProjects}
                onOpenTemplates={onOpenTemplates}
                onNewProject={onNewProject}
                onImportFile={onImportFile}
                onLoadRecent={onLoadRecent}
                onDeleteRecent={onDeleteRecent}
                onSaveProject={onSaveProject}
                onSaveAsProject={onSaveAsProject}
                onMakeCopy={onMakeCopy}
                onShareLink={onShareLink}
                onOpenExport={onOpenExport}
                onPrint={onPrint}
                onClose={() => setOpenMenu(null)}
                t={t}
              />
            )}
          </div>

          {/* Undo & Redo (Desktop + Tablet) */}
          <div className="hidden md:flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onUndo}
              disabled={!canUndo}
              aria-label={t.undo}
              title={`${t.undo} (Ctrl+Z)`}
              className="neo-btn h-9 w-9 rounded-[10px] bg-white dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center shrink-0"
            >
              <Undo2 className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onRedo}
              disabled={!canRedo}
              aria-label={t.redo}
              title={`${t.redo} (Ctrl+Y)`}
              className="neo-btn h-9 w-9 rounded-[10px] bg-white dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center shrink-0"
            >
              <Redo2 className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* CENTER ZONE (Desktop + Tablet): Flowchart | Mind Map Pill + Canvas/Split Mode Toggle + Diagram Style Dropdown */}
        <div className="hidden md:flex flex-nowrap items-center gap-1.5 lg:gap-2 shrink-0">
          {/* Tablet Collapse Editor Button (when in Split Mode) */}
          {!canvasMode && (
            <button
              type="button"
              onClick={onToggleEditorCollapsed}
              aria-label={editorCollapsed ? t.showEditor : t.collapseEditor}
              title={editorCollapsed ? t.showEditor : t.collapseEditor}
              className="flex lg:hidden neo-btn h-9 w-9 rounded-[10px] bg-[#FFD17A] text-[#111111] items-center justify-center shrink-0"
            >
              {editorCollapsed ? (
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
              ) : (
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}

          {/* Segmented Mode Switch */}
          <div
            role="tablist"
            aria-label={t.modeLabel}
            className="flex items-center p-0.5 rounded-full bg-[#FFFDF7] dark:bg-[#141416] border-2 border-[#111111] dark:border-[#F4F1EA] shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'flowchart'}
              onClick={() => onModeChange('flowchart')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                mode === 'flowchart'
                  ? 'bg-[#C6F662] text-[#111111] border border-[#111111]'
                  : 'text-[#111111] dark:text-[#F4F1EA] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {t.flowchart}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'mindmap'}
              onClick={() => onModeChange('mindmap')}
              className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                mode === 'mindmap'
                  ? 'bg-[#B6A1FF] text-[#111111] border border-[#111111]'
                  : 'text-[#111111] dark:text-[#F4F1EA] hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              {t.mindMap}
            </button>
          </div>

          {/* Canvas Mode / Split Mode Toggle */}
          <button
            type="button"
            onClick={onToggleCanvasMode}
            aria-pressed={canvasMode}
            title={canvasMode ? t.splitMode : t.canvasMode}
            className={`neo-btn h-9 px-2.5 xl:px-3 rounded-[10px] text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
              canvasMode
                ? 'bg-[#C6F662] text-[#111111]'
                : 'bg-[#B6A1FF] text-[#111111]'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">
              {canvasMode ? t.splitMode : t.canvasMode}
            </span>
          </button>

          {/* Consolidated Diagram Style Dropdown (Direction + Routing + 12 Themes + Custom Palette) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'diagram' ? null : 'diagram')}
              aria-expanded={openMenu === 'diagram'}
              aria-haspopup="true"
              title={t.diagramMenu}
              className="neo-btn h-9 px-2.5 xl:px-3 rounded-[10px] bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t.diagramMenu}</span>
              <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            </button>

            {openMenu === 'diagram' && (
              <div
                data-ui-overlay="true"
                onWheel={(e) => e.stopPropagation()}
                className="neo-popover animate-pop-in absolute left-1/2 -translate-x-1/2 mt-2 w-[340px] max-h-[calc(100dvh-96px)] flex flex-col rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden z-50"
              >
                {/* Sticky Header */}
                <div className="px-4 py-2.5 bg-[#FFD17A] border-b-2 border-[#111111] flex items-center justify-between shrink-0">
                  <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#111111] flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.diagramOptions}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(null)}
                    aria-label="Close diagram popover"
                    className="w-7 h-7 rounded-[8px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Scrollable Body */}
                <div className="p-3.5 space-y-3.5 overflow-y-auto overscroll-contain flex-1">
                  {/* Direction & Edge Routing */}
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#52525B] dark:text-[#B8B5AD] mb-1.5">
                        {t.layoutDirection}
                      </p>
                      <div className="grid grid-cols-2 gap-1">
                        <button
                          type="button"
                          onClick={() => onDirectionChange('TB')}
                          aria-pressed={direction === 'TB'}
                          className={`h-8 rounded-[8px] text-xs font-extrabold border-2 border-[#111111] dark:border-[#F4F1EA] flex items-center justify-center gap-1 cursor-pointer ${
                            direction === 'TB'
                              ? 'bg-[#C6F662] text-[#111111]'
                              : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                          }`}
                        >
                          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>TB</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDirectionChange('LR')}
                          aria-pressed={direction === 'LR'}
                          className={`h-8 rounded-[8px] text-xs font-extrabold border-2 border-[#111111] dark:border-[#F4F1EA] flex items-center justify-center gap-1 cursor-pointer ${
                            direction === 'LR'
                              ? 'bg-[#C6F662] text-[#111111]'
                              : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                          }`}
                        >
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>LR</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#52525B] dark:text-[#B8B5AD] mb-1.5">
                        {t.edgeRouting}
                      </p>
                      <select
                        value={routing}
                        onChange={(e) => onRoutingChange(e.target.value as EdgeRouting)}
                        aria-label={t.edgeRouting}
                        className="w-full h-8 px-2 rounded-[8px] text-xs font-bold bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer"
                      >
                        {routingOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Theme Tabs: Presets (12) vs Custom Palette */}
                  <div>
                    <div className="grid grid-cols-2 gap-1.5 mb-2.5">
                      <button
                        type="button"
                        onClick={() => setDiagramTab('presets')}
                        className={`h-8 rounded-[9px] text-xs font-extrabold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                          diagramTab === 'presets'
                            ? 'bg-[#C6F662] text-[#111111]'
                            : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                        }`}
                      >
                        {t.presetsTab} ({THEME_LIST.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDiagramTab('custom');
                          onThemeChange('custom');
                        }}
                        className={`h-8 rounded-[9px] text-xs font-extrabold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                          diagramTab === 'custom'
                            ? 'bg-[#B6A1FF] text-[#111111]'
                            : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                        }`}
                      >
                        {t.customPaletteTab}
                      </button>
                    </div>

                    {diagramTab === 'presets' ? (
                      <div className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-1.5">
                          {THEME_LIST.map((item) => {
                            const active = themeId === item.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  onThemeChange(item.id);
                                  onCustomBgChange(null);
                                }}
                                className={`px-2 py-2 rounded-[10px] text-left text-[11px] font-extrabold border-2 cursor-pointer transition-colors flex flex-col gap-1.5 ${
                                  active
                                    ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
                                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-[#111111]/25 dark:border-[#F4F1EA]/25 hover:border-[#111111] dark:hover:border-[#F4F1EA]'
                                }`}
                              >
                                <span className="truncate w-full">{item.name}</span>
                                <span className="flex items-center gap-1" aria-hidden="true">
                                  <span
                                    className="w-4 h-4 rounded-full border border-[#111111]"
                                    style={{ backgroundColor: item.canvasBg }}
                                  />
                                  <span
                                    className="w-4 h-4 rounded-full border border-[#111111]"
                                    style={{ backgroundColor: item.nodeAltFills.terminator }}
                                  />
                                  <span
                                    className="w-4 h-4 rounded-full border border-[#111111]"
                                    style={{ backgroundColor: item.nodeAltFills.decision }}
                                  />
                                  <span
                                    className="w-4 h-4 rounded-full border border-[#111111]"
                                    style={{ backgroundColor: item.nodeStroke }}
                                  />
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Quick Canvas BG override + Transparent toggle */}
                        <div className="pt-2.5 border-t-2 border-[#111111]/15 dark:border-[#F4F1EA]/20 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label
                              htmlFor="canvas-custom-bg"
                              className="text-xs font-bold text-[#111111] dark:text-[#F4F1EA]"
                            >
                              {t.customCanvasFill}
                            </label>
                            <div className="flex items-center gap-1.5">
                              <input
                                id="canvas-custom-bg"
                                type="color"
                                value={
                                  customBg ??
                                  THEME_LIST.find((th) => th.id === themeId)?.canvasBg ??
                                  '#FFFDF7'
                                }
                                onChange={(e) => {
                                  onTransparentCanvasChange(false);
                                  onCustomBgChange(e.target.value);
                                }}
                                className="w-7 h-7 rounded border-2 border-[#111111] cursor-pointer bg-transparent"
                              />
                              {customBg && (
                                <button
                                  type="button"
                                  onClick={() => onCustomBgChange(null)}
                                  className="text-[11px] font-bold px-2 py-1 rounded bg-[#FF7A59] text-[#111111] border border-[#111111] cursor-pointer"
                                >
                                  {t.reset}
                                </button>
                              )}
                            </div>
                          </div>
                          <label className="flex items-center justify-between gap-2 cursor-pointer">
                            <span className="text-xs font-bold text-[#111111] dark:text-[#F4F1EA]">
                              {t.transparentBg}
                            </span>
                            <input
                              type="checkbox"
                              checked={transparentCanvas}
                              onChange={(e) => onTransparentCanvasChange(e.target.checked)}
                              className="w-4 h-4 accent-[#111111] cursor-pointer"
                            />
                          </label>
                        </div>
                      </div>
                    ) : (
                      /* Custom Palette Builder */
                      <div className="space-y-2.5">
                        {customColorFields.map((field) => {
                          const val = palette[field.key];
                          return (
                            <div
                              key={field.key}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="text-xs font-bold text-[#111111] dark:text-[#F4F1EA] truncate">
                                {field.label}
                              </span>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <input
                                  type="text"
                                  value={val}
                                  aria-label={`${field.label} hex`}
                                  onChange={(e) => {
                                    onThemeChange('custom');
                                    onCustomBgChange(null);
                                    onCustomPaletteChange({ [field.key]: e.target.value });
                                  }}
                                  className="w-20 h-7 px-1.5 rounded-[7px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[11px] font-mono font-bold text-[#111111] dark:text-[#F4F1EA]"
                                />
                                <input
                                  type="color"
                                  value={/^#[0-9A-Fa-f]{6}$/.test(val) ? val : '#FFFFFF'}
                                  aria-label={field.label}
                                  onChange={(e) => {
                                    onThemeChange('custom');
                                    onCustomBgChange(null);
                                    if (field.key === 'canvasBg') {
                                      onTransparentCanvasChange(false);
                                    }
                                    onCustomPaletteChange({ [field.key]: e.target.value });
                                  }}
                                  className="w-7 h-7 rounded border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer bg-transparent"
                                />
                              </div>
                            </div>
                          );
                        })}

                        <label className="flex items-center justify-between gap-2 pt-1 cursor-pointer">
                          <span className="text-xs font-bold text-[#111111] dark:text-[#F4F1EA]">
                            {t.transparentBg}
                          </span>
                          <input
                            type="checkbox"
                            checked={transparentCanvas}
                            onChange={(e) => onTransparentCanvasChange(e.target.checked)}
                            className="w-4 h-4 accent-[#111111] cursor-pointer"
                          />
                        </label>

                        <label className="flex items-center justify-between gap-2 cursor-pointer">
                          <span className="text-xs font-bold text-[#111111] dark:text-[#F4F1EA]">
                            {t.hardShadowToggle}
                          </span>
                          <input
                            type="checkbox"
                            checked={palette.hardShadow}
                            onChange={(e) => {
                              onThemeChange('custom');
                              onCustomPaletteChange({ hardShadow: e.target.checked });
                            }}
                            className="w-4 h-4 accent-[#111111] cursor-pointer"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={onSaveCustomPalette}
                          className="neo-btn w-full h-9 rounded-[10px] bg-[#C6F662] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5 mt-1"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.saveMyPalette}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT ZONE: Short Share + Export CTA + Info (i) + Settings Gear */}
        <div className="flex flex-nowrap items-center gap-1.5 shrink-0">
          {/* Short Share Button (Desktop + Tablet) */}
          <button
            type="button"
            onClick={onShareLink}
            aria-label={t.shareLink}
            title={t.shareLink}
            className="hidden md:flex neo-btn h-9 px-2.5 rounded-[10px] bg-[#A5E3FF] text-[#111111] text-xs font-extrabold items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden lg:inline">{t.shareShort}</span>
          </button>

          {/* Primary Export CTA */}
          <button
            type="button"
            onClick={onOpenExport}
            className="neo-btn h-10 md:h-9 px-2.5 sm:px-3 rounded-[10px] bg-[#111111] dark:bg-[#C6F662] text-white dark:text-[#111111] text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.export}</span>
          </button>

          {/* Info ("i") Button (Desktop + Tablet) */}
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              onOpenInfo();
            }}
            aria-label={t.aboutFlowInk}
            title={t.aboutFlowInk}
            className="hidden md:flex neo-btn h-9 w-9 rounded-[10px] bg-white dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] items-center justify-center shrink-0"
          >
            <Info className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Settings Gear Button & Popover (Desktop + Tablet) */}
          <div className="relative hidden md:block">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'settings' ? null : 'settings')}
              aria-expanded={openMenu === 'settings'}
              aria-haspopup="true"
              aria-label={t.settingsTitle}
              title={t.settingsTitle}
              className="neo-btn h-9 w-9 rounded-[10px] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center shrink-0"
            >
              <Settings className="w-4 h-4" aria-hidden="true" />
            </button>

            {openMenu === 'settings' && (
              <div
                data-ui-overlay="true"
                onWheel={(e) => e.stopPropagation()}
                className="neo-popover animate-pop-in absolute right-0 mt-2 w-72 max-h-[calc(100dvh-96px)] flex flex-col rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden z-50"
              >
                <div className="px-4 py-2.5 bg-[#B6A1FF] border-b-2 border-[#111111] flex items-center justify-between shrink-0">
                  <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#111111]">
                    {t.settingsTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenMenu(null)}
                    aria-label="Close settings"
                    className="w-7 h-7 rounded-[8px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="p-3.5 space-y-3.5 overflow-y-auto overscroll-contain flex-1">
                  {/* Light / Dark Mode */}
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#52525B] dark:text-[#B8B5AD] mb-1.5">
                      {t.diagramTheme}
                    </p>
                    <button
                      type="button"
                      onClick={(e) => onToggleDark(e)}
                      className="neo-btn-flat w-full h-10 px-3 rounded-[10px] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] text-xs font-extrabold flex items-center justify-between"
                    >
                      <span className="flex items-center gap-2">
                        {isDark ? (
                          <Sun className="w-4 h-4 text-[#FFD17A]" aria-hidden="true" />
                        ) : (
                          <Moon className="w-4 h-4" aria-hidden="true" />
                        )}
                        <span>{isDark ? t.switchToLight : t.switchToDark}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#C6F662] text-[#111111] text-[10px] font-extrabold border border-[#111111]">
                        {isDark ? t.darkUi : t.lightUi}
                      </span>
                    </button>
                  </div>

                  {/* Show Cover on Startup Toggle */}
                  <label className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] cursor-pointer">
                    <span className="text-xs font-bold text-[#111111] dark:text-[#F4F1EA]">
                      {t.showCoverOnStartup}
                    </span>
                    <input
                      type="checkbox"
                      checked={showCoverOnStartup}
                      onChange={(e) => onToggleShowCoverOnStartup(e.target.checked)}
                      className="w-4 h-4 accent-[#111111] cursor-pointer shrink-0"
                    />
                  </label>

                  {/* Playful Neo-Brutalist Custom Cursor Toggle */}
                  <label className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] cursor-pointer">
                    <span className="text-xs font-bold text-[#111111] dark:text-[#F4F1EA]">
                      {t.customCursor}
                    </span>
                    <input
                      type="checkbox"
                      checked={customCursor}
                      onChange={(e) => onToggleCustomCursor(e.target.checked)}
                      className="w-4 h-4 accent-[#111111] cursor-pointer shrink-0"
                    />
                  </label>

                  {/* 12-Language Switcher (2-Column Grid) */}
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#52525B] dark:text-[#B8B5AD] mb-1.5 flex items-center gap-1.5">
                      <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.language} (12)</span>
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {LANGUAGES.map((langItem) => {
                        const active = language === langItem.code;
                        return (
                          <button
                            key={langItem.code}
                            type="button"
                            onClick={() => onLanguageChange(langItem.code)}
                            className={`px-2 py-1.5 rounded-[9px] text-left text-[11px] font-bold flex items-center justify-between border-2 cursor-pointer transition-colors ${
                              active
                                ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
                                : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-[#111111]/20 dark:border-[#F4F1EA]/25 hover:border-[#111111] dark:hover:border-[#F4F1EA]'
                            }`}
                          >
                            <span className="truncate">{langItem.nativeName}</span>
                            {active ? (
                              <Check className="w-3 h-3 shrink-0" aria-hidden="true" />
                            ) : (
                              <span className="font-mono-code text-[10px] opacity-70 shrink-0">
                                {langItem.short}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Settings Gear (< 768px) */}
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'mobile' ? null : 'mobile')}
            aria-label={t.settingsTitle}
            aria-expanded={openMenu === 'mobile'}
            className="flex md:hidden neo-btn h-10 w-10 rounded-[10px] bg-[#FFD17A] text-[#111111] items-center justify-center shrink-0"
          >
            {openMenu === 'mobile' ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Settings className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Settings & Diagram Sheet */}
      {openMenu === 'mobile' && (
        <div
          data-ui-overlay="true"
          onWheel={(e) => e.stopPropagation()}
          className="relative z-50 md:hidden neo-popover animate-pop-in mt-2 rounded-2xl bg-white dark:bg-[#1C1C20] p-4 space-y-4 max-h-[75dvh] overflow-y-auto overscroll-contain"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-sm font-extrabold text-[#111111] dark:text-[#F4F1EA]">
              {t.settingsTitle}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onUndo}
                disabled={!canUndo}
                aria-label={t.undo}
                className="neo-btn-flat h-10 w-10 rounded-[10px] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center disabled:opacity-40"
              >
                <Undo2 className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onRedo}
                disabled={!canRedo}
                aria-label={t.redo}
                className="neo-btn-flat h-10 w-10 rounded-[10px] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center disabled:opacity-40"
              >
                <Redo2 className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onToggleDark}
                className="neo-btn-flat h-10 px-3 rounded-[10px] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] text-xs font-bold flex items-center gap-1.5"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>{isDark ? t.lightUi : t.darkUi}</span>
              </button>
            </div>
          </div>

          {/* Quick Action Buttons: Templates, Share, About */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onOpenTemplates();
              }}
              className="neo-btn h-10 px-2 rounded-[10px] bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1"
            >
              <LayoutTemplate className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.templates}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onShareLink();
                setOpenMenu(null);
              }}
              className="neo-btn h-10 px-2 rounded-[10px] bg-[#A5E3FF] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1"
            >
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.shareShort}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenMenu(null);
                onOpenInfo();
              }}
              className="neo-btn h-10 px-2 rounded-[10px] bg-[#B6A1FF] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1"
            >
              <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.aboutFlowInk}</span>
            </button>
          </div>

          {/* Mode */}
          <div>
            <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
              {t.modeLabel}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onModeChange('flowchart')}
                className={`h-10 rounded-[10px] text-xs font-bold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                  mode === 'flowchart'
                    ? 'bg-[#C6F662] text-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                }`}
              >
                {t.flowchart}
              </button>
              <button
                type="button"
                onClick={() => onModeChange('mindmap')}
                className={`h-10 rounded-[10px] text-xs font-bold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                  mode === 'mindmap'
                    ? 'bg-[#B6A1FF] text-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                }`}
              >
                {t.mindMap}
              </button>
            </div>
          </div>

          {/* Direction & Routing */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
                {t.layoutDirection}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onDirectionChange('TB')}
                  className={`h-10 rounded-[10px] text-xs font-bold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                    direction === 'TB'
                      ? 'bg-[#C6F662] text-[#111111]'
                      : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                  }`}
                >
                  TB
                </button>
                <button
                  type="button"
                  onClick={() => onDirectionChange('LR')}
                  className={`h-10 rounded-[10px] text-xs font-bold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                    direction === 'LR'
                      ? 'bg-[#C6F662] text-[#111111]'
                      : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                  }`}
                >
                  LR
                </button>
              </div>
            </div>
            <div>
              <label
                htmlFor="mobile-routing-select"
                className="block text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5"
              >
                {t.edgeRouting}
              </label>
              <select
                id="mobile-routing-select"
                value={routing}
                onChange={(e) => onRoutingChange(e.target.value as EdgeRouting)}
                className="w-full h-10 px-2.5 rounded-[10px] text-xs font-bold bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-2 border-[#111111] dark:border-[#F4F1EA]"
              >
                {routingOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Diagram Theme */}
          <div>
            <label
              htmlFor="mobile-theme-select"
              className="block text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5"
            >
              {t.diagramTheme}
            </label>
            <select
              id="mobile-theme-select"
              value={themeId}
              onChange={(e) => {
                onThemeChange(e.target.value as DiagramThemeId);
                onCustomBgChange(null);
              }}
              className="w-full h-10 px-3 rounded-[10px] text-xs font-bold bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-2 border-[#111111] dark:border-[#F4F1EA]"
            >
              {THEME_LIST.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
              <option value="custom">{t.customPaletteTab}</option>
            </select>
          </div>

          {/* Show Cover on Startup */}
          <label className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-[10px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] cursor-pointer">
            <span className="text-xs font-bold text-[#111111] dark:text-[#F4F1EA]">
              {t.showCoverOnStartup}
            </span>
            <input
              type="checkbox"
              checked={showCoverOnStartup}
              onChange={(e) => onToggleShowCoverOnStartup(e.target.checked)}
              className="w-4 h-4 accent-[#111111] cursor-pointer"
            />
          </label>

          {/* 12 Languages */}
          <div>
            <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.language} (12)</span>
            </p>
            <div className="grid grid-cols-4 gap-1.5">
              {LANGUAGES.map((langItem) => (
                <button
                  key={langItem.code}
                  type="button"
                  onClick={() => onLanguageChange(langItem.code)}
                  className={`h-10 rounded-[10px] text-xs font-bold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                    language === langItem.code
                      ? 'bg-[#C6F662] text-[#111111]'
                      : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                  }`}
                >
                  {langItem.short}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
