import React, { useEffect, useState } from 'react';
import { AlertCircle, FileCode2, Sparkles, Upload, X } from 'lucide-react';
import { SAMPLE_FLOWINK_JSON } from '../engine/jsonImport';
import { TranslationStrings } from '../i18n/translations';

interface PasteJsonModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportJson: (rawText: string) => { ok: true } | { ok: false; error: string };
  t: TranslationStrings;
}

export const PasteJsonModal: React.FC<PasteJsonModalProps> = ({
  isOpen,
  onClose,
  onImportJson,
  t,
}) => {
  const [rawInput, setRawInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onImportJson(rawInput);
    if (res.ok) {
      setRawInput('');
      setErrorMsg(null);
      onClose();
    } else {
      setErrorMsg(res.error);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="paste-json-modal-title"
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      className="fixed inset-0 z-[60] bg-black/15 dark:bg-black/40 backdrop-blur-[3px] animate-backdrop-fade flex items-center justify-center p-3 sm:p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="neo-panel animate-pop-in w-full max-w-xl rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden max-h-[92dvh] flex flex-col"
      >
        <div className="px-5 py-3.5 bg-[#C6F662] border-b-2 border-[#111111] dark:border-[#F4F1EA] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileCode2 className="w-4 h-4 text-[#111111] shrink-0" aria-hidden="true" />
            <h2
              id="paste-json-modal-title"
              className="font-display text-base font-extrabold text-[#111111] truncate"
            >
              {t.pasteJsonTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Paste JSON dialog"
            className="w-9 h-9 rounded-[10px] bg-[#FFFDF7] border-2 border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-3.5 overflow-y-auto overscroll-contain">
          <p className="text-xs font-semibold text-[#111111]/80 dark:text-[#F4F1EA]/85 leading-relaxed">
            {t.pasteJsonSubtitle}
          </p>

          <textarea
            autoFocus
            rows={10}
            value={rawInput}
            onChange={(e) => {
              setRawInput(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            spellCheck={false}
            placeholder={t.pasteJsonPlaceholder}
            aria-label={t.pasteJsonTitle}
            className="w-full p-3 rounded-xl border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] placeholder:text-[#111111]/40 dark:placeholder:text-[#F4F1EA]/40 font-mono-code text-xs leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-[#C6F662]"
          />

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl border-2 border-[#111111] bg-[#FF7A59] text-[#111111] px-3.5 py-2.5 flex items-start gap-2 text-xs font-bold"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                setRawInput(SAMPLE_FLOWINK_JSON);
                setErrorMsg(null);
              }}
              className="neo-btn h-11 px-3.5 rounded-[10px] bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.loadSampleJson}</span>
            </button>

            <button
              type="submit"
              disabled={!rawInput.trim()}
              className="neo-btn h-11 px-5 rounded-[10px] bg-[#111111] dark:bg-[#C6F662] text-white dark:text-[#111111] text-xs font-extrabold flex items-center gap-2 disabled:opacity-45"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{t.importJsonAction}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
