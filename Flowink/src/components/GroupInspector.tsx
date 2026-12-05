import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { GroupBox, GroupTint } from '../types/diagram';
import { GROUP_TINT_PALETTE } from '../utils/svgBuilder';
import { TranslationStrings } from '../i18n/translations';

interface GroupInspectorProps {
  group: GroupBox;
  onUpdateGroup: (patch: Partial<GroupBox>) => void;
  onDeleteGroup: () => void;
  onClose: () => void;
  t: TranslationStrings;
}

const TINT_KEYS: GroupTint[] = [
  'lime',
  'apricot',
  'lavender',
  'sky',
  'coral',
  'neutral',
];

export const GroupInspector: React.FC<GroupInspectorProps> = ({
  group,
  onUpdateGroup,
  onDeleteGroup,
  onClose,
  t,
}) => {
  const [labelDraft, setLabelDraft] = useState(group.label);

  useEffect(() => {
    setLabelDraft(group.label);
  }, [group.id, group.label]);

  const commitLabel = () => {
    const trimmed = labelDraft.trim();
    if (trimmed && trimmed !== group.label) {
      onUpdateGroup({ label: trimmed });
    }
  };

  return (
    <aside
      data-ui-overlay="true"
      onWheel={(e) => e.stopPropagation()}
      aria-label={`${t.groupStyleTitle}: ${group.label}`}
      className="neo-popover animate-pop-in fixed md:absolute left-1.5 right-1.5 bottom-[72px] md:left-auto md:right-3 md:top-3 md:bottom-auto md:w-72 z-40 rounded-2xl bg-white dark:bg-[#1C1C20] overflow-hidden max-h-[46dvh] md:max-h-[calc(100dvh-140px)] flex flex-col"
    >
      <div className="bg-[#B6A1FF] border-b-2 border-[#111111] dark:border-[#F4F1EA] shrink-0">
        <div
          className="md:hidden w-10 h-1 rounded-full bg-[#111111]/35 mx-auto mt-1.5"
          aria-hidden="true"
        />
        <div className="px-3.5 py-2 md:py-2.5 flex items-center justify-between gap-2">
          <h3 className="font-display text-xs font-extrabold text-[#111111] truncate">
            {t.groupStyleTitle}: {group.label}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close group inspector"
            className="w-8 h-8 rounded-[8px] bg-[#FFFDF7] border-2 border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="p-3.5 space-y-3.5 overflow-y-auto overscroll-contain flex-1">
        <div>
          <label
            htmlFor="group-label-input"
            className="block text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5"
          >
            {t.groupName}
          </label>
          <div className="flex items-center gap-1.5">
            <input
              id="group-label-input"
              type="text"
              value={labelDraft}
              onChange={(e) => setLabelDraft(e.target.value)}
              onBlur={commitLabel}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitLabel();
              }}
              className="neo-input flex-1 h-9 px-2.5 rounded-[10px] bg-[#FFFDF7] dark:bg-[#141416] text-xs font-semibold text-[#111111] dark:text-[#F4F1EA]"
            />
            <button
              type="button"
              onClick={commitLabel}
              className="neo-btn-flat h-9 px-3 rounded-[10px] bg-[#C6F662] text-[#111111] text-xs font-extrabold"
            >
              {t.apply}
            </button>
          </div>
        </div>

        <div>
          <p className="text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1.5">
            {t.groupTint}
          </p>
          <div className="grid grid-cols-6 gap-1.5">
            {TINT_KEYS.map((tk) => {
              const pal = GROUP_TINT_PALETTE[tk];
              const active = group.tint === tk;
              return (
                <button
                  key={tk}
                  type="button"
                  onClick={() => onUpdateGroup({ tint: tk })}
                  aria-label={pal.name}
                  title={pal.name}
                  style={{ backgroundColor: pal.headerBg }}
                  className={`h-8 rounded-[8px] border-2 cursor-pointer ${
                    active
                      ? 'border-[#111111] ring-2 ring-[#C6F662] ring-offset-1'
                      : 'border-[#111111] dark:border-[#F4F1EA]/60'
                  }`}
                />
              );
            })}
          </div>
        </div>

      </div>

      <div className="px-3.5 py-2.5 border-t-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] shrink-0">
        <button
          type="button"
          onClick={onDeleteGroup}
          className="neo-btn-flat w-full h-9 rounded-[10px] bg-[#FF7A59] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t.deleteGroup}</span>
        </button>
      </div>
    </aside>
  );
};
