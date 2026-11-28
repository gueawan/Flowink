import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Check,
  Copy,
  FileJson,
  Sparkles,
  X,
} from 'lucide-react';
import { DiagramMode, LayoutDirection, ParseError } from '../types/diagram';
import {
  convertMermaidToFlowInk,
  HighlightTokenType,
  isMermaidSyntax,
  stripMarkdownFences,
  tokenizeLineForHighlight,
} from '../engine/parser';
import { buildFlowInkAiPrompt, looksLikeJsonPaste } from '../engine/jsonImport';
import { TranslationStrings } from '../i18n/translations';

interface CodeEditorProps {
  code: string;
  onChange: (value: string) => void;
  mode: DiagramMode;
  errors: ParseError[];
  highlightedLine: number | null;
  nodeCount: number;
  edgeCount: number;
  onMermaidImported: (direction?: LayoutDirection) => void;
  onOpenPasteJson: () => void;
  onAutoImportJson: (rawText: string) => { ok: true } | { ok: false; error: string };
  onNotify: (msg: string, tone?: 'success' | 'error') => void;
  t: TranslationStrings;
}

const LINE_HEIGHT_PX = 24;

function getTokenClass(type: HighlightTokenType): string {
  switch (type) {
    case 'bracket':
      return 'text-[#6D28D9] dark:text-[#C4B5FD] font-semibold';
    case 'arrow':
      return 'text-[#C2410C] dark:text-[#FDBA74] font-semibold';
    case 'edgeLabel':
      return 'text-[#15803D] dark:text-[#A3E635] font-semibold';
    case 'comment':
      return 'text-[#111111]/45 dark:text-[#F4F1EA]/45 italic';
    case 'nodeText':
      return 'text-[#111111] dark:text-[#F4F1EA]';
    case 'plain':
    default:
      return 'text-[#111111] dark:text-[#F4F1EA]';
  }
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  code,
  onChange,
  mode,
  errors,
  highlightedLine,
  nodeCount,
  edgeCount,
  onMermaidImported,
  onOpenPasteJson,
  onAutoImportJson,
  onNotify,
  t,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const highlightOverlayRef = useRef<HTMLDivElement>(null);
  const syntaxCodeRef = useRef<HTMLPreElement>(null);
  const aiPopoverRef = useRef<HTMLDivElement>(null);
  const [showSyntaxHelp, setShowSyntaxHelp] = useState(false);
  const [showAiPromptPopover, setShowAiPromptPopover] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  useEffect(() => {
    if (!showAiPromptPopover) return;
    const onPointerDown = (e: MouseEvent) => {
      if (aiPopoverRef.current && !aiPopoverRef.current.contains(e.target as Node)) {
        setShowAiPromptPopover(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowAiPromptPopover(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [showAiPromptPopover]);

  const lines = useMemo(() => code.split(/\r?\n/), [code]);
  const errorLines = useMemo(() => new Set(errors.map((e) => e.line)), [errors]);

  const highlightedLines = useMemo(
    () => lines.map((ln) => tokenizeLineForHighlight(ln, mode)),
    [lines, mode]
  );

  const handleScroll = () => {
    const ta = textareaRef.current;
    if (!ta) return;
    if (gutterRef.current) gutterRef.current.scrollTop = ta.scrollTop;
    if (highlightOverlayRef.current) highlightOverlayRef.current.scrollTop = ta.scrollTop;
    if (syntaxCodeRef.current) {
      syntaxCodeRef.current.scrollTop = ta.scrollTop;
      syntaxCodeRef.current.scrollLeft = ta.scrollLeft;
    }
  };

  useEffect(() => {
    if (!highlightedLine || !textareaRef.current) return;
    const ta = textareaRef.current;
    const targetTop = (highlightedLine - 1) * LINE_HEIGHT_PX;
    const viewTop = ta.scrollTop;
    const viewBottom = viewTop + ta.clientHeight - 48;
    if (targetTop < viewTop || targetTop > viewBottom) {
      ta.scrollTop = Math.max(0, targetTop - ta.clientHeight / 3);
      handleScroll();
    }
  }, [highlightedLine]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const ta = e.currentTarget;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;

      if (e.shiftKey) {
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const linePrefix = code.slice(lineStart, lineStart + 2);
        const removeCount =
          linePrefix === '  '
            ? 2
            : linePrefix.startsWith(' ') || linePrefix.startsWith('\t')
              ? 1
              : 0;
        if (removeCount > 0) {
          const next = code.slice(0, lineStart) + code.slice(lineStart + removeCount);
          onChange(next);
          requestAnimationFrame(() => {
            ta.selectionStart = Math.max(lineStart, start - removeCount);
            ta.selectionEnd = Math.max(lineStart, end - removeCount);
          });
        }
      } else {
        const next = code.slice(0, start) + '  ' + code.slice(end);
        onChange(next);
        requestAnimationFrame(() => {
          ta.selectionStart = ta.selectionEnd = start + 2;
        });
      }
    }
  };

  // Auto-detect JSON paste (raw or fenced), strip Markdown fences, and convert Mermaid diagrams
  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const pasted = e.clipboardData.getData('text');
    if (!pasted) return;

    // 1. Smart Auto-Detect FlowInk JSON Paste (even with AI prose or ```json fences)
    if (looksLikeJsonPaste(pasted)) {
      e.preventDefault();
      const res = onAutoImportJson(pasted);
      if (!res.ok) {
        onNotify(`${t.toastJsonInvalid} ${res.error}`, 'error');
      }
      return;
    }

    const hasFences = /^```/m.test(pasted.trim());
    const looksMermaid = mode === 'flowchart' && isMermaidSyntax(pasted);

    if (!hasFences && !looksMermaid) return;

    e.preventDefault();
    const ta = e.currentTarget;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;

    let replacement = stripMarkdownFences(pasted);
    if (looksMermaid) {
      const res = convertMermaidToFlowInk(pasted);
      replacement = res.code;
      onMermaidImported(res.direction);
    }

    const next = code.slice(0, start) + replacement + code.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      const pos = start + replacement.length;
      ta.selectionStart = ta.selectionEnd = pos;
    });
  };

  const handleCopyAiPrompt = async () => {
    const promptText = buildFlowInkAiPrompt(aiTopic);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(promptText);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = promptText;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      setCopiedPrompt(true);
      onNotify(t.toastCopiedAiPrompt, 'success');
      window.setTimeout(() => {
        setCopiedPrompt(false);
        setShowAiPromptPopover(false);
      }, 900);
    } catch {
      onNotify('Could not copy prompt to clipboard.', 'error');
    }
  };

  const jumpToLine = (lineNum: number) => {
    const ta = textareaRef.current;
    if (!ta) return;
    const split = code.split('\n');
    let pos = 0;
    for (let i = 0; i < Math.min(lineNum - 1, split.length); i++) {
      pos += split[i].length + 1;
    }
    ta.focus();
    ta.setSelectionRange(pos, pos + (split[lineNum - 1]?.length ?? 0));
    ta.scrollTop = Math.max(0, (lineNum - 1) * LINE_HEIGHT_PX - 48);
    handleScroll();
  };

  return (
    <section
      aria-label="Diagram syntax editor"
      className="neo-panel bg-white dark:bg-[#1C1C20] rounded-2xl flex flex-col h-full overflow-hidden"
    >
      {/* Panel Header */}
      <div
        className={`relative px-3 py-2 border-b-2 border-[#111111] dark:border-[#F4F1EA] flex flex-wrap items-center justify-between gap-1.5 shrink-0 ${
          mode === 'mindmap' ? 'bg-[#B6A1FF]' : 'bg-[#FFD17A]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-display text-sm font-extrabold text-[#111111] whitespace-nowrap">
            {mode === 'mindmap' ? t.mindMapOutline : t.flowchartSyntax}
          </h2>
          <span className="hidden 2xl:inline text-xs font-semibold text-[#111111]/80 tabular-nums whitespace-nowrap">
            {nodeCount} {nodeCount === 1 ? t.nodeSingular : t.nodePlural} ·{' '}
            {edgeCount} {edgeCount === 1 ? t.linkSingular : t.linkPlural}
          </span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Copy AI Prompt Popover Trigger */}
          <div ref={aiPopoverRef} className="relative">
            <button
              type="button"
              onClick={() => setShowAiPromptPopover((v) => !v)}
              aria-expanded={showAiPromptPopover}
              aria-haspopup="true"
              title={t.copyAiPrompt}
              className="neo-btn-flat h-8 px-2 rounded-[10px] bg-[#C6F662] text-[#111111] text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              {copiedPrompt ? (
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{t.copyAiPrompt}</span>
            </button>

            {showAiPromptPopover && (
              <div className="neo-popover animate-pop-in absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-white dark:bg-[#1C1C20] p-3.5 z-40 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-xs font-extrabold text-[#111111] dark:text-[#F4F1EA]">
                    {t.aiPromptTitle}
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAiPromptPopover(false)}
                    aria-label="Close AI prompt popover"
                    className="w-6 h-6 rounded-[6px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="ai-prompt-topic-input"
                    className="block text-[11px] font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1"
                  >
                    {t.aiPromptTopicLabel}
                  </label>
                  <input
                    id="ai-prompt-topic-input"
                    type="text"
                    value={aiTopic}
                    onChange={(e) => setAiTopic(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleCopyAiPrompt();
                      }
                    }}
                    placeholder={t.aiPromptTopicPlaceholder}
                    className="w-full h-9 px-2.5 rounded-[8px] border-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA] text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#C6F662]"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleCopyAiPrompt}
                  className="neo-btn w-full h-9 rounded-[10px] bg-[#111111] dark:bg-[#C6F662] text-white dark:text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5"
                >
                  {copiedPrompt ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{t.copyJsonPrompt}</span>
                </button>
              </div>
            )}
          </div>

          {/* Paste JSON Quick Button */}
          <button
            type="button"
            onClick={onOpenPasteJson}
            title={t.pasteJson}
            className="neo-btn-flat h-8 px-2 rounded-[10px] bg-[#A5E3FF] text-[#111111] text-xs font-extrabold flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <FileJson className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.pasteJson}</span>
          </button>

          {/* Syntax Help Toggle */}
          <button
            type="button"
            onClick={() => setShowSyntaxHelp((v) => !v)}
            aria-expanded={showSyntaxHelp}
            title={showSyntaxHelp ? t.closeGuide : t.syntax}
            className="neo-btn-flat h-8 px-2 rounded-[10px] bg-[#FFFDF7] text-[#111111] text-xs font-bold flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            {showSyntaxHelp ? (
              <>
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">{t.closeGuide}</span>
              </>
            ) : (
              <>
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden xl:inline">{t.syntax}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Collapsible Quick Syntax Reference */}
      {showSyntaxHelp && (
        <div className="animate-pop-in px-4 py-3 border-b-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FFFDF7] dark:bg-[#141416] text-xs space-y-2 shrink-0">
          {mode === 'flowchart' ? (
            <>
              <div>
                <p className="font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1">
                  {t.shapesHeading}
                </p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono-code text-[11px] text-[#111111] dark:text-[#F4F1EA]">
                  <span>[Process]</span>
                  <span>([Start / End])</span>
                  <span>&#123;Decision&#125;</span>
                  <span>[/Input Output/]</span>
                  <span>[(Database)]</span>
                  <span>[[Subroutine]]</span>
                  <span>&#123;&#123;Preparation&#125;&#125;</span>
                  <span>((Connector))</span>
                </div>
              </div>
              <div>
                <p className="font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-1">
                  {t.connectorsHeading}
                </p>
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 font-mono-code text-[11px] text-[#111111] dark:text-[#F4F1EA]">
                  <span>A -&gt; B ({t.patternSolid})</span>
                  <span>A -- Yes --&gt; B</span>
                  <span>A -.-&gt; B ({t.patternDashed})</span>
                  <span>A ==&gt; B ({t.patternThick})</span>
                  <span>A &lt;-&gt; B ({t.arrowBoth})</span>
                  <span>A --- B ({t.arrowNone})</span>
                </div>
              </div>
              <div className="pt-1 border-t border-[#111111]/15 dark:border-[#F4F1EA]/20">
                <p className="font-extrabold text-[#111111] dark:text-[#F4F1EA] mb-0.5">
                  {t.smartTipsHeading}
                </p>
                <p className="text-[#111111]/80 dark:text-[#F4F1EA]/80 leading-snug">
                  {t.smartTipsBody}
                </p>
              </div>
            </>
          ) : (
            <div className="space-y-1">
              <p className="font-extrabold text-[#111111] dark:text-[#F4F1EA]">
                {t.outlineRulesHeading}
              </p>
              <p className="text-[#111111]/80 dark:text-[#F4F1EA]/80">
                {t.outlineRulesBody}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Editor Body with Line Numbers, Line Highlight, Live Syntax Highlighting, and Synced Textarea */}
      <div className="relative flex-1 flex min-h-0 overflow-hidden bg-white dark:bg-[#1C1C20]">
        {/* Line Numbers Gutter */}
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="w-11 shrink-0 py-3 bg-[#FFFDF7] dark:bg-[#16161A] border-r-2 border-[#111111]/15 dark:border-[#F4F1EA]/20 overflow-hidden select-none text-right pr-2.5 font-mono-code text-xs"
        >
          {lines.map((_, idx) => {
            const lineNum = idx + 1;
            const isErr = errorLines.has(lineNum);
            const isHighlighted = highlightedLine === lineNum;
            return (
              <div
                key={lineNum}
                style={{ height: `${LINE_HEIGHT_PX}px`, lineHeight: `${LINE_HEIGHT_PX}px` }}
                className={
                  isErr
                    ? 'text-[#111111] bg-[#FF7A59] font-bold -mr-2.5 pr-2.5'
                    : isHighlighted
                      ? 'text-[#111111] bg-[#C6F662] font-bold -mr-2.5 pr-2.5'
                      : 'text-[#111111]/45 dark:text-[#F4F1EA]/45'
                }
              >
                {lineNum}
              </div>
            );
          })}
        </div>

        {/* Highlight Backdrop + Syntax-Colored Pre + Transparent-Ink Textarea */}
        <div className="relative flex-1 min-w-0 h-full overflow-hidden">
          {/* Active/Error Line Row Backdrop */}
          <div
            ref={highlightOverlayRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 py-3 overflow-hidden"
          >
            {lines.map((_, idx) => {
              const lineNum = idx + 1;
              const isErr = errorLines.has(lineNum);
              const isHighlighted = highlightedLine === lineNum;
              return (
                <div
                  key={lineNum}
                  style={{ height: `${LINE_HEIGHT_PX}px` }}
                  className={
                    isErr
                      ? 'bg-[#FF7A59]/25'
                      : isHighlighted
                        ? 'bg-[#C6F662]/35 dark:bg-[#C6F662]/20'
                        : ''
                  }
                />
              );
            })}
          </div>

          {/* Live Syntax Highlighted Layer */}
          <pre
            ref={syntaxCodeRef}
            aria-hidden="true"
            style={{ lineHeight: `${LINE_HEIGHT_PX}px` }}
            className="pointer-events-none absolute inset-0 m-0 py-3 px-3.5 font-mono-code text-[13px] whitespace-pre overflow-hidden select-none"
          >
            {highlightedLines.map((spans, idx) => (
              <div key={idx} style={{ height: `${LINE_HEIGHT_PX}px` }}>
                {spans.map((sp, sIdx) => (
                  <span key={sIdx} className={getTokenClass(sp.type)}>
                    {sp.text}
                  </span>
                ))}
                {'\u200B'}
              </div>
            ))}
          </pre>

          {/* Interactive Textarea (transparent ink over highlighted layer, crisp caret) */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            aria-label={mode === 'mindmap' ? 'Mind map outline editor' : 'Flowchart syntax editor'}
            placeholder={
              mode === 'mindmap'
                ? 'Main Idea\n  Topic One\n    Detail A\n  Topic Two'
                : 'Start -> Input Data -> Valid?\nValid? -- Yes --> Save DB -> End'
            }
            style={{ lineHeight: `${LINE_HEIGHT_PX}px` }}
            className="relative z-10 w-full h-full py-3 px-3.5 bg-transparent text-transparent caret-[#111111] dark:caret-[#F4F1EA] placeholder:text-[#111111]/35 dark:placeholder:text-[#F4F1EA]/35 font-mono-code text-[13px] resize-none focus:outline-none whitespace-pre overflow-auto selection:bg-[#C6F662]/50"
          />
        </div>
      </div>

      {/* Syntax Diagnostics Error Bar */}
      {errors.length > 0 && (
        <div
          role="alert"
          className="border-t-2 border-[#111111] dark:border-[#F4F1EA] bg-[#FF7A59] text-[#111111] px-3.5 py-2 max-h-28 overflow-y-auto shrink-0"
        >
          <div className="flex items-center gap-1.5 text-xs font-extrabold mb-1">
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {errors.length}{' '}
              {errors.length === 1 ? t.syntaxIssueSingular : t.syntaxIssuePlural}
            </span>
          </div>
          <ul className="space-y-1">
            {errors.map((err, i) => (
              <li key={`${err.line}-${i}`}>
                <button
                  type="button"
                  onClick={() => jumpToLine(err.line)}
                  className="text-left text-xs font-semibold hover:underline cursor-pointer flex items-baseline gap-1.5"
                >
                  <span className="font-mono-code font-bold shrink-0">
                    {t.linePrefix} {err.line}:
                  </span>
                  <span>{err.message}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};
