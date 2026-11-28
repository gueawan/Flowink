import React, { useMemo, useRef } from 'react';
import { Map as MapIcon, ChevronDown } from 'lucide-react';
import {
  CanvasImage,
  DiagramMode,
  DiagramTheme,
  FloatingText,
  GroupBox,
  LayoutResult,
  NodeStyleOverride,
} from '../types/diagram';
import { measureFloatingText } from '../engine/layout';
import { GROUP_TINT_PALETTE, resolveNodeStyle } from '../utils/svgBuilder';
import { TranslationStrings } from '../i18n/translations';

interface MiniMapProps {
  layout: LayoutResult;
  groups: GroupBox[];
  texts: FloatingText[];
  images: CanvasImage[];
  theme: DiagramTheme;
  mode: DiagramMode;
  nodeStyles: Record<string, NodeStyleOverride>;
  viewport: { x: number; y: number; zoom: number };
  containerSize: { width: number; height: number };
  onPanToWorld: (worldX: number, worldY: number) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  t: TranslationStrings;
}

const MAP_W = 168;
const MAP_H = 108;

export const MiniMap: React.FC<MiniMapProps> = ({
  layout,
  groups,
  texts,
  images,
  theme,
  mode,
  nodeStyles,
  viewport,
  containerSize,
  onPanToWorld,
  collapsed,
  onToggleCollapsed,
  t,
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const draggingRef = useRef(false);

  const worldFrame = useMemo(() => {
    const pad = 80;
    const minX = layout.bounds.minX - pad;
    const minY = layout.bounds.minY - pad;
    const maxX = layout.bounds.maxX + pad;
    const maxY = layout.bounds.maxY + pad;

    // Also include current viewport rectangle in world space so indicator stays visible
    const vpLeft = -viewport.x / viewport.zoom;
    const vpTop = -viewport.y / viewport.zoom;
    const vpW = containerSize.width / viewport.zoom;
    const vpH = containerSize.height / viewport.zoom;

    const fullMinX = Math.min(minX, vpLeft - 20);
    const fullMinY = Math.min(minY, vpTop - 20);
    const fullMaxX = Math.max(maxX, vpLeft + vpW + 20);
    const fullMaxY = Math.max(maxY, vpTop + vpH + 20);

    const w = Math.max(240, fullMaxX - fullMinX);
    const h = Math.max(160, fullMaxY - fullMinY);
    return {
      minX: fullMinX,
      minY: fullMinY,
      width: w,
      height: h,
      vpLeft,
      vpTop,
      vpW,
      vpH,
    };
  }, [layout.bounds, viewport, containerSize]);

  const panFromClientEvent = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    const targetWorldX = worldFrame.minX + rx * worldFrame.width;
    const targetWorldY = worldFrame.minY + ry * worldFrame.height;
    onPanToWorld(targetWorldX, targetWorldY);
  };

  if (
    layout.nodes.length === 0 &&
    groups.length === 0 &&
    texts.length === 0 &&
    images.length === 0
  ) {
    return null;
  }

  return (
    <div
      data-canvas-ui="true"
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      className="absolute right-2.5 sm:right-3 bottom-16 md:bottom-15 z-20 flex flex-col items-end"
    >
      {collapsed ? (
        <button
          type="button"
          onClick={onToggleCollapsed}
          aria-label={t.showMiniMap}
          title={t.showMiniMap}
          className="neo-btn h-11 md:h-9 px-3 rounded-[10px] bg-white dark:bg-[#1C1C20] text-[#111111] dark:text-[#F4F1EA] text-xs font-extrabold flex items-center gap-1.5"
        >
          <MapIcon className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t.miniMap}</span>
        </button>
      ) : (
        <div className="neo-popover animate-pop-in rounded-xl bg-white dark:bg-[#1C1C20] overflow-hidden">
          <div className="px-2.5 py-1 bg-[#FFFDF7] dark:bg-[#141416] border-b-2 border-[#111111] dark:border-[#F4F1EA] flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-[#111111] dark:text-[#F4F1EA]">
              {t.miniMap}
            </span>
            <button
              type="button"
              onClick={onToggleCollapsed}
              aria-label={t.hideMiniMap}
              title={t.hideMiniMap}
              className="w-6 h-6 rounded flex items-center justify-center text-[#111111] dark:text-[#F4F1EA] hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer"
            >
              <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <svg
            ref={svgRef}
            width={MAP_W}
            height={MAP_H}
            viewBox={`${worldFrame.minX} ${worldFrame.minY} ${worldFrame.width} ${worldFrame.height}`}
            preserveAspectRatio="xMidYMid meet"
            role="application"
            aria-label={t.miniMap}
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              draggingRef.current = true;
              panFromClientEvent(e);
            }}
            onPointerMove={(e) => {
              if (!draggingRef.current) return;
              e.stopPropagation();
              panFromClientEvent(e);
            }}
            onPointerUp={(e) => {
              draggingRef.current = false;
              e.stopPropagation();
            }}
            style={{ backgroundColor: theme.canvasBg }}
            className="block cursor-crosshair"
          >
            {/* Group Boxes */}
            {groups.map((g) => {
              const pal = GROUP_TINT_PALETTE[g.tint] ?? GROUP_TINT_PALETTE.lime;
              return (
                <rect
                  key={g.id}
                  x={g.x}
                  y={g.y}
                  width={g.width}
                  height={g.height}
                  rx={8}
                  fill={pal.bg}
                  stroke="#111111"
                  strokeWidth={Math.max(4, worldFrame.width * 0.004)}
                  strokeDasharray="10 8"
                />
              );
            })}

            {/* Nodes */}
            {layout.nodes.map((node) => {
              const st = resolveNodeStyle(node, theme, mode, nodeStyles[node.id]);
              return (
                <rect
                  key={node.id}
                  x={node.x - node.width / 2}
                  y={node.y - node.height / 2}
                  width={node.width}
                  height={node.height}
                  rx={node.shape === 'terminator' || node.shape === 'connector' ? 20 : 6}
                  fill={st.fill}
                  stroke={st.stroke}
                  strokeWidth={Math.max(4, worldFrame.width * 0.004)}
                />
              );
            })}

            {/* Free-Floating Text Boxes */}
            {texts.map((txt) => {
              const m = measureFloatingText(txt);
              return (
                <rect
                  key={txt.id}
                  x={txt.x}
                  y={txt.y}
                  width={m.width}
                  height={m.height}
                  rx={4}
                  fill={txt.boxStyle === 'none' ? '#FFD17A' : txt.boxFill}
                  fillOpacity={txt.boxStyle === 'none' ? 0.55 : 0.9}
                  stroke="#111111"
                  strokeWidth={Math.max(3, worldFrame.width * 0.003)}
                />
              );
            })}

            {/* Free-Floating Images */}
            {images.map((img) => (
              <rect
                key={img.id}
                x={img.x}
                y={img.y}
                width={img.width}
                height={img.height}
                rx={4}
                fill="#A5E3FF"
                fillOpacity={0.75}
                stroke="#111111"
                strokeWidth={Math.max(3, worldFrame.width * 0.003)}
              />
            ))}

            {/* Current Viewport Frame */}
            {containerSize.width > 0 && (
              <rect
                x={worldFrame.vpLeft}
                y={worldFrame.vpTop}
                width={worldFrame.vpW}
                height={worldFrame.vpH}
                fill="rgba(198, 246, 98, 0.16)"
                stroke="#111111"
                strokeWidth={Math.max(6, worldFrame.width * 0.008)}
              />
            )}
          </svg>
        </div>
      )}
    </div>
  );
};
