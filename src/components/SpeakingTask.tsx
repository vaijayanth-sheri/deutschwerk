import { Check, Clock, Copy, MessageSquare } from 'lucide-react';
import { useState } from 'react';
import type { SpeakingPrompt } from '../types/content';

interface SpeakingTaskProps {
  prompt: SpeakingPrompt;
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds} sec`;
  const mins = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem === 0 ? `${mins} min` : `${mins} min ${rem} sec`;
}

export function SpeakingTask({ prompt }: SpeakingTaskProps) {
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [copied, setCopied] = useState(false);

  function toggleItem(index: number) {
    setCheckedItems((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  async function handleCopyPrompt() {
    if (!prompt.chatGPTPrompt) return;
    try {
      await navigator.clipboard.writeText(prompt.chatGPTPrompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="space-y-5 rounded-xl border border-teal-200/80 bg-white p-5">
      <div className="space-y-1.5 rounded-lg bg-teal-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-teal-950">{prompt.title}</h3>
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-teal-800">
            {prompt.preparationSeconds !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Prep: {formatDuration(prompt.preparationSeconds)}
              </span>
            )}
            {prompt.speakingSeconds !== undefined && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Speak: {formatDuration(prompt.speakingSeconds)}
              </span>
            )}
          </div>
        </div>
        <p className="text-sm leading-relaxed text-stone-700">{prompt.scenario}</p>
      </div>

      <div className="space-y-2">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
          Instructions
        </h4>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm leading-relaxed text-stone-700">
          {prompt.instructions.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      </div>

      <div className="space-y-2 border-t border-stone-100 pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500">
            Self-assessment (this session only)
          </h4>
          <span className="text-xs text-stone-400">Not recorded or graded automatically</span>
        </div>
        <ul className="space-y-2">
          {prompt.selfAssessment.map((criterion, index) => (
            <li key={index}>
              <label className="flex cursor-pointer items-start gap-2.5 text-sm text-stone-700">
                <input
                  type="checkbox"
                  checked={Boolean(checkedItems[index])}
                  onChange={() => toggleItem(index)}
                  className="mt-0.5 h-4 w-4 rounded accent-teal-600"
                />
                <span>{criterion}</span>
              </label>
            </li>
          ))}
        </ul>
      </div>

      {prompt.chatGPTPrompt && (
        <div className="space-y-2.5 border-t border-stone-100 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
              <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
              Optional ChatGPT conversation prompt
            </h4>
            <button
              type="button"
              onClick={handleCopyPrompt}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50/70 px-3 py-1.5 text-xs font-medium text-indigo-800 hover:bg-indigo-100/80"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy prompt</span>
                </>
              )}
            </button>
          </div>
          <p className="rounded-lg border border-indigo-100 bg-indigo-50/35 p-3.5 text-xs leading-relaxed text-stone-700">
            {prompt.chatGPTPrompt}
          </p>
        </div>
      )}
    </div>
  );
}
