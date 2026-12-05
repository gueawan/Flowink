import React, { useEffect, useState } from 'react';
import { ArrowLeftRight, RotateCcw, Spline, Trash2, X } from 'lucide-react';
import {
  ArrowMode,
  DiagramMode,
  EdgeLineShape,
  EdgePattern,
  EdgeStyleOverride,
  FreeLine,
  LayoutEdge,
} from '../types/diagram';
import { STROKE_SWATCHES } from '../data/templates';
import { TranslationStrings } from '../i18n/translations';

interface EdgeInspectorProps {
  edge?: LayoutEdge;
  freeLine?: FreeLine;
  mode: DiagramMode;
  styleOverride?: EdgeStyleOverride;
  resolvedStroke: string;
  resolvedPattern: EdgePattern;
  resolvedArrowMode: ArrowMode;
  resolvedLineShape: EdgeLineShape;
  waypointCount: number;
  onChangeLabel: (label: string) => void;
  onChangeLineShape: (shape: EdgeLineShape) => void;
  onClearWaypoints: () => void;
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
  freeLine,
  mode,
  styleOverride,
  resolvedStroke,
  resolvedPattern,
  resolvedArrowMode,
  resolvedLineShape,
  waypointCount,
  onChangeLabel,
  onChangeLineShape,
  onClearWaypoints,
  onChangePattern,
  onChangeArrowMode,
  onChangeStroke,
  onReverseEdge,
  onDeleteEdge,
  onResetStyle,
  onClose,
  t,
}) => {
  const itemId = freeLine ? freeLine.id : edge?.id ?? '';
  const itemLabel = freeLine ? freeLine.label ?? '' : edge?.label ?? '';
  const [labelDraft, setLabelDraft] = useState(itemLabel);

  useEffect(() => {
    setLabelDraft(itemLabel);
  }, [itemId, itemLabel]);

  const hasOverrides = Boolean(
    freeLine
      ? freeLine.stroke ||
          freeLine.pattern !== 'solid' ||
          freeLine.arrowMode !== 'end' ||
          (freeLine.waypoints && freeLine.waypoints.length > 0)
      : styleOverride &&
          (styleOverride.stroke ||
            styleOverride.pattern ||
            styleOverride.arrowMode ||
            styleOverride.routing ||
            (styleOverride.waypoints && styleOverride.waypoints.length > 0))
  );

  const lineShapes: Array<{ value: EdgeLineShape; label: string }> = [
    { value: 'orthogonal', label: t.lineShapeOrthogonal },
    { value: 'curved', label: t.lineShapeCurved },
    { value: 'straight', label: t.lineShapeStraight },
    { value: 'free', label: t.lineShapeFree },
  ];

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

  const showFlowControls = mode === 'flowchart' || Boolean(freeLine);

  return (
    <aside
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      aria-label="Connector style inspector"
      className="neo-popover animate-pop-in fixed md:absolute left-1.5 right-1.5 bottom-[72px] md:left-auto md:right-3 md:top-3 md:bottom-auto md:w-72 z-40 rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden max-h-[46dvh] md:max-h-[calc(100dvh-140px)] flex flex-col"
    >
      {/* Header with mobile handle bar */}
      <div className="bg-[#B6A1FF] border-b-2 border-[#111111] dark:border-[#F4F1EA] shrink-0">
        <div
          className="md:hidden w-10 h-1 rounded-full bg-[#111111]/35 mx-auto mt-1.5"
          aria-hidden="true"
        />
        <div className="px-3.5 py-2 md:py-2.5 flex items-center justify-between gap-2">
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
      </div>

      <div className="p-3.5 space-y-3.5 overflow-y-auto overscroll-contain flex-1">
        {showFlowControls && (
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

        {/* Per-Line Shape Selector (Orthogonal / Curved / Straight / Free Bend) */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] flex items-center gap-1.5">
              <Spline className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.lineShapeLabel}</span>
            </p>
            {waypointCount > 0 && (
              <button
                type="button"
                onClick={onClearWaypoints}
                className="px-2 py-0.5 rounded-[7px] border border-[#111111] bg-[#FFD17A] text-[#111111] text-[10px] font-extrabold cursor-pointer"
              >
                {t.resetBends} ({waypointCount})
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {lineShapes.map((ls) => (
              <button
                key={ls.value}
                type="button"
                onClick={() => onChangeLineShape(ls.value)}
                aria-pressed={resolvedLineShape === ls.value}
                className={`h-9 rounded-[8px] text-xs font-bold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer px-1.5 truncate ${
                  resolvedLineShape === ls.value
                    ? 'bg-[#C6F662] text-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                }`}
              >
                {ls.label}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-[11px] font-semibold text-[#52525B] dark:text-[#B8B5AD] leading-snug">
            {t.bendHint}
          </p>
        </div>

        {/* 1-Click Reverse Direction Button */}
        {showFlowControls && (
          <button
            type="button"
            onClick={onReverseEdge}
            className="neo-btn-flat w-full h-9 rounded-[10px] bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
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

      {showFlowControls && (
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
