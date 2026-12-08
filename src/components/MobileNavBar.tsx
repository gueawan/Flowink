import React from 'react';
import { Code2, Workflow } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';

interface MobileNavBarProps {
  activeTab: 'editor' | 'canvas';
  onChangeTab: (tab: 'editor' | 'canvas') => void;
  errorCount: number;
  t: TranslationStrings;
}

export const MobileNavBar: React.FC<MobileNavBarProps> = ({
  activeTab,
  onChangeTab,
  errorCount,
  t,
}) => {
  const isEditorActive = activeTab === 'editor';
  const isCanvasActive = activeTab === 'canvas';

  return (
    <nav
      aria-label="Mobile workspace view switcher"
      className="md:hidden fixed bottom-2.5 left-1/2 -translate-x-1/2 z-30"
    >
      <div className="flex items-center gap-1 p-1 rounded-full bg-[#111111] border-2 border-[#111111] dark:border-[#F4F1EA] shadow-[3px_3px_0px_#111111] dark:shadow-[3px_3px_0px_#F4F1EA]">
        <button
          type="button"
          onClick={() => onChangeTab('editor')}
          aria-pressed={isEditorActive}
          className={`h-10 px-5 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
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
          onClick={() => onChangeTab('canvas')}
          aria-pressed={isCanvasActive}
          className={`h-10 px-5 rounded-full text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
            isCanvasActive
              ? 'bg-[#C6F662] text-[#111111]'
              : 'text-white hover:bg-white/10'
          }`}
        >
          <Workflow className="w-4 h-4" aria-hidden="true" />
          <span>{t.canvasTab}</span>
        </button>
      </div>
    </nav>
  );
};
