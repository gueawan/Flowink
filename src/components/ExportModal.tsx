import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileJson,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import {
  CanvasImage,
  DiagramMode,
  DiagramTheme,
  EdgeStyleOverride,
  ExportFormat,
  FloatingText,
  FlowInkProject,
  GroupBox,
  LayoutResult,
  NodeStyleOverride,
} from '../types/diagram';
import { importFlowInkJson } from '../engine/jsonImport';
import { buildStandaloneSvg } from '../utils/svgBuilder';
import {
  copyPngToClipboard,
  copySvgToClipboard,
  exportJpg,
  exportPdf,
  exportPng,
  exportProjectJson,
  exportSvg,
  exportWebp,
  parseImportedProjectJson,
  sanitizeProjectFilename,
} from '../utils/exporter';
import { TranslationStrings } from '../i18n/translations';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  layout: LayoutResult;
  theme: DiagramTheme;
  mode: DiagramMode;
  customBg: string | null;
  transparentCanvas: boolean;
  nodeStyles: Record<string, NodeStyleOverride>;
  edgeStyles: Record<string, EdgeStyleOverride>;
  groups: GroupBox[];
  texts: FloatingText[];
  images: CanvasImage[];
  project: FlowInkProject;
  onImportProject: (project: FlowInkProject) => void;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
  t: TranslationStrings;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  layout,
  theme,
  mode,
  customBg,
  transparentCanvas,
  nodeStyles,
  edgeStyles,
  groups,
  texts,
  images,
  project,
  onImportProject,
  onNotify,
  t,
}) => {
  const [format, setFormat] = useState<ExportFormat>('png');
  const [scale, setScale] = useState<1 | 2 | 3>(2);
  const [transparent, setTransparent] = useState(transparentCanvas);
  const [jpgQuality, setJpgQuality] = useState(92);
  const [isExporting, setIsExporting] = useState(false);
  const [copiedKey, setCopiedKey] = useState<'png' | 'svg' | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTransparent(transparentCanvas);
  }, [transparentCanvas, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const freeLines = project.freeLines ?? [];

  const svgOptions = useMemo(
    () => ({
      layout,
      theme,
      mode,
      direction: project.direction,
      nodeStyles,
      edgeStyles,
      groups,
      texts,
      images,
      freeLines,
      backgroundColor: customBg ?? theme.canvasBg,
    }),
    [
      layout,
      theme,
      mode,
      project.direction,
      nodeStyles,
      edgeStyles,
      groups,
      texts,
      images,
      freeLines,
      customBg,
    ]
  );

  const previewDataUrl = useMemo(() => {
    if (
      !isOpen ||
      (layout.nodes.length === 0 &&
        groups.length === 0 &&
        texts.length === 0 &&
        images.length === 0 &&
        freeLines.length === 0)
    )
      return null;
    const useTransparent =
      transparent && (format === 'png' || format === 'webp' || format === 'svg');
    const { svg } = buildStandaloneSvg({
      ...svgOptions,
      backgroundColor: useTransparent ? null : svgOptions.backgroundColor,
    });
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }, [
    isOpen,
    layout.nodes.length,
    groups.length,
    texts.length,
    images.length,
    freeLines.length,
    svgOptions,
    transparent,
    format,
  ]);

  if (!isOpen) return null;

  const isEmpty =
    layout.nodes.length === 0 &&
    groups.length === 0 &&
    texts.length === 0 &&
    images.length === 0 &&
    freeLines.length === 0;

  const formatTabs: Array<{ id: ExportFormat; label: string }> = [
    { id: 'png', label: 'PNG' },
    { id: 'jpg', label: 'JPG' },
    { id: 'webp', label: 'WebP' },
    { id: 'svg', label: 'SVG' },
    { id: 'pdf', label: 'PDF' },
    { id: 'json', label: t.projectTab },
  ];

  const handleDownload = async () => {
    if (format === 'json') {
      exportProjectJson(project);
      onNotify(t.toastExportedJson, 'success');
      return;
    }
    if (isEmpty) {
      onNotify(t.toastAddNodeFirst, 'error');
      return;
    }

    const baseName = sanitizeProjectFilename(project.name);
    setIsExporting(true);
    try {
      if (format === 'png') {
        await exportPng(svgOptions, scale, transparent, `${baseName}.png`);
        onNotify(`PNG (${scale}x)`, 'success');
      } else if (format === 'jpg') {
        await exportJpg(svgOptions, scale, jpgQuality, `${baseName}.jpg`);
        onNotify(`JPG (${jpgQuality}%)`, 'success');
      } else if (format === 'webp') {
        await exportWebp(svgOptions, scale, transparent, `${baseName}.webp`);
        onNotify(`WebP (${scale}x)`, 'success');
      } else if (format === 'svg') {
        exportSvg(svgOptions, transparent, `${baseName}.svg`);
        onNotify('SVG', 'success');
      } else if (format === 'pdf') {
        await exportPdf(svgOptions, `${baseName}.pdf`);
        onNotify('PDF', 'success');
      }
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Export failed.',
        'error'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyPng = async () => {
    if (isEmpty) {
      onNotify(t.toastAddNodeFirst, 'error');
      return;
    }
    setIsExporting(true);
    try {
      await copyPngToClipboard(svgOptions, scale, transparent);
      setCopiedKey('png');
      onNotify(t.toastCopiedPng, 'success');
      setTimeout(() => setCopiedKey(null), 1800);
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Could not copy PNG.',
        'error'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopySvg = async () => {
    if (isEmpty) {
      onNotify(t.toastAddNodeFirst, 'error');
      return;
    }
    try {
      await copySvgToClipboard(svgOptions, transparent);
      setCopiedKey('svg');
      onNotify(t.toastCopiedSvg, 'success');
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      onNotify('Could not copy SVG code.', 'error');
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '');
      try {
        const imported = parseImportedProjectJson(content);
        onImportProject(imported);
        onNotify(t.toastLoadedJson, 'success');
        onClose();
      } catch {
        const aiResult = importFlowInkJson(content, project);
        if (aiResult.ok) {
          onImportProject(aiResult.project);
          onNotify(t.toastJsonImported, 'success');
          onClose();
        } else {
          onNotify(`${t.toastJsonInvalid} ${aiResult.error}`, 'error');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const actionLabel =
    format === 'json' ? t.exportProjectJson : `${t.export} ${format.toUpperCase()}`;

  return (
    <div
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="fixed inset-0 z-[60] bg-black/15 dark:bg-black/40 backdrop-blur-[3px] animate-backdrop-fade flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="neo-panel animate-pop-in w-full max-w-xl rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden max-h-[92dvh] flex flex-col">
        <div className="px-5 py-3.5 bg-[#FFD17A] border-b-2 border-[#111111] dark:border-[#F4F1EA] flex items-center justify-between gap-3 shrink-0">
          <h2
            id="export-modal-title"
            className="font-display text-base font-extrabold text-[#111111]"
          >
            {t.exportAndBackup}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export dialog"
            className="w-9 h-9 rounded-[10px] bg-[#FFFDF7] border-2 border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto overscroll-contain">
          <div
            role="tablist"
            aria-label="Export format"
            className="grid grid-cols-3 sm:grid-cols-6 gap-1.5"
          >
            {formatTabs.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={format === item.id}
                onClick={() => setFormat(item.id)}
                className={`h-10 rounded-[10px] text-xs font-extrabold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer transition-colors ${
                  format === item.id
                    ? 'bg-[#C6F662] text-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {format !== 'json' && (
            <div
              className={`h-44 rounded-xl border-2 border-[#111111] dark:border-[#F4F1EA] flex items-center justify-center p-3 overflow-hidden ${
                transparent && (format === 'png' || format === 'webp' || format === 'svg')
                  ? 'bg-[repeating-conic-gradient(#e5e5e5_0%_25%,#ffffff_0%_50%)] bg-[length:16px_16px]'
                  : 'bg-[#FFFDF7] dark:bg-[#141416]'
              }`}
            >
              {previewDataUrl ? (
                <img
                  src={previewDataUrl}
                  alt="Diagram export preview"
                  className="max-w-full max-h-full object-contain"
                />
              ) : (
                <p className="text-xs font-semibold text-[#111111]/60 dark:text-[#F4F1EA]/60">
                  {t.nothingToPreview}
                </p>
              )}
            </div>
          )}

          {(format === 'png' || format === 'jpg' || format === 'webp') && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]">
                  {t.resolutionScale}
                </span>
                <div className="flex items-center gap-1.5">
                  {([1, 2, 3] as const).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setScale(s)}
                      aria-pressed={scale === s}
                      className={`h-9 w-12 rounded-[8px] text-xs font-extrabold tabular-nums border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                        scale === s
                          ? 'bg-[#C6F662] text-[#111111]'
                          : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                      }`}
                    >
                      {s}x
                    </button>
                  ))}
                </div>
              </div>

              {format === 'jpg' ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]">
                    <label htmlFor="jpg-quality-slider">{t.jpgQuality}</label>
                    <span className="tabular-nums">{jpgQuality}%</span>
                  </div>
                  <input
                    id="jpg-quality-slider"
                    type="range"
                    min={80}
                    max={100}
                    step={1}
                    value={jpgQuality}
                    onChange={(e) => setJpgQuality(Number(e.target.value))}
                    className="w-full accent-[#111111] dark:accent-[#C6F662] cursor-pointer"
                  />
                </div>
              ) : (
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]">
                    {t.transparentBg}
                  </span>
                  <input
                    type="checkbox"
                    checked={transparent}
                    onChange={(e) => setTransparent(e.target.checked)}
                    className="w-4 h-4 accent-[#111111] cursor-pointer"
                  />
                </label>
              )}
            </div>
          )}

          {format === 'svg' && (
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]">
                {t.transparentBg}
              </span>
              <input
                type="checkbox"
                checked={transparent}
                onChange={(e) => setTransparent(e.target.checked)}
                className="w-4 h-4 accent-[#111111] cursor-pointer"
              />
            </label>
          )}

          {format === 'pdf' && (
            <p className="text-xs font-semibold text-[#111111]/80 dark:text-[#F4F1EA]/80">
              {t.pdfHint}
            </p>
          )}

          {format === 'json' && (
            <div className="space-y-3 rounded-xl border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] p-4">
              <p className="text-xs font-semibold text-[#111111] dark:text-[#F4F1EA]">
                {t.jsonHint}
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="neo-btn h-11 px-4 rounded-[10px] bg-[#111111] dark:bg-[#C6F662] text-white dark:text-[#111111] text-xs font-extrabold flex items-center gap-2"
                >
                  <FileJson className="w-4 h-4" aria-hidden="true" />
                  <span>{t.exportProjectJson}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="neo-btn h-11 px-4 rounded-[10px] bg-[#B6A1FF] text-[#111111] text-xs font-extrabold flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" aria-hidden="true" />
                  <span>{t.importProjectJson}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileImport}
                  className="hidden"
                />
              </div>
            </div>
          )}

          {format !== 'json' && (
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={handleDownload}
                disabled={isExporting || isEmpty}
                className="neo-btn w-full h-11 rounded-[12px] bg-[#111111] dark:bg-[#C6F662] text-white dark:text-[#111111] text-sm font-extrabold flex items-center justify-center gap-2"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>
                      {t.renderingPrefix} {format.toUpperCase()}...
                    </span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>{actionLabel}</span>
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyPng}
                  disabled={isExporting || isEmpty}
                  className="neo-btn h-11 px-3 rounded-[10px] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {copiedKey === 'png' ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{t.copyPng}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopySvg}
                  disabled={isExporting || isEmpty}
                  className="neo-btn h-11 px-3 rounded-[10px] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] text-xs font-bold flex items-center justify-center gap-1.5"
                >
                  {copiedKey === 'svg' ? (
                    <Check className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{t.copySvgCode}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
