import React, { useEffect } from 'react';
import { FilePlus2, X } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';

interface ConfirmNewModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  t: TranslationStrings;
}

export const ConfirmNewModal: React.FC<ConfirmNewModalProps> = ({
  isOpen,
  onCancel,
  onConfirm,
  t,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-new-title"
      className="fixed inset-0 z-[60] bg-black/15 dark:bg-black/40 backdrop-blur-[3px] animate-backdrop-fade flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="neo-panel animate-pop-in w-full max-w-md rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden">
        <div className="px-4 py-3 bg-[#FFD17A] border-b-2 border-[#111111] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <FilePlus2 className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
            <h2
              id="confirm-new-title"
              className="font-display text-sm font-extrabold text-[#111111] truncate"
            >
              {t.confirmNewTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t.cancelAction}
            className="w-8 h-8 rounded-[8px] bg-[#FFFDF7] border-2 border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <p className="text-xs sm:text-sm font-semibold leading-relaxed text-[#111111] dark:text-[#F4F1EA]">
            {t.confirmNewBody}
          </p>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="neo-btn h-10 px-4 rounded-[10px] bg-[#FFFDF7] dark:bg-[#26262C] text-[#111111] dark:text-[#F4F1EA] text-xs font-extrabold"
            >
              {t.cancelAction}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="neo-btn h-10 px-4 rounded-[10px] bg-[#FF7A59] text-[#111111] text-xs font-extrabold"
            >
              {t.confirmNewAction}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
