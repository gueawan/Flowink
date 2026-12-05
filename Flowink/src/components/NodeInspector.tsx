import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Copy,
  ImagePlus,
  Maximize2,
  Pencil,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import {
  LayoutNode,
  NodeImageMode,
  NodeShape,
  NodeStyleOverride,
} from '../types/diagram';
import { FILL_SWATCHES, STROKE_SWATCHES } from '../data/templates';
import { getShapeDefinition } from '../data/shapes';
import { TranslationStrings } from '../i18n/translations';
import { ShapeLibrary } from './ShapeLibrary';

interface NodeInspectorProps {
  node: LayoutNode;
  styleOverride: NodeStyleOverride | undefined;
  resolvedFill: string;
  resolvedStroke: string;
  resolvedStrokeWidth: number;
  resolvedTextColor: string;
  onChangeShape: (shape: NodeShape) => void;
  onChangeStyle: (patch: Partial<NodeStyleOverride>) => void;
  onRenameNode: (nextLabel: string) => void;
  onUploadNodeImage: (file: File) => void;
  onRemoveNodeImage: () => void;
  onResetStyle: () => void;
  onResetSize: () => void;
  onDuplicateNode: () => void;
  onDeleteNode: () => void;
  onClose: () => void;
  t: TranslationStrings;
}

const BORDER_WIDTHS = [1, 2, 3, 4];

