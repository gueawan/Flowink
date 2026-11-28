import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Search } from 'lucide-react';
import { NodeShape, ShapeCategoryId } from '../types/diagram';
import {
  getExtendedShapeGeometry,
  SHAPE_CATEGORIES,
  ShapeDefinition,
} from '../data/shapes';
import { TranslationStrings } from '../i18n/translations';

interface ShapeLibraryProps {
  selectedShape: NodeShape;
  onSelectShape: (shape: NodeShape) => void;
  t: TranslationStrings;
  compact?: boolean;
}

const MiniShapeIcon: React.FC<{ shape: NodeShape }> = ({ shape }) => {
  const geom = useMemo(
    () =>
      getExtendedShapeGeometry({
        shape,
        x: 24,
        y: 16,
        width: 36,
        height: 24,
      }),
    [shape]
  );

  return (
    <svg
      width="34"
      height="24"
      viewBox="0 0 48 32"
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <path
        d={geom.mainPath}
        fill="currentColor"
        fillOpacity="0.16"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {(geom.filledExtras ?? []).map((fe, idx) => (
        <path
          key={`f-${idx}`}
          d={fe.d}
          fill="currentColor"
          fillOpacity={Math.min(0.45, fe.opacity ?? 0.25)}
        />
      ))}
      {geom.extraPaths.map((p, idx) => (
        <path
          key={`e-${idx}`}
          d={p}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
};

export const ShapeLibrary: React.FC<ShapeLibraryProps> = ({
  selectedShape,
  onSelectShape,
  t,
  compact = false,
}) => {
  const [query, setQuery] = useState('');
  const [openCategories, setOpenCategories] = useState<Record<ShapeCategoryId, boolean>>({
    general: true,
    basic: false,
    flowchart: true,
    arrows: false,
    erd: false,
    uml: false,
    advanced: false,
  });

  const toggleCategory = (id: ShapeCategoryId) => {
    setOpenCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const trimmedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!trimmedQuery) return SHAPE_CATEGORIES;
    return SHAPE_CATEGORIES.map((cat) => {
      const catLabel = String(
        t[cat.labelKey as keyof TranslationStrings] ?? cat.id
      ).toLowerCase();
      const catMatches = catLabel.includes(trimmedQuery);
      const matchingShapes = catMatches
        ? cat.shapes
        : cat.shapes.filter(
            (s) =>
              s.label.toLowerCase().includes(trimmedQuery) ||
              s.id.toLowerCase().includes(trimmedQuery) ||
              s.keywords.some((kw) => kw.includes(trimmedQuery))
          );
      return { ...cat, shapes: matchingShapes };
    }).filter((cat) => cat.shapes.length > 0);
  }, [trimmedQuery, t]);

  return (
    <div className="space-y-2">
      {/* Live Search */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchShapes}
          className="w-full pl-8 pr-2.5 py-1.5 text-xs font-semibold rounded-[9px] border-2 border-[var(--border-ink)] bg-[var(--surface-card)] text-[var(--text-primary)] focus:outline-none"
        />
      </div>

      {/* Collapsible Accordion Categories */}
      {filteredCategories.length === 0 ? (
        <div className="py-5 text-center text-xs font-bold text-[var(--text-muted)]">
          {t.noShapesMatch}
        </div>
      ) : (
        <div className="space-y-1.5">
          {filteredCategories.map((cat) => {
            const isOpen = Boolean(trimmedQuery) || openCategories[cat.id];
            const catTitle = String(
              t[cat.labelKey as keyof TranslationStrings] ?? cat.id
            );

            return (
              <div
                key={cat.id}
                className="rounded-[11px] border-2 border-[var(--border-ink)] bg-[var(--surface-card)] overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => toggleCategory(cat.id)}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 text-left bg-[var(--surface-panel)] hover:bg-[#FFD17A]/35 transition-colors cursor-pointer"
                >
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-primary)]">
                    {catTitle}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-[var(--text-muted)]">
                      {cat.shapes.length}
                    </span>
                    {isOpen ? (
                      <ChevronDown className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5 text-[var(--text-primary)]" />
                    )}
                  </div>
                </button>

                {isOpen && (
                  <div
                    className={`p-1.5 grid gap-1.5 border-t-2 border-[var(--border-ink)] ${
                      compact ? 'grid-cols-2' : 'grid-cols-2'
                    }`}
                  >
                    {cat.shapes.map((shape: ShapeDefinition) => {
                      const active = selectedShape === shape.id;
                      return (
                        <button
                          key={`${cat.id}-${shape.id}`}
                          type="button"
                          onClick={() => onSelectShape(shape.id)}
                          title={shape.label}
                          className={`flex flex-col items-center justify-center gap-1 px-1.5 py-1.5 rounded-[9px] border-2 border-[var(--border-ink)] text-center transition-all cursor-pointer ${
                            active
                              ? 'bg-[#C6F662] text-[#111111] shadow-[2px_2px_0px_var(--shadow-ink)]'
                              : 'bg-[var(--surface-panel)] text-[var(--text-primary)] hover:bg-[#FFD17A]/40'
                          }`}
                        >
                          <MiniShapeIcon shape={shape.id} />
                          <span className="text-[10px] font-extrabold leading-tight truncate max-w-full">
                            {shape.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
