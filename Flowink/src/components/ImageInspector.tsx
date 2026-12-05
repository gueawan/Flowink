import React, { useRef } from 'react';
import {
  X,
  Image as ImageIcon,
  Lock,
  Unlock,
  Upload,
  Copy,
  Trash2,
  RotateCcw,
} from 'lucide-react';
import {
  CanvasImage,
  ImageBorderStyle,
  ImageObjectFit,
} from '../types/diagram';
import { TranslationStrings } from '../i18n/translations';

interface ImageInspectorProps {
  image: CanvasImage;
  onUpdate: (patch: Partial<CanvasImage>) => void;
  onReplaceFile: (file: File) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onClose: () => void;
  t: TranslationStrings;
}

export const ImageInspector: React.FC<ImageInspectorProps> = ({
  image,
  onUpdate,
  onReplaceFile,
  onDuplicate,
  onDelete,
  onClose,
  t,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);

  const borderOptions: Array<{ id: ImageBorderStyle; label: string }> = [
    { id: 'none', label: t.borderNone },
    { id: 'neo', label: t.borderNeo },
    { id: 'clean', label: t.borderClean },
  ];

  const fitOptions: Array<{ id: ImageObjectFit; label: string }> = [
    { id: 'cover', label: t.fitCover },
    { id: 'contain', label: t.fitContain },
  ];

  return (
    <div
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      className="neo-popover animate-pop-in fixed bottom-[72px] left-1.5 right-1.5 md:absolute md:top-3 md:right-3 md:bottom-auto md:left-auto z-40 md:w-[276px] max-h-[46dvh] md:max-h-[calc(100dvh-140px)] flex flex-col rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Sticky Header */}
      <div className="bg-[#A5E3FF] text-[#111111] border-b-2 border-[#111111] shrink-0">
        <div
          className="md:hidden w-10 h-1 rounded-full bg-[#111111]/35 mx-auto mt-1.5"
          aria-hidden="true"
        />
        <div className="flex items-center justify-between px-3.5 py-2 md:py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <ImageIcon className="w-4 h-4 shrink-0" />
            <span className="font-display font-extrabold text-xs uppercase tracking-wider truncate">
              {t.imageStyleTitle}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-7 h-7 rounded-[7px] border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center hover:bg-[#FFD17A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="p-3.5 space-y-3.5 overflow-y-auto overscroll-contain flex-1">
        {/* Preview + Replace */}
        <div className="flex items-center gap-2.5">
          <div className="w-12 h-12 rounded-[10px] border-2 border-[var(--border-ink)] overflow-hidden bg-[var(--surface-card)] shrink-0">
            <img
              src={image.src}
              alt={image.name ?? 'Canvas image'}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-extrabold text-[var(--text-primary)] truncate mb-1">
              {image.name ?? 'Image'}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onReplaceFile(file);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-[9px] border-2 border-[var(--border-ink)] bg-[var(--surface-card)] text-[var(--text-primary)] text-[11px] font-extrabold hover:bg-[#C6F662] hover:text-[#111111] cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{t.replaceImage}</span>
            </button>
          </div>
        </div>

        {/* Border Style */}
        <div>
          <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
            {t.imageBorderStyle}
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {borderOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdate({ borderStyle: opt.id })}
                className={`px-2 py-1.5 rounded-[9px] border-2 border-[var(--border-ink)] text-[11px] font-extrabold cursor-pointer ${
                  image.borderStyle === opt.id
                    ? 'bg-[#C6F662] text-[#111111] shadow-[2px_2px_0px_var(--shadow-ink)]'
                    : 'bg-[var(--surface-card)] text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Crop Fit + Aspect Lock */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              {t.cropFit}
            </span>
            <div className="grid grid-cols-2 gap-1">
              {fitOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onUpdate({ objectFit: opt.id })}
                  className={`px-1.5 py-1.5 rounded-[8px] border-2 border-[var(--border-ink)] text-[10px] font-extrabold cursor-pointer ${
                    image.objectFit === opt.id
                      ? 'bg-[#FFD17A] text-[#111111]'
                      : 'bg-[var(--surface-card)] text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              {t.lockAspectRatio}
            </span>
            <button
              type="button"
              onClick={() => onUpdate({ aspectLocked: !image.aspectLocked })}
              className={`w-full flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-[8px] border-2 border-[var(--border-ink)] text-[11px] font-extrabold cursor-pointer ${
                image.aspectLocked
                  ? 'bg-[#C6F662] text-[#111111]'
                  : 'bg-[var(--surface-card)] text-[var(--text-primary)]'
              }`}
            >
              {image.aspectLocked ? (
                <Lock className="w-3.5 h-3.5" />
              ) : (
                <Unlock className="w-3.5 h-3.5" />
              )}
              <span>{image.aspectLocked ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Corner Radius */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              {t.cornerRadius}
            </span>
            <span className="text-[11px] font-mono font-bold text-[var(--text-primary)]">
              {image.borderRadius}px
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={32}
            step={2}
            value={image.borderRadius}
            onChange={(e) => onUpdate({ borderRadius: Number(e.target.value) })}
            className="w-full accent-[#111111] cursor-pointer"
          />
        </div>

        {/* Opacity */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              {t.opacity}
            </span>
            <span className="text-[11px] font-mono font-bold text-[var(--text-primary)]">
              {Math.round(image.opacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={20}
            max={100}
            step={5}
            value={Math.round(image.opacity * 100)}
            onChange={(e) => onUpdate({ opacity: Number(e.target.value) / 100 })}
            className="w-full accent-[#111111] cursor-pointer"
          />
        </div>

        {/* Rotation */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              {t.rotation}
            </span>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono font-bold text-[var(--text-primary)]">
                {image.rotation}°
              </span>
              {image.rotation !== 0 && (
                <button
                  type="button"
                  onClick={() => onUpdate({ rotation: 0 })}
                  title={t.reset}
                  className="p-0.5 rounded border border-[var(--border-ink)] bg-[var(--surface-card)] cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          <input
            type="range"
            min={-45}
            max={45}
            step={1}
            value={image.rotation}
            onChange={(e) => onUpdate({ rotation: Number(e.target.value) })}
            className="w-full accent-[#111111] cursor-pointer"
          />
        </div>
      </div>

      {/* Sticky Bottom Action Bar */}
      <div className="px-3.5 py-2.5 border-t-2 border-[var(--border-ink)] bg-[var(--surface-card)] grid grid-cols-2 gap-2 shrink-0">
        <button
          type="button"
          onClick={onDuplicate}
          className="neo-btn flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[10px] bg-[var(--surface-panel)] text-[var(--text-primary)] text-xs font-extrabold cursor-pointer"
        >
          <Copy className="w-3.5 h-3.5" />
          <span>{t.duplicate}</span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="neo-btn flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-[10px] bg-[#FF7A59] text-[#111111] text-xs font-extrabold cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>{t.deleteImage}</span>
        </button>
      </div>
    </div>
  );
};
