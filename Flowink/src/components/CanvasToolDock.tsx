import React, { useRef, useState } from 'react';
import {
  Copy,
  GitBranch,
  Grid,
  Hand,
  ImagePlus,
  MousePointer2,
  PlusSquare,
  RotateCcw,
  SquareDashed,
  Trash2,
  Type,
  X,
} from 'lucide-react';
import { CanvasTool, NodeShape } from '../types/diagram';
import { TranslationStrings } from '../i18n/translations';
import { ShapeLibrary } from './ShapeLibrary';

interface CanvasToolDockProps {
  activeTool: CanvasTool;
  onSelectTool: (tool: CanvasTool) => void;
  activeShape: NodeShape;
  onSelectShape: (shape: NodeShape) => void;
  onQuickAddShape: (shape: NodeShape) => void;
  onQuickAddGroup: (label: string) => void;
  onAddImageFiles: (files: FileList | File[]) => void;
  snapToGrid: boolean;
  onToggleSnapToGrid: () => void;
  onResetLayout: () => void;
  hasSelection: boolean;
  canDuplicate: boolean;
  onDuplicate: () => void;
  onDelete: () => void;
  t: TranslationStrings;
}

const GROUP_PRESETS = ['Frontend', 'Backend', 'Database', 'Services'];

export const CanvasToolDock: React.FC<CanvasToolDockProps> = ({
  activeTool,
  onSelectTool,
  activeShape,
  onSelectShape,
  onQuickAddShape,
  onQuickAddGroup,
  onAddImageFiles,
  snapToGrid,
  onToggleSnapToGrid,
  onResetLayout,
  hasSelection,
  canDuplicate,
  onDuplicate,
  onDelete,
  t,
}) => {
  const [openPicker, setOpenPicker] = useState<'shape' | 'group' | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      data-canvas-ui="true"
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      className="animate-pop-in absolute top-2 left-[94px] right-2 md:top-3 md:left-3 md:right-auto z-30 flex flex-col items-start gap-2 pointer-events-none"
    >
      {/* Hidden File Input for Adding Free-Floating Images */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddImageFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />

      {/* Floating Neo-Brutalist Tool Dock: Single-row horizontally scrollable strip on mobile, vertical left dock on desktop */}
      <div
        role="toolbar"
        aria-label="Canvas visual tools"
        data-testid="canvas-tool-dock"
        className="pointer-events-auto neo-popover bg-white dark:bg-[#1C1C20] rounded-2xl p-1 md:p-1.5 flex flex-nowrap items-center md:flex-col gap-1 md:gap-1.5 overflow-x-auto md:overflow-visible no-scrollbar max-w-full"
      >
        {/* Select / Marquee */}
        <button
          type="button"
          onClick={() => {
            onSelectTool('select');
            setOpenPicker(null);
          }}
          aria-pressed={activeTool === 'select'}
          aria-label={t.toolSelect}
          title={`${t.toolSelect} (V)`}
          className={`w-10 h-10 rounded-[10px] border-2 flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
            activeTool === 'select'
              ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
              : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-transparent dark:border-[#F4F1EA]/20 hover:border-[#111111] dark:hover:border-[#F4F1EA]'
          }`}
        >
          <MousePointer2 className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Pan / Hand */}
        <button
          type="button"
          onClick={() => {
            onSelectTool('pan');
            setOpenPicker(null);
          }}
          aria-pressed={activeTool === 'pan'}
          aria-label={t.toolPan}
          title={`${t.toolPan} (H)`}
          className={`w-10 h-10 rounded-[10px] border-2 flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
            activeTool === 'pan'
              ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
              : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-transparent dark:border-[#F4F1EA]/20 hover:border-[#111111] dark:hover:border-[#F4F1EA]'
          }`}
        >
          <Hand className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Add Shape (Accordion Shape Library Drawer) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              onSelectTool('add-shape');
              setOpenPicker((p) => (p === 'shape' ? null : 'shape'));
            }}
            aria-pressed={activeTool === 'add-shape'}
            aria-expanded={openPicker === 'shape'}
            aria-label={t.toolAddShape}
            title={t.toolAddShape}
            className={`w-10 h-10 rounded-[10px] border-2 flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
              activeTool === 'add-shape' || openPicker === 'shape'
                ? 'bg-[#FFD17A] text-[#111111] border-[#111111]'
                : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-transparent dark:border-[#F4F1EA]/20 hover:border-[#111111] dark:hover:border-[#F4F1EA]'
            }`}
          >
            <PlusSquare className="w-4 h-4" aria-hidden="true" />
          </button>

          {openPicker === 'shape' && (
            <div
              data-ui-overlay="true"
              onWheel={(e) => e.stopPropagation()}
              className="pointer-events-auto neo-popover animate-pop-in fixed left-1.5 right-1.5 bottom-[72px] top-auto md:absolute md:left-13 md:right-auto md:bottom-auto md:-top-22 md:w-68 max-h-[46dvh] md:max-h-[calc(100dvh-180px)] flex flex-col rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden z-40"
            >
              <div className="bg-[#FFD17A] border-b-2 border-[#111111] shrink-0">
                <div
                  className="md:hidden w-10 h-1 rounded-full bg-[#111111]/35 mx-auto mt-1.5"
                  aria-hidden="true"
                />
                <div className="px-3 py-2 flex items-center justify-between">
                  <span className="font-display text-xs font-extrabold uppercase tracking-wider text-[#111111]">
                    {t.toolAddShape}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenPicker(null)}
                    aria-label="Close shape library"
                    className="w-6 h-6 rounded-[7px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="p-2.5 overflow-y-auto overscroll-contain flex-1">
                <ShapeLibrary
                  selectedShape={activeShape}
                  onSelectShape={(shape) => {
                    onSelectShape(shape);
                    onQuickAddShape(shape);
                    setOpenPicker(null);
                  }}
                  t={t}
                />
              </div>
            </div>
          )}
        </div>

        {/* Connect / Add Line */}
        <button
          type="button"
          onClick={() => {
            onSelectTool('connect');
            setOpenPicker(null);
          }}
          aria-pressed={activeTool === 'connect'}
          aria-label={t.toolConnect}
          title={t.toolConnect}
          className={`w-10 h-10 rounded-[10px] border-2 flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
            activeTool === 'connect'
              ? 'bg-[#B6A1FF] text-[#111111] border-[#111111]'
              : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA]'
          }`}
        >
          <GitBranch className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Add Group / Swimlane */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => {
              onSelectTool('add-group');
              setOpenPicker((p) => (p === 'group' ? null : 'group'));
            }}
            aria-pressed={activeTool === 'add-group'}
            aria-expanded={openPicker === 'group'}
            aria-label={t.toolAddGroup}
            title={t.toolAddGroup}
            className={`w-10 h-10 rounded-[10px] border-2 flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
              activeTool === 'add-group'
                ? 'bg-[#A5E3FF] text-[#111111] border-[#111111]'
                : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA]'
            }`}
          >
            <SquareDashed className="w-4 h-4" aria-hidden="true" />
          </button>

          {openPicker === 'group' && (
            <div
              data-ui-overlay="true"
              onWheel={(e) => e.stopPropagation()}
              className="pointer-events-auto neo-popover animate-pop-in fixed left-1.5 right-1.5 bottom-[72px] top-auto md:absolute md:left-13 md:right-auto md:bottom-auto md:top-0 md:w-48 max-h-[46dvh] rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden z-40 overscroll-contain"
            >
              <div className="md:hidden w-10 h-1 rounded-full bg-[#111111]/35 mx-auto mt-1.5" aria-hidden="true" />
              <div className="p-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]">
                    {t.toolAddGroup}
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpenPicker(null)}
                    aria-label="Close group presets"
                    className="md:hidden w-6 h-6 rounded-[7px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-1 gap-1.5">
                  {GROUP_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        onQuickAddGroup(preset);
                        setOpenPicker(null);
                      }}
                      className="w-full px-2.5 py-2 rounded-[10px] text-left text-xs font-bold bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-2 border-[#111111]/25 dark:border-[#F4F1EA]/30 hover:bg-[#C6F662] hover:text-[#111111] hover:border-[#111111] cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Free-Floating Text Tool (T) */}
        <button
          type="button"
          onClick={() => {
            onSelectTool('add-text');
            setOpenPicker(null);
          }}
          aria-pressed={activeTool === 'add-text'}
          aria-label={t.toolAddText}
          title={`${t.toolAddText} (T)`}
          className={`w-10 h-10 rounded-[10px] border-2 flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
            activeTool === 'add-text'
              ? 'bg-[#FFD17A] text-[#111111] border-[#111111]'
              : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA]'
          }`}
        >
          <Type className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Add Image Tool */}
        <button
          type="button"
          onClick={() => {
            setOpenPicker(null);
            imageInputRef.current?.click();
          }}
          aria-label={t.toolAddImage}
          title={t.toolAddImage}
          className="w-10 h-10 rounded-[10px] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] bg-[#A5E3FF]/40 dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center cursor-pointer transition-colors hover:bg-[#A5E3FF] hover:text-[#111111] shrink-0"
        >
          <ImagePlus className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Mobile-only Snap Grid & Reset Layout inside the single-row strip */}
        <button
          type="button"
          onClick={onToggleSnapToGrid}
          aria-pressed={snapToGrid}
          aria-label={t.snapGrid}
          title={t.snapGrid}
          className={`md:hidden w-10 h-10 rounded-[10px] border-2 flex items-center justify-center cursor-pointer transition-colors shrink-0 ${
            snapToGrid
              ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
              : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-transparent'
          }`}
        >
          <Grid className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onResetLayout}
          aria-label={t.resetLayout}
          title={t.resetLayout}
          className="md:hidden w-10 h-10 rounded-[10px] border-2 border-transparent bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center cursor-pointer shrink-0"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Divider */}
        <div
          className="w-[2px] h-6 md:w-6 md:h-[2px] bg-[#111111]/20 dark:bg-[#F4F1EA]/25 shrink-0"
          aria-hidden="true"
        />

        {/* Duplicate (Ctrl+D) */}
        <button
          type="button"
          onClick={onDuplicate}
          disabled={!canDuplicate}
          aria-label={t.duplicate}
          title={`${t.duplicate} (Ctrl+D)`}
          className="w-10 h-10 rounded-[10px] border-2 border-transparent hover:border-[#111111] dark:hover:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          <Copy className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Delete (Del / Backspace) */}
        <button
          type="button"
          onClick={onDelete}
          disabled={!hasSelection}
          aria-label={t.deleteLabel}
          title={`${t.deleteLabel} (Del)`}
          className="w-10 h-10 rounded-[10px] border-2 border-[#111111] bg-[#FF7A59] text-[#111111] flex items-center justify-center cursor-pointer disabled:opacity-35 disabled:bg-[#EFECE4] dark:disabled:bg-[#26262C] dark:disabled:text-[#F4F1EA]/50 disabled:border-transparent disabled:cursor-not-allowed shrink-0"
        >
          <Trash2 className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