export const NodeInspector: React.FC<NodeInspectorProps> = ({
  node,
  styleOverride,
  resolvedFill,
  resolvedStroke,
  resolvedStrokeWidth,
  resolvedTextColor,
  onChangeShape,
  onChangeStyle,
  onRenameNode,
  onUploadNodeImage,
  onRemoveNodeImage,
  onResetStyle,
  onResetSize,
  onDuplicateNode,
  onDeleteNode,
  onClose,
  t,
}) => {
  const [shapeLibOpen, setShapeLibOpen] = useState(false);
  const [labelDraft, setLabelDraft] = useState(node.label);
  const fileRef = useRef<HTMLInputElement>(null);
  const labelTextareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setLabelDraft(node.label);
  }, [node.id, node.label]);

  const commitLabelDraft = () => {
    const cleaned = labelDraft.replace(/\r?\n/g, ' ').trim();
    if (cleaned && cleaned !== node.label) {
      onRenameNode(cleaned);
    } else if (!cleaned) {
      setLabelDraft(node.label);
    }
  };

  const activeShape: NodeShape = styleOverride?.shape ?? node.shape;
  const activeShapeDef = getShapeDefinition(activeShape);
  const nodeImage = styleOverride?.image;

  const hasOverrides = Boolean(
    styleOverride &&
      (styleOverride.fill ||
        styleOverride.stroke ||
        styleOverride.strokeWidth !== undefined ||
        styleOverride.textColor ||
        styleOverride.shape ||
        styleOverride.image)
  );

  const imageModeOptions: Array<{ id: NodeImageMode; label: string }> = [
    { id: 'cover', label: t.modeFillCover },
    { id: 'thumbnail', label: t.modeThumbnail },
  ];

  return (
    <aside
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      aria-label={`Style inspector for ${node.label}`}
      className="neo-popover animate-pop-in fixed md:absolute left-1.5 right-1.5 bottom-[72px] md:left-auto md:right-3 md:top-3 md:bottom-auto md:w-76 z-40 rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden max-h-[46dvh] md:max-h-[calc(100dvh-140px)] flex flex-col"
    >
      {/* Sticky Header */}
      <div className="bg-[#B6A1FF] border-b-2 border-[#111111] dark:border-[#F4F1EA] shrink-0">
        <div
          className="md:hidden w-10 h-1 rounded-full bg-[#111111]/35 mx-auto mt-1.5"
          aria-hidden="true"
        />
        <div className="px-3.5 py-2 md:py-2.5 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-display text-xs font-extrabold text-[#111111] truncate">
              {t.nodeStyleTitle}: {node.label}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close node inspector"
            className="w-8 h-8 rounded-[8px] bg-[#FFFDF7] border-2 border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="p-3.5 space-y-3.5 overflow-y-auto overscroll-contain flex-1">
        {/* 1-Tap Edit Text + Editable Node Label */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="node-inspector-label"
              className="block text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.nodeLabelField}
            </label>
            <button
              type="button"
              onClick={() => {
                labelTextareaRef.current?.focus();
                labelTextareaRef.current?.select();
              }}
              className="px-2.5 py-1 rounded-[8px] border-2 border-[#111111] bg-[#C6F662] text-[#111111] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shadow-[2px_2px_0px_#111111] active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>{t.editText}</span>
            </button>
          </div>
          <textarea
            ref={labelTextareaRef}
            id="node-inspector-label"
            rows={2}
            value={labelDraft}
            onChange={(e) => setLabelDraft(e.target.value)}
            onBlur={commitLabelDraft}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                commitLabelDraft();
                labelTextareaRef.current?.blur();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setLabelDraft(node.label);
                labelTextareaRef.current?.blur();
              }
            }}
            className="w-full px-2.5 py-2 rounded-[10px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] text-xs font-semibold resize-none focus:outline-none focus:ring-2 focus:ring-[#C6F662]"
          />
        </div>

        {/* Categorized Collapsible Shape Library Picker */}
        <div>
          <button
            type="button"
            onClick={() => setShapeLibOpen((o) => !o)}
            aria-expanded={shapeLibOpen}
            className="w-full px-3 py-2 rounded-[10px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-between gap-2 cursor-pointer hover:bg-[#FFD17A]/30"
          >
            <div className="text-left min-w-0">
              <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#52525B] dark:text-[#B8B5AD]">
                {t.shapeLabel}
              </span>
              <span className="block text-xs font-extrabold truncate">
                {activeShapeDef.label}
              </span>
            </div>
            {shapeLibOpen ? (
              <ChevronDown className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>

          {shapeLibOpen && (
            <div
              onWheel={(e) => e.stopPropagation()}
              className="mt-2 p-2 rounded-xl border-2 border-[#111111]/20 dark:border-[#F4F1EA]/25 bg-[#FFFDF7] dark:bg-[#141416] max-h-60 overflow-y-auto overscroll-contain"
            >
              <ShapeLibrary
                selectedShape={activeShape}
                onSelectShape={(shape) => onChangeShape(shape)}
                t={t}
                compact
              />
            </div>
          )}
        </div>

        {/* Image Inside Shape */}
        <div className="p-2.5 rounded-xl border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]">
              {t.imageInsideShape}
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadNodeImage(file);
                e.target.value = '';
              }}
            />
            {nodeImage ? (
              <button
                type="button"
                onClick={onRemoveNodeImage}
                className="px-2 py-1 rounded-[7px] border border-[#111111] bg-[#FF7A59] text-[#111111] text-[11px] font-extrabold cursor-pointer"
              >
                {t.removeImage}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="px-2.5 py-1 rounded-[7px] border-2 border-[#111111] bg-[#C6F662] text-[#111111] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.uploadImage}</span>
              </button>
            )}
          </div>

          {nodeImage && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2.5">
                <img
                  src={nodeImage.src}
                  alt=""
                  className="w-10 h-10 rounded-[8px] border-2 border-[#111111] dark:border-[#F4F1EA] object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#52525B] dark:text-[#B8B5AD]">
                    {t.imageDisplayMode}
                  </span>
                  <span className="block text-[11px] font-bold text-[#111111] dark:text-[#F4F1EA]">
                    {nodeImage.mode === 'cover' ? t.modeFillCover : t.modeThumbnail}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {imageModeOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onChangeStyle({
                        image: { ...nodeImage, mode: opt.id },
                      })
                    }
                    aria-pressed={nodeImage.mode === opt.id}
                    className={`h-8 px-2 rounded-[7px] text-[11px] font-extrabold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer whitespace-nowrap ${
                      nodeImage.mode === opt.id
                        ? 'bg-[#C6F662] text-[#111111]'
                        : 'bg-white dark:bg-[#1C1C20] text-[#111111] dark:text-[#F4F1EA]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {nodeImage.mode === 'cover' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label
                      htmlFor="node-img-overlay"
                      className="text-[11px] font-bold text-[#111111] dark:text-[#F4F1EA]"
                    >
                      {t.readabilityOverlay}
                    </label>
                    <span className="text-[11px] font-mono font-bold tabular-nums text-[#111111] dark:text-[#F4F1EA]">
                      {Math.round((nodeImage.overlayOpacity ?? 0.35) * 100)}%
                    </span>
                  </div>
                  <input
                    id="node-img-overlay"
                    type="range"
                    min={0}
                    max={75}
                    step={5}
                    value={Math.round((nodeImage.overlayOpacity ?? 0.35) * 100)}
                    onChange={(e) =>
                      onChangeStyle({
                        image: {
                          ...nodeImage,
                          overlayOpacity: Number(e.target.value) / 100,
                        },
                      })
                    }
                    className="w-full accent-[#111111] dark:accent-[#C6F662] cursor-pointer"
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full h-8 rounded-[8px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-white dark:bg-[#1C1C20] text-[#111111] dark:text-[#F4F1EA] text-[11px] font-bold cursor-pointer hover:bg-[#FFD17A]/35"
              >
                {t.replaceImage}
              </button>
            </div>
          )}
        </div>

        {/* Fill Color */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="node-fill-picker"
              className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.fillColor}
            </label>
            <input
              id="node-fill-picker"
              type="color"
              value={resolvedFill}
              onChange={(e) => onChangeStyle({ fill: e.target.value })}
              className="w-7 h-7 rounded border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer bg-transparent"
            />
          </div>
          <div className="grid grid-cols-5 gap-1.5">
            {FILL_SWATCHES.map((sw) => {
              const active = resolvedFill.toLowerCase() === sw.hex.toLowerCase();
              return (
                <button
                  key={sw.hex}
                  type="button"
                  onClick={() => onChangeStyle({ fill: sw.hex })}
                  aria-label={`Fill color ${sw.name}`}
                  title={sw.name}
                  style={{ backgroundColor: sw.hex }}
                  className={`h-8 rounded-[8px] border-2 cursor-pointer ${
                    active
                      ? 'border-[#111111] ring-2 ring-[#C6F662] ring-offset-1'
                      : 'border-[#111111] dark:border-[#F4F1EA]/60'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Border Color & Width */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="node-stroke-picker"
              className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.borderColor}
            </label>
            <input
              id="node-stroke-picker"
              type="color"
              value={resolvedStroke}
              onChange={(e) => onChangeStyle({ stroke: e.target.value })}
              className="w-7 h-7 rounded border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer bg-transparent"
            />
          </div>
          <div className="grid grid-cols-8 gap-1.5 mb-2.5">
            {STROKE_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => onChangeStyle({ stroke: sw.hex })}
                aria-label={`Border color ${sw.name}`}
                title={sw.name}
                style={{ backgroundColor: sw.hex }}
                className={`h-7 rounded-[6px] border-2 cursor-pointer ${
                  resolvedStroke.toLowerCase() === sw.hex.toLowerCase()
                    ? 'border-[#C6F662] ring-2 ring-[#111111]'
                    : 'border-[#111111] dark:border-[#F4F1EA]/50'
                }`}
              />
            ))}
          </div>

          <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
            {t.borderWidth}
          </p>
          <div className="grid grid-cols-4 gap-1.5">
            {BORDER_WIDTHS.map((w) => (
              <button
                key={w}
                type="button"
                onClick={() => onChangeStyle({ strokeWidth: w })}
                aria-pressed={Math.round(resolvedStrokeWidth) === w}
                className={`h-9 rounded-[8px] text-xs font-bold tabular-nums border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                  Math.round(resolvedStrokeWidth) === w
                    ? 'bg-[#C6F662] text-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                }`}
              >
                {w}px
              </button>
            ))}
          </div>
        </div>

        {/* Text Color */}
        <div className="flex items-center justify-between">
          <label
            htmlFor="node-text-picker"
            className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
          >
            {t.textColor}
          </label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeStyle({ textColor: '#111111' })}
              aria-label="Dark ink text"
              className="w-7 h-7 rounded-[6px] bg-[#111111] border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer"
            />
            <button
              type="button"
              onClick={() => onChangeStyle({ textColor: '#FFFFFF' })}
              aria-label="White text"
              className="w-7 h-7 rounded-[6px] bg-white border-2 border-[#111111] cursor-pointer"
            />
            <input
              id="node-text-picker"
              type="color"
              value={resolvedTextColor}
              onChange={(e) => onChangeStyle({ textColor: e.target.value })}
              className="w-7 h-7 rounded border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer bg-transparent"
            />
          </div>
        </div>

        {(node.hasCustomSize || hasOverrides) && (
          <div className="space-y-1.5 pt-1">
            {node.hasCustomSize && (
              <button
                type="button"
                onClick={onResetSize}
                className="neo-btn-flat w-full h-9 rounded-[10px] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.resetNodeSize}</span>
              </button>
            )}

            {hasOverrides && (
              <button
                type="button"
                onClick={onResetStyle}
                className="neo-btn-flat w-full h-9 rounded-[10px] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.resetNodeStyle}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="px-3.5 py-2.5 border-t-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] grid grid-cols-2 gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onDuplicateNode}
          className="neo-btn-flat h-9 rounded-[10px] bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
        >
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.duplicate}</span>
        </button>
        <button
          type="button"
          onClick={onDeleteNode}
          className="neo-btn-flat h-9 rounded-[10px] bg-[#FF7A59] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.deleteLabel}</span>
        </button>
      </div>
    </aside>
  );
};
