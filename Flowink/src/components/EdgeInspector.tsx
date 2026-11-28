import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, RotateCcw, Trash2, X } from 'lucide-react';
import {
  ArrowMode,
  DiagramMode,
  EdgePattern,
  EdgeStyleOverride,
  LayoutEdge,
} from '../types/diagram';
import { STROKE_SWATCHES } from '../data/templates';
import { TranslationStrings } from '../i18n/translations';

interface EdgeInspectorProps {
  edge: LayoutEdge;
  mode: DiagramMode;
  styleOverride: EdgeStyleOverride | undefined;
  resolvedStroke: string;
  resolvedPattern: EdgePattern;
  resolvedArrowMode: ArrowMode;
  onChangeLabel: (label: string) => void;
  onChangePattern: (pattern: EdgePattern) => void;
  onChangeArrowMode: (arrowMode: ArrowMode) => void;
  onChangeStroke: (stroke: string) => void;
  onReverseEdge: () => void;
  onDeleteEdge: () => void;
  onResetStyle: () => void;
  onClose: () => void;
  t: TranslationStrings;
}

export const EdgeInspector: React.FC<EdgeInspectorProps> = ({
  edge,
  mode,
  styleOverride,
  resolvedStroke,
  resolvedPattern,
  resolvedArrowMode,
  onChangeLabel,
  onChangePattern,
  onChangeArrowMode,
  onChangeStroke,
  onReverseEdge,
  onDeleteEdge,
  onResetStyle,
  onClose,
  t,
}) => {
  const [labelDraft, setLabelDraft] = useState(edge.label ?? '');

  useEffect(() => {
    setLabelDraft(edge.label ?? '');
  }, [edge.id, edge.label]);

  const hasOverrides = Boolean(
    styleOverride &&
      (styleOverride.stroke || styleOverride.pattern || styleOverride.arrowMode)
  );

  const patterns: Array<{ value: EdgePattern; label: string }> = [
    { value: 'solid', label: t.patternSolid },
    { value: 'dashed', label: t.patternDashed },
    { value: 'dotted', label: t.patternDotted },
    { value: 'thick', label: t.patternThick },
  ];

  const arrowModes: Array<{ value: ArrowMode; label: string }> = [
    { value: 'end', label: t.arrowEnd },
    { value: 'both', label: t.arrowBoth },
    { value: 'none', label: t.arrowNone },
  ];

  return (
    <aside
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      aria-label="Connector style inspector"
      className="neo-popover animate-pop-in fixed md:absolute left-2 right-2 bottom-[84px] md:left-auto md:right-3 md:top-3 md:bottom-auto md:w-72 z-40 rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden max-h-[60dvh] md:max-h-[calc(100dvh-140px)] flex flex-col"
    >
      <div className="px-3.5 py-2.5 bg-[#B6A1FF] border-b-2 border-[#111111] dark:border-[#F4F1EA] flex items-center justify-between gap-2 shrink-0">
        <h3 className="font-display text-xs font-extrabold text-[#111111] truncate">
          {t.connectorStyleTitle}
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close connector inspector"
          className="w-8 h-8 rounded-[8px] bg-[#FFFDF7] border-2 border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-3.5 space-y-3.5 overflow-y-auto overscroll-contain flex-1">
        {mode === 'flowchart' && (
          <div>
            <label
              htmlFor="edge-label-input"
              className="block text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5"
            >
              {t.edgeLabel}
            </label>
            <div className="flex items-center gap-1.5">
              <input
                id="edge-label-input"
                type="text"
                value={labelDraft}
                onChange={(e) => setLabelDraft(e.target.value)}
                onBlur={() => onChangeLabel(labelDraft)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    onChangeLabel(labelDraft);
                  }
                }}
                placeholder={t.optionalLabel}
                className="neo-input flex-1 h-9 px-2.5 rounded-[10px] bg-[#FFFDF7] dark:bg-[#141416] text-xs font-semibold text-[#111111] dark:text-[#F4F1EA]"
              />
              <button
                type="button"
                onClick={() => onChangeLabel(labelDraft)}
                className="neo-btn-flat h-9 px-3 rounded-[10px] bg-[#C6F662] text-[#111111] text-xs font-extrabold"
              >
                {t.apply}
              </button>
            </div>
          </div>
        )}

        {/* 1-Click Reverse Direction Button */}
        {mode === 'flowchart' && (
          <button
            type="button"
            onClick={onReverseEdge}
            className="neo-btn-flat w-full h-10 rounded-[10px] bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
            <span>{t.reverseDirection}</span>
          </button>
        )}

        <div>
          <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
            {t.linePattern}
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {patterns.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => onChangePattern(p.value)}
                aria-pressed={resolvedPattern === p.value}
                className={`h-9 rounded-[8px] text-xs font-bold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                  resolvedPattern === p.value
                    ? 'bg-[#C6F662] text-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
            {t.arrowheadMode}
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {arrowModes.map((am) => (
              <button
                key={am.value}
                type="button"
                onClick={() => onChangeArrowMode(am.value)}
                aria-pressed={resolvedArrowMode === am.value}
                className={`h-9 rounded-[8px] text-xs font-bold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer ${
                  resolvedArrowMode === am.value
                    ? 'bg-[#C6F662] text-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                }`}
              >
                {am.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="edge-stroke-picker"
              className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.strokeColor}
            </label>
            <input
              id="edge-stroke-picker"
              type="color"
              value={resolvedStroke}
              onChange={(e) => onChangeStroke(e.target.value)}
              className="w-7 h-7 rounded border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer bg-transparent"
            />
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {STROKE_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => onChangeStroke(sw.hex)}
                aria-label={`Stroke color ${sw.name}`}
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
        </div>

        {hasOverrides && (
          <button
            type="button"
            onClick={onResetStyle}
            className="neo-btn-flat w-full h-9 rounded-[10px] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.resetConnectorStyle}</span>
          </button>
        )}
      </div>

      {mode === 'flowchart' && (
        <div className="px-3.5 py-2.5 border-t-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] shrink-0">
          <button
            type="button"
            onClick={onDeleteEdge}
            className="neo-btn-flat w-full h-9 rounded-[10px] bg-[#FF7A59] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.deleteConnector}</span>
          </button>
        </div>
      )}
    </aside>
  );
};
