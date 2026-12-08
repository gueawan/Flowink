import React from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  Copy,
  Trash2,
} from 'lucide-react';
import { AlignAction } from '../types/diagram';
import { TranslationStrings } from '../i18n/translations';

interface AlignBarProps {
  selectedCount: number;
  onAlign: (action: AlignAction) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  t: TranslationStrings;
}

export const AlignBar: React.FC<AlignBarProps> = ({
  selectedCount,
  onAlign,
  onDuplicate,
  onDelete,
  t,
}) => {
  if (selectedCount < 2) return null;

  const canDistribute = selectedCount >= 3;

  const actions: Array<{
    action: AlignAction;
    label: string;
    icon: React.ReactNode;
    disabled?: boolean;
  }> = [
    { action: 'left', label: t.alignLeft, icon: <AlignStartVertical className="w-4 h-4" /> },
    { action: 'center-h', label: t.alignCenterH, icon: <AlignCenterVertical className="w-4 h-4" /> },
    { action: 'right', label: t.alignRight, icon: <AlignEndVertical className="w-4 h-4" /> },
    { action: 'top', label: t.alignTop, icon: <AlignStartHorizontal className="w-4 h-4" /> },
    { action: 'middle-v', label: t.alignMiddleV, icon: <AlignCenterHorizontal className="w-4 h-4" /> },
    { action: 'bottom', label: t.alignBottom, icon: <AlignEndHorizontal className="w-4 h-4" /> },
    {
      action: 'distribute-h',
      label: t.distributeH,
      icon: <AlignHorizontalDistributeCenter className="w-4 h-4" />,
      disabled: !canDistribute,
    },
    {
      action: 'distribute-v',
      label: t.distributeV,
      icon: <AlignVerticalDistributeCenter className="w-4 h-4" />,
      disabled: !canDistribute,
    },
  ];

  return (
    <div
      data-canvas-ui="true"
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      role="toolbar"
      aria-label="Node alignment actions"
      className="animate-pop-in absolute top-3 left-1/2 -translate-x-1/2 z-30 neo-popover bg-white dark:bg-[#1C1C20] rounded-2xl px-2.5 py-1.5 flex items-center gap-1 max-w-[calc(100%-24px)] overflow-x-auto overscroll-contain"
    >
      <span className="text-xs font-extrabold tabular-nums text-[#111111] dark:text-[#F4F1EA] px-1.5 whitespace-nowrap">
        {selectedCount} {t.selectedCount}
      </span>

      <div
        className="w-[2px] h-5 bg-[#111111]/20 dark:bg-[#F4F1EA]/25 mx-0.5 shrink-0"
        aria-hidden="true"
      />

      {actions.map((item) => (
        <button
          key={item.action}
          type="button"
          disabled={item.disabled}
          onClick={() => onAlign(item.action)}
          aria-label={item.label}
          title={item.label}
          className="w-9 h-9 rounded-[8px] flex items-center justify-center text-[#111111] dark:text-[#F4F1EA] hover:bg-[#C6F662] hover:text-[#111111] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed shrink-0"
        >
          {item.icon}
        </button>
      ))}

      <div
        className="w-[2px] h-5 bg-[#111111]/20 dark:bg-[#F4F1EA]/25 mx-0.5 shrink-0"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={onDuplicate}
        aria-label={t.duplicate}
        title={`${t.duplicate} (Ctrl+D)`}
        className="h-9 px-2.5 rounded-[8px] bg-[#FFD17A] text-[#111111] border border-[#111111] text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0 whitespace-nowrap"
      >
        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">{t.duplicate}</span>
      </button>

      <button
        type="button"
        onClick={onDelete}
        aria-label={t.deleteLabel}
        title={`${t.deleteLabel} (Del)`}
        className="w-9 h-9 rounded-[8px] bg-[#FF7A59] text-[#111111] border border-[#111111] flex items-center justify-center cursor-pointer shrink-0"
      >
        <Trash2 className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
};
