import { CheckCircle2, Info, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState, type FormEvent } from 'react';
import {
  validateErrorCorrection,
  validateFillBlank,
  validateMultipleChoice,
  validateSentenceOrder,
  validateTranslation,
  type ValidationResult,
} from '../lib/validation';
import type {
  ErrorCorrectionExercise,
  Exercise,
  FillBlankExercise,
  MultipleChoiceExercise,
  SentenceOrderExercise,
  SentenceOrderToken,
  TranslationExercise,
} from '../types/content';

interface ExerciseRendererProps {
  exercise: Exercise;
  index: number;
}

const TYPE_LABELS: Record<Exercise['type'], string> = {
  multiple_choice: 'Multiple choice',
  fill_blank: 'Fill in the blank',
  sentence_order: 'Sentence ordering',
  error_correction: 'Error correction',
  translation: 'Translation',
};

function FeedbackBox({ result }: { result: ValidationResult }) {
  const styles =
    result.status === 'correct'
      ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
      : result.status === 'unmatched'
        ? 'border-amber-300 bg-amber-50 text-amber-950'
        : 'border-rose-300 bg-rose-50 text-rose-950';

  const Icon =
    result.status === 'correct'
      ? CheckCircle2
      : result.status === 'unmatched'
        ? Info
        : XCircle;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`mt-3 rounded-md border px-3.5 py-3 text-sm ${styles}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <div className="space-y-1">
          <p className="font-semibold">{result.feedbackTitle}</p>
          {result.modelAnswer && (
            <p className="text-sm">
              <span className="font-medium">Model answer:</span> {result.modelAnswer}
            </p>
          )}
          <p className="leading-relaxed">{result.explanation}</p>
        </div>
      </div>
    </div>
  );
}

function MultipleChoiceView({ exercise }: { exercise: MultipleChoiceExercise }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [result, setResult] = useState<ValidationResult | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!selectedId) return;
    setResult(validateMultipleChoice(exercise, selectedId));
  }

  function handleReset() {
    setSelectedId(null);
    setResult(null);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <fieldset className="space-y-2">
        <legend className="sr-only">{exercise.prompt}</legend>
        {exercise.options.map((option) => {
          const checked = selectedId === option.id;
          return (
            <label
              key={option.id}
              className={`flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm transition-colors ${
                checked
                  ? 'border-indigo-500 bg-indigo-50/50 text-stone-900'
                  : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50'
              }`}
            >
              <input
                type="radio"
                name={`mc-${exercise.id}`}
                value={option.id}
                checked={checked}
                onChange={() => {
                  setSelectedId(option.id);
                  if (result) setResult(null);
                }}
                className="mt-0.5 h-4 w-4 accent-indigo-600"
              />
              <span>{option.text}</span>
            </label>
          );
        })}
      </fieldset>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={!selectedId}
          className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Check answer
        </button>
        {(selectedId || result) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Try again
          </button>
        )}
      </div>

      {result && <FeedbackBox result={result} />}
    </form>
  );
}

function TextExerciseView({
  exercise,
  onValidate,
  placeholder,
  sourceSentence,
}: {
  exercise: FillBlankExercise | ErrorCorrectionExercise | TranslationExercise;
  onValidate: (value: string) => ValidationResult;
  placeholder: string;
  sourceSentence?: string;
}) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<ValidationResult | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!value.trim()) return;
    setResult(onValidate(value));
  }

  function handleReset() {
    setValue('');
    setResult(null);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {sourceSentence && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/60 px-3.5 py-2.5 text-sm text-stone-800">
          <span className="text-xs font-semibold uppercase tracking-wide text-amber-800">
            Sentence to correct:{' '}
          </span>
          <span className="font-medium text-stone-900">{sourceSentence}</span>
        </div>
      )}

      <div>
        <label htmlFor={`input-${exercise.id}`} className="sr-only">
          Your answer
        </label>
        <input
          id={`input-${exercise.id}`}
          type="text"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            if (result) setResult(null);
          }}
          placeholder={placeholder}
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus:border-stone-900"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={!value.trim()}
          className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Check answer
        </button>
        {(value || result) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Try again
          </button>
        )}
      </div>

      {result && <FeedbackBox result={result} />}
    </form>
  );
}

/**
 * Deterministic scramble so sentence-order tokens do not start in the solved order.
 */
function scrambleTokens(tokens: SentenceOrderToken[], seed: string): SentenceOrderToken[] {
  if (tokens.length <= 1) return tokens;

  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }

  const copy = [...tokens];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    hash = (hash * 1664525 + 1013904223) | 0;
    const j = Math.abs(hash) % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }

  const unchanged = copy.every((token, index) => token.id === tokens[index]?.id);
  if (unchanged && copy.length > 1) {
    const first = copy.shift();
    if (first) copy.push(first);
  }
  return copy;
}

function SentenceOrderView({ exercise }: { exercise: SentenceOrderExercise }) {
  const initialOrder = useMemo(
    () => scrambleTokens(exercise.tokens, exercise.id),
    [exercise.tokens, exercise.id],
  );
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [result, setResult] = useState<ValidationResult | null>(null);

  const tokenMap = useMemo(
    () => new Map(exercise.tokens.map((t) => [t.id, t])),
    [exercise.tokens],
  );

  const availableTokens = initialOrder.filter((t) => !selectedIds.includes(t.id));

  function addToken(id: string) {
    setSelectedIds((prev) => [...prev, id]);
    if (result) setResult(null);
  }

  function removeToken(id: string) {
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    if (result) setResult(null);
  }

  function handleCheck() {
    if (selectedIds.length !== exercise.tokens.length) return;
    setResult(validateSentenceOrder(exercise, selectedIds));
  }

  function handleReset() {
    setSelectedIds([]);
    setResult(null);
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <p className="text-xs font-medium text-stone-500">
          Your sentence (click a word to remove it):
        </p>
        <div
          aria-label="Selected sentence order"
          className="flex min-h-[46px] flex-wrap items-center gap-2 rounded-md border border-dashed border-stone-300 bg-stone-50 p-2.5"
        >
          {selectedIds.length === 0 ? (
            <span className="text-xs text-stone-400">
              Select the elements below in the right order.
            </span>
          ) : (
            selectedIds.map((id) => {
              const token = tokenMap.get(id);
              if (!token) return null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => removeToken(id)}
                  className="min-h-[38px] rounded-lg border border-indigo-600 bg-indigo-600 px-3 py-1.5 text-sm text-white hover:bg-indigo-700"
                >
                  {token.text}
                </button>
              );
            })
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <p className="text-xs font-medium text-stone-500">Available elements:</p>
        <div className="flex flex-wrap gap-2">
          {availableTokens.map((token) => (
            <button
              key={token.id}
              type="button"
              onClick={() => addToken(token.id)}
              className="min-h-[38px] rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-800 hover:border-indigo-400 hover:bg-indigo-50/40"
            >
              {token.text}
            </button>
          ))}
          {availableTokens.length === 0 && (
            <span className="text-xs text-stone-500">All elements placed.</span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCheck}
          disabled={selectedIds.length !== exercise.tokens.length}
          className="min-h-[40px] rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Check answer
        </button>
        {(selectedIds.length > 0 || result) && (
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      {result && <FeedbackBox result={result} />}
    </div>
  );
}

export function ExerciseRenderer({ exercise, index }: ExerciseRendererProps) {
  return (
    <div className="rounded-md border border-stone-200 bg-white p-4 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="inline-flex items-center rounded-md bg-violet-50 px-2 py-0.5 text-xs font-semibold text-violet-700 ring-1 ring-inset ring-violet-200/70">
          Exercise {index + 1} · {TYPE_LABELS[exercise.type]}
        </span>
      </div>

      <p className="text-sm font-medium text-stone-900">{exercise.prompt}</p>

      {exercise.type === 'multiple_choice' && (
        <MultipleChoiceView exercise={exercise} />
      )}
      {exercise.type === 'fill_blank' && (
        <TextExerciseView
          exercise={exercise}
          placeholder="Type the missing word or phrase..."
          onValidate={(val) => validateFillBlank(exercise, val)}
        />
      )}
      {exercise.type === 'sentence_order' && (
        <SentenceOrderView exercise={exercise} />
      )}
      {exercise.type === 'error_correction' && (
        <TextExerciseView
          exercise={exercise}
          sourceSentence={exercise.sourceSentence}
          placeholder="Type the corrected German sentence..."
          onValidate={(val) => validateErrorCorrection(exercise, val)}
        />
      )}
      {exercise.type === 'translation' && (
        <TextExerciseView
          exercise={exercise}
          placeholder="Type your German translation..."
          onValidate={(val) => validateTranslation(exercise, val)}
        />
      )}
    </div>
  );
}
