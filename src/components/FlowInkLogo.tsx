import React from 'react';

interface FlowInkIconProps {
  size?: number;
  className?: string;
}

/** Standalone FlowInk icon mark (two connected flowchart nodes). */
export const FlowInkIcon: React.FC<FlowInkIconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
    <rect x="2" y="2" width="7" height="6" rx="1.5" fill="#111111" />
    <rect x="11" y="12" width="7" height="6" rx="1.5" fill="#111111" />
    <path
      d="M9 5H13.5C14.3 5 15 5.7 15 6.5V12"
      stroke="#111111"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

interface FlowInkLogoProps {
  variant?: 'cover' | 'toolbar';
}

/** FlowInk brand lockup separating the icon badge from the display wordmark. */
export const FlowInkLogo: React.FC<FlowInkLogoProps> = ({ variant = 'toolbar' }) => {
  if (variant === 'cover') {
    return (
      <div className="flex items-center justify-center gap-3">
        <span
          aria-hidden="true"
          className="cover-morph-box w-12 h-12 sm:w-14 sm:h-14 bg-[#C6F662] border-2 border-[#111111] shadow-[4px_4px_0px_#111111] flex items-center justify-center shrink-0"
        >
          <FlowInkIcon size={26} />
        </span>
        <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#111111] dark:text-[#F4F1EA]">
          FlowInk
        </h1>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 select-none">
      <span
        className="w-8 h-8 rounded-[10px] bg-[#C6F662] border-2 border-[#111111] flex items-center justify-center shrink-0"
        aria-hidden="true"
      >
        <FlowInkIcon size={18} />
      </span>
      <span className="hidden sm:inline font-display text-base sm:text-xl font-extrabold tracking-tight text-[#111111] dark:text-[#F4F1EA] whitespace-nowrap">
        FlowInk
      </span>
    </div>
  );
};
