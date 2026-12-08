import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';

interface CoverScreenProps {
  t: TranslationStrings;
  skipNextTime: boolean;
  onToggleSkipNextTime: (skip: boolean) => void;
  onEnterWorkspace: () => void;
}

export const CoverScreen: React.FC<CoverScreenProps> = ({
  t,
  skipNextTime,
  onToggleSkipNextTime,
  onEnterWorkspace,
}) => {
  const [exiting, setExiting] = useState(false);

  const handleOpen = () => {
    setExiting(true);
    window.setTimeout(() => {
      onEnterWorkspace();
    }, 380);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="FlowInk cover screen"
      className={`fixed inset-0 z-50 bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] flex flex-col items-center justify-center p-5 sm:p-8 overflow-hidden transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        exiting ? '-translate-y-full' : 'translate-y-0'
      }`}
    >
      {/* Subtle Neo-Brutalist Dot Grid Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45 dark:opacity-20"
        style={{
          backgroundImage: 'radial-gradient(#111111 1.25px, transparent 1.25px)',
          backgroundSize: '22px 22px',
        }}
      />

      {/* Main Content Container */}
      <div className="relative z-10 max-w-4xl w-full flex flex-col items-center text-center gap-6 sm:gap-8">
        {/* Choreographed Morphing Flowchart Shapes Illustration */}
        <div
          aria-hidden="true"
          className="relative w-full max-w-[560px] h-[170px] sm:h-[200px] flex items-center justify-center"
        >
          <svg
            viewBox="0 0 560 200"
            className="w-full h-full overflow-visible"
            fill="none"
          >
            {/* Animated dashed connector lines between morphing shapes */}
            <path
              d="M 132 58 C 184 58, 190 98, 226 98"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              className="cover-dash-flow"
            />
            <path
              d="M 332 98 C 374 98, 380 56, 424 56"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              className="cover-dash-flow"
            />
            <path
              d="M 332 104 C 374 104, 384 148, 422 148"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              className="cover-dash-flow"
            />

            {/* Shape 1: Stadium (Terminator) in Acid Lime */}
            <g className="cover-float-a">
              <rect
                x="24"
                y="34"
                width="112"
                height="52"
                rx="26"
                fill="#111111"
                transform="translate(4,4)"
              />
              <rect
                x="24"
                y="34"
                width="112"
                height="52"
                rx="26"
                fill="#C6F662"
                stroke="#111111"
                strokeWidth="2.5"
              />
              <text
                x="80"
                y="65"
                textAnchor="middle"
                fontSize="14"
                fontWeight="800"
                fill="#111111"
              >
                Start
              </text>
            </g>

            {/* Shape 2: Decision Diamond in Warm Apricot */}
            <g className="cover-float-b">
              <path
                d="M 280 54 L 336 100 L 280 146 L 224 100 Z"
                fill="#111111"
                transform="translate(4,4)"
              />
              <path
                d="M 280 54 L 336 100 L 280 146 L 224 100 Z"
                fill="#FFD17A"
                stroke="#111111"
                strokeWidth="2.5"
                strokeLinejoin="round"
              />
              <text
                x="280"
                y="105"
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#111111"
              >
                Check?
              </text>
            </g>

            {/* Shape 3: Cylinder (Database) in Soft Lavender */}
            <g className="cover-float-a">
              <path
                d="M 424 34 A 52 11 0 0 1 528 34 V 78 A 52 11 0 0 1 424 78 Z"
                fill="#111111"
                transform="translate(4,4)"
              />
              <path
                d="M 424 34 A 52 11 0 0 1 528 34 V 78 A 52 11 0 0 1 424 78 Z"
                fill="#B6A1FF"
                stroke="#111111"
                strokeWidth="2.5"
              />
              <path
                d="M 424 34 A 52 11 0 0 0 528 34"
                stroke="#111111"
                strokeWidth="2.5"
                fill="none"
              />
              <text
                x="476"
                y="63"
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#111111"
              >
                Store
              </text>
            </g>

            {/* Shape 4: Process Rectangle in Sky Tint */}
            <g className="cover-float-b">
              <rect
                x="422"
                y="124"
                width="108"
                height="48"
                rx="10"
                fill="#111111"
                transform="translate(4,4)"
              />
              <rect
                x="422"
                y="124"
                width="108"
                height="48"
                rx="10"
                fill="#A5E3FF"
                stroke="#111111"
                strokeWidth="2.5"
              />
              <text
                x="476"
                y="153"
                textAnchor="middle"
                fontSize="13"
                fontWeight="800"
                fill="#111111"
              >
                Export
              </text>
            </g>
          </svg>
        </div>

        {/* Cursive Handwriting SVG Signature + Neo-Brutalist Display Wordmark */}
        <div className="space-y-3 flex flex-col items-center">
          <div className="flex items-center justify-center gap-3">
            <span
              aria-hidden="true"
              className="cover-morph-box w-12 h-12 sm:w-14 sm:h-14 bg-[#C6F662] border-2 border-[#111111] shadow-[4px_4px_0px_#111111] flex items-center justify-center shrink-0"
            >
              <svg width="26" height="26" viewBox="0 0 20 20" fill="none">
                <rect x="2" y="2" width="7" height="6" rx="1.5" fill="#111111" />
                <rect x="11" y="12" width="7" height="6" rx="1.5" fill="#111111" />
                <path
                  d="M9 5H13.5C14.3 5 15 5.7 15 6.5V12"
                  stroke="#111111"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-[#111111] dark:text-[#F4F1EA]">
              FlowInk
            </h1>
          </div>

          {/* Cursive SVG Stroke-Drawing Flourish */}
          <svg
            viewBox="0 0 420 58"
            className="w-64 sm:w-80 h-11 sm:h-13 overflow-visible"
            aria-hidden="true"
          >
            {/* Flowing cursive pen-ink signature stroke */}
            <path
              d="M 18 36 C 46 10, 62 46, 92 26 C 118 10, 128 46, 158 28 C 186 12, 200 44, 234 26 C 266 10, 286 44, 322 24 C 350 10, 374 34, 402 22"
              fill="none"
              stroke="#B6A1FF"
              strokeWidth="6"
              strokeLinecap="round"
              className="cover-handwrite"
            />
            <path
              d="M 18 36 C 46 10, 62 46, 92 26 C 118 10, 128 46, 158 28 C 186 12, 200 44, 234 26 C 266 10, 286 44, 322 24 C 350 10, 374 34, 402 22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.6"
              strokeLinecap="round"
              className="cover-handwrite"
            />
          </svg>

          <p className="font-display text-lg sm:text-2xl font-extrabold text-[#111111] dark:text-[#F4F1EA] max-w-xl text-balance">
            {t.coverTagline}
          </p>
          <p className="text-sm sm:text-base font-medium text-[#111111]/75 dark:text-[#F4F1EA]/80 max-w-lg leading-relaxed">
            {t.coverDescription}
          </p>
        </div>

        {/* Primary CTA + Skip Intro Checkbox */}
        <div className="flex flex-col items-center gap-4 pt-1">
          <button
            type="button"
            onClick={handleOpen}
            className="neo-btn h-13 px-7 rounded-2xl bg-[#111111] dark:bg-[#C6F662] text-white dark:text-[#111111] text-base font-extrabold flex items-center gap-2.5"
          >
            <span>{t.openWorkspace}</span>
            <ArrowRight className="w-5 h-5" aria-hidden="true" />
          </button>

          <label className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#111111]/80 dark:text-[#F4F1EA]/80 cursor-pointer select-none min-h-[44px] px-2">
            <input
              type="checkbox"
              checked={skipNextTime}
              onChange={(e) => onToggleSkipNextTime(e.target.checked)}
              className="w-4 h-4 accent-[#111111] dark:accent-[#C6F662] cursor-pointer"
            />
            <span>{t.skipIntroNextTime}</span>
          </label>
        </div>
      </div>
    </div>
  );
};
