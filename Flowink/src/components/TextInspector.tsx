import React, { useRef } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Copy,
  Italic,
  Pencil,
  RotateCcw,
  Trash2,
  Underline,
  X,
} from 'lucide-react';
import {
  FloatingText,
  TextAlign,
  TextBoxStyle,
  TextFontFamily,
} from '../types/diagram';
import { FILL_SWATCHES } from '../data/templates';
import { VALID_FONTS } from '../engine/jsonImport';
import { getTextFontStack } from '../utils/svgBuilder';
import { TranslationStrings } from '../i18n/translations';

interface TextInspectorProps {
  textItem: FloatingText;
  onUpdateText: (patch: Partial<FloatingText>) => void;
  onDuplicateText: () => void;
  onDeleteText: () => void;
  onClose: () => void;
  t: TranslationStrings;
}

const TEXT_COLOR_SWATCHES = [
  { name: 'Ink Black', hex: '#111111' },
  { name: 'Pure White', hex: '#FFFFFF' },
  { name: 'Slate', hex: '#334155' },
  { name: 'Coral Red', hex: '#E11D48' },
  { name: 'Deep Orange', hex: '#C2410C' },
  { name: 'Forest Green', hex: '#15803D' },
  { name: 'Ocean Blue', hex: '#1D4ED8' },
  { name: 'Royal Purple', hex: '#6D28D9' },
];

