import React from 'react';
import { Code2, LayoutGrid, Workflow } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';

interface MobileNavBarProps {
  activeTab: 'editor' | 'canvas';
  canvasMode: boolean;
  onChangeTab: (tab: 'editor' | 'canvas', enableCanvasMode?: boolean) => void;
  errorCount: number;
  t: TranslationStrings;
}

export const MobileNavBar: React.FC<MobileNavBarProps> = ({
  activeTab,
  canvasMode,
  onChangeTab,
  errorCount,
  t,
}) => {
  const isEditorActive = activeTab === 'editor';
  const isCanvasViewActive = activeTab === 'canvas' && !canvasMode;
  const isStudioActive = activeTab === 'canvas' && canvasMode;

  return (
    <nav
      aria-label="Mobile workspace view switcher"
      className="md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-30"
    >
      <div className="flex items-center gap-1 p-1.5 rounded-full bg-[#111111] border-2 border-[#111111] dark:border-[#F4F1EA] shadow-[3px_3px_0px_#111111] dark:shadow-[3px_3px_0px_#F4F1EA]">
        <button
          type="button"
          onClick={() => onChangeTab('editor', false)}
          aria-pressed={isEditorActive}
          className={`h-11 px-4 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
            isEditorActive
              ? 'bg-[#C6F662] text-[#111111]'
              : 'text-white hover:bg-white/10'
          }`}
        >
          <Code2 className="w-4 h-4" aria-hidden="true" />
          <span>
            {t.editorTab}
            {errorCount > 0 ? ` (${errorCount})` : ''}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onChangeTab('canvas', false)}
          aria-pressed={isCanvasViewActive}
          className={`h-11 px-4 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
            isCanvasViewActive
              ? 'bg-[#C6F662] text-[#111111]'
              : 'text-white hover:bg-white/10'
          }`}
        >
          <Workflow className="w-4 h-4" aria-hidden="true" />
          <span>{t.canvasTab}</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeTab('canvas', true)}
          aria-pressed={isStudioActive}
          className={`h-11 px-4 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
            isStudioActive
              ? 'bg-[#B6A1FF] text-[#111111]'
              : 'text-white hover:bg-white/10'
          }`}
        >
          <LayoutGrid className="w-4 h-4" aria-hidden="true" />
          <span>{t.canvasMode}</span>
        </button>
      </div>
    </nav>
  );
};