export const TextInspector: React.FC<TextInspectorProps> = ({
  textItem,
  onUpdateText,
  onDuplicateText,
  onDeleteText,
  onClose,
  t,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const alignOptions: Array<{
    value: TextAlign;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      value: 'left',
      label: t.alignTextLeft,
      icon: <AlignLeft className="w-4 h-4" aria-hidden="true" />,
    },
    {
      value: 'center',
      label: t.alignTextCenter,
      icon: <AlignCenter className="w-4 h-4" aria-hidden="true" />,
    },
    {
      value: 'right',
      label: t.alignTextRight,
      icon: <AlignRight className="w-4 h-4" aria-hidden="true" />,
    },
  ];

  const boxOptions: Array<{ value: TextBoxStyle; label: string }> = [
    { value: 'none', label: t.boxNone },
    { value: 'highlight', label: t.boxHighlight },
    { value: 'badge', label: t.boxBadge },
  ];

  return (
    <aside
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      aria-label={t.textStyleTitle}
      className="neo-popover animate-pop-in fixed md:absolute left-1.5 right-1.5 bottom-[72px] md:left-auto md:right-3 md:top-3 md:bottom-auto md:w-76 z-40 rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden max-h-[46dvh] md:max-h-[calc(100dvh-140px)] flex flex-col"
    >
      {/* Header */}
      <div className="bg-[#FFD17A] border-b-2 border-[#111111] dark:border-[#F4F1EA] shrink-0">
        <div
          className="md:hidden w-10 h-1 rounded-full bg-[#111111]/35 mx-auto mt-1.5"
          aria-hidden="true"
        />
        <div className="px-3.5 py-2 md:py-2.5 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-extrabold text-[#111111] truncate">
            {t.textStyleTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close text inspector"
            className="w-8 h-8 rounded-[8px] bg-[#FFFDF7] border-2 border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="p-3.5 space-y-3.5 overflow-y-auto overscroll-contain flex-1">
        {/* 1-Tap Edit Text + Direct Textarea */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="text-inspector-content"
              className="block text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.textContentLabel}
            </label>
            <button
              type="button"
              onClick={() => {
                textareaRef.current?.focus();
                textareaRef.current?.select();
              }}
              className="px-2.5 py-1 rounded-[8px] border-2 border-[#111111] bg-[#C6F662] text-[#111111] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer shadow-[2px_2px_0px_#111111] active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>{t.editText}</span>
            </button>
          </div>
          <textarea
            ref={textareaRef}
            id="text-inspector-content"
            rows={2}
            value={textItem.content}
            onChange={(e) => onUpdateText({ content: e.target.value })}
            className="w-full px-2.5 py-2 rounded-[10px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] text-xs font-semibold resize-y focus:outline-none focus:ring-2 focus:ring-[#C6F662]"
          />
        </div>

        {/* Font Family (6 Google Fonts) */}
        <div>
          <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
            {t.fontFamily}
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            {VALID_FONTS.map((font: TextFontFamily) => {
              const active = textItem.fontFamily === font;
              return (
                <button
                  key={font}
                  type="button"
                  onClick={() => onUpdateText({ fontFamily: font })}
                  aria-pressed={active}
                  style={{ fontFamily: getTextFontStack(font) }}
                  className={`h-9 px-2 rounded-[8px] text-xs font-bold truncate border-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
                      : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-[#111111]/25 dark:border-[#F4F1EA]/30 hover:border-[#111111] dark:hover:border-[#F4F1EA]'
                  }`}
                >
                  {font}
                </button>
              );
            })}
          </div>
        </div>

        {/* Font Size Slider + Numeric Input (12px - 72px) */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label
              htmlFor="text-size-slider"
              className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.fontSize}
            </label>
            <div className="flex items-center gap-1">
              <input
                type="number"
                aria-label={t.fontSize}
                min={12}
                max={72}
                value={textItem.fontSize}
                onChange={(e) => {
                  const val = Math.min(72, Math.max(12, Number(e.target.value) || 12));
                  onUpdateText({ fontSize: val });
                }}
                className="w-14 h-7 px-1.5 rounded-[6px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] text-xs font-extrabold text-right tabular-nums"
              />
              <span className="text-[11px] font-bold text-[#111111]/70 dark:text-[#F4F1EA]/70">
                px
              </span>
            </div>
          </div>
          <input
            id="text-size-slider"
            type="range"
            min={12}
            max={72}
            step={1}
            value={textItem.fontSize}
            onChange={(e) => onUpdateText({ fontSize: Number(e.target.value) })}
            className="w-full accent-[#111111] dark:accent-[#C6F662] cursor-pointer"
          />
        </div>

        {/* Formatting (B / I / U / AA) & Alignment */}
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
              {t.formatting}
            </p>
            <div className="grid grid-cols-4 gap-1">
              <button
                type="button"
                onClick={() => onUpdateText({ bold: !textItem.bold })}
                aria-pressed={textItem.bold}
                aria-label="Bold"
                title="Bold"
                className={`h-9 rounded-[8px] border-2 flex items-center justify-center cursor-pointer ${
                  textItem.bold
                    ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-[#111111]/25 dark:border-[#F4F1EA]/30'
                }`}
              >
                <Bold className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onUpdateText({ italic: !textItem.italic })}
                aria-pressed={textItem.italic}
                aria-label="Italic"
                title="Italic"
                className={`h-9 rounded-[8px] border-2 flex items-center justify-center cursor-pointer ${
                  textItem.italic
                    ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-[#111111]/25 dark:border-[#F4F1EA]/30'
                }`}
              >
                <Italic className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onUpdateText({ underline: !textItem.underline })}
                aria-pressed={textItem.underline}
                aria-label="Underline"
                title="Underline"
                className={`h-9 rounded-[8px] border-2 flex items-center justify-center cursor-pointer ${
                  textItem.underline
                    ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-[#111111]/25 dark:border-[#F4F1EA]/30'
                }`}
              >
                <Underline className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onUpdateText({ uppercase: !textItem.uppercase })}
                aria-pressed={textItem.uppercase}
                aria-label="Uppercase"
                title="Uppercase"
                className={`h-9 rounded-[8px] border-2 text-[11px] font-extrabold flex items-center justify-center cursor-pointer ${
                  textItem.uppercase
                    ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-[#111111]/25 dark:border-[#F4F1EA]/30'
                }`}
              >
                AA
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
              {t.alignment}
            </p>
            <div className="grid grid-cols-3 gap-1">
              {alignOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onUpdateText({ align: opt.value })}
                  aria-pressed={textItem.align === opt.value}
                  aria-label={opt.label}
                  title={opt.label}
                  className={`h-9 rounded-[8px] border-2 flex items-center justify-center cursor-pointer ${
                    textItem.align === opt.value
                      ? 'bg-[#C6F662] text-[#111111] border-[#111111]'
                      : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] border-[#111111]/25 dark:border-[#F4F1EA]/30'
                  }`}
                >
                  {opt.icon}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Text Color Swatches + Hex Picker */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="floating-text-color"
              className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.textColor}
            </label>
            <input
              id="floating-text-color"
              type="color"
              value={textItem.color}
              onChange={(e) => onUpdateText({ color: e.target.value })}
              className="w-7 h-7 rounded border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer bg-transparent"
            />
          </div>
          <div className="grid grid-cols-8 gap-1.5">
            {TEXT_COLOR_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => onUpdateText({ color: sw.hex })}
                aria-label={`Text color ${sw.name}`}
                title={sw.name}
                style={{ backgroundColor: sw.hex }}
                className={`h-7 rounded-[6px] border-2 cursor-pointer ${
                  textItem.color.toLowerCase() === sw.hex.toLowerCase()
                    ? 'border-[#C6F662] ring-2 ring-[#111111]'
                    : 'border-[#111111] dark:border-[#F4F1EA]/50'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Background Box Style */}
        <div>
          <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
            {t.boxStyle}
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {boxOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdateText({ boxStyle: opt.value })}
                aria-pressed={textItem.boxStyle === opt.value}
                className={`h-9 px-1.5 rounded-[8px] text-[11px] font-extrabold border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer truncate ${
                  textItem.boxStyle === opt.value
                    ? 'bg-[#B6A1FF] text-[#111111]'
                    : 'bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {textItem.boxStyle !== 'none' && (
            <div className="mt-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="floating-box-fill"
                  className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
                >
                  {t.boxFillColor}
                </label>
                <input
                  id="floating-box-fill"
                  type="color"
                  value={textItem.boxFill}
                  onChange={(e) => onUpdateText({ boxFill: e.target.value })}
                  className="w-7 h-7 rounded border-2 border-[#111111] dark:border-[#F4F1EA] cursor-pointer bg-transparent"
                />
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {FILL_SWATCHES.map((sw) => (
                  <button
                    key={sw.hex}
                    type="button"
                    onClick={() => onUpdateText({ boxFill: sw.hex })}
                    aria-label={`Box fill ${sw.name}`}
                    title={sw.name}
                    style={{ backgroundColor: sw.hex }}
                    className={`h-7 rounded-[6px] border-2 cursor-pointer ${
                      textItem.boxFill.toLowerCase() === sw.hex.toLowerCase()
                        ? 'border-[#111111] ring-2 ring-[#C6F662] ring-offset-1'
                        : 'border-[#111111] dark:border-[#F4F1EA]/60'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Rotation (-45 to 45 deg) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="floating-text-rotation"
              className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.rotation}
            </label>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold tabular-nums text-[#111111] dark:text-[#F4F1EA]">
                {Math.round(textItem.rotation)}&deg;
              </span>
              {textItem.rotation !== 0 && (
                <button
                  type="button"
                  onClick={() => onUpdateText({ rotation: 0 })}
                  aria-label="Reset rotation"
                  title="0 deg"
                  className="w-6 h-6 rounded border border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
          <input
            id="floating-text-rotation"
            type="range"
            min={-45}
            max={45}
            step={1}
            value={Math.round(textItem.rotation)}
            onChange={(e) => onUpdateText({ rotation: Number(e.target.value) })}
            className="w-full accent-[#111111] dark:accent-[#C6F662] cursor-pointer"
          />
        </div>

        {/* Opacity (20% - 100%) */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="floating-text-opacity"
              className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]"
            >
              {t.opacity}
            </label>
            <span className="text-xs font-extrabold tabular-nums text-[#111111] dark:text-[#F4F1EA]">
              {Math.round(textItem.opacity * 100)}%
            </span>
          </div>
          <input
            id="floating-text-opacity"
            type="range"
            min={20}
            max={100}
            step={5}
            value={Math.round(textItem.opacity * 100)}
            onChange={(e) => onUpdateText({ opacity: Number(e.target.value) / 100 })}
            className="w-full accent-[#111111] dark:accent-[#C6F662] cursor-pointer"
          />
        </div>

      </div>

      {/* Sticky Bottom Action Bar: Duplicate & Delete */}
      <div className="px-3.5 py-2.5 border-t-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] grid grid-cols-2 gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onDuplicateText}
          className="neo-btn-flat h-9 rounded-[10px] bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
        >
          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.duplicate}</span>
        </button>
        <button
          type="button"
          onClick={onDeleteText}
          className="neo-btn-flat h-9 rounded-[10px] bg-[#FF7A59] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.deleteLabel}</span>
        </button>
      </div>
    </aside>
  );
};
