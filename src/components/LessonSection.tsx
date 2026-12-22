import { CheckCircle2, ChevronLeft, ChevronRight, Circle } from 'lucide-react';
import { useState } from 'react';
import type { Exercise, LessonSection as LessonSectionType } from '../types/content';
import { ContentBlocks } from './ContentBlocks';
import { ExerciseRenderer } from './ExerciseRenderer';
import { SpeakingTask } from './SpeakingTask';

interface LessonSectionProps {
  section: LessonSectionType;
  exercisesById: Map<string, Exercise>;
  chapterCompleted: boolean;
  onToggleComplete: () => void;
}

const SECTION_BADGE: Record<
  LessonSectionType['type'],
  { label: string; className: string }
> = {
  concept: {
    label: 'Concept',
    className: 'bg-indigo-50 text-indigo-700 border-indigo-200/80',
  },
  examples: {
    label: 'Examples',
    className: 'bg-sky-50 text-sky-800 border-sky-200/80',
  },
  practice: {
    label: 'Guided practice',
    className: 'bg-violet-50 text-violet-800 border-violet-200/80',
  },
  application: {
    label: 'Application',
    className: 'bg-amber-50 text-amber-800 border-amber-200/80',
  },
  speaking: {
    label: 'Speaking challenge',
    className: 'bg-teal-50 text-teal-800 border-teal-200/80',
  },
  review: {
    label: 'Review & completion',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
  },
};

function PracticeSectionBody({
  exerciseIds,
  exercisesById,
}: {
  exerciseIds: string[];
  exercisesById: Map<string, Exercise>;
}) {
  const [viewMode, setViewMode] = useState<'step' | 'all'>('step');
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);

  const safeIndex = Math.min(activeExerciseIndex, Math.max(0, exerciseIds.length - 1));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2">
        <span className="text-xs font-medium text-stone-600">
          {viewMode === 'step'
            ? `Exercise ${safeIndex + 1} of ${exerciseIds.length}`
            : `${exerciseIds.length} exercises`}
        </span>

        <div
          role="group"
          aria-label="Exercise view mode"
          className="inline-flex rounded-md border border-stone-200 bg-white p-0.5 text-xs"
        >
          <button
            type="button"
            onClick={() => setViewMode('step')}
            className={`rounded px-2.5 py-1 font-medium transition-colors ${
              viewMode === 'step'
                ? 'bg-violet-600 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            One by one
          </button>
          <button
            type="button"
            onClick={() => setViewMode('all')}
            className={`rounded px-2.5 py-1 font-medium transition-colors ${
              viewMode === 'all'
                ? 'bg-violet-600 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Show all
          </button>
        </div>
      </div>

      {/* Keep all ExerciseRenderer instances mounted so session answers survive stepping */}
      <div className="space-y-4">
        {exerciseIds.map((id, index) => {
          const isVisible = viewMode === 'all' || index === safeIndex;
          const exercise = exercisesById.get(id);

          return (
            <div key={id} className={isVisible ? 'block' : 'hidden'}>
              {exercise ? (
                <ExerciseRenderer exercise={exercise} index={index} />
              ) : (
                <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                  Exercise &ldquo;{id}&rdquo; is referenced in this section but missing from
                  the chapter data.
                </div>
              )}
            </div>
          );
        })}
      </div>

      {viewMode === 'step' && exerciseIds.length > 1 && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => setActiveExerciseIndex((prev) => Math.max(0, prev - 1))}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous exercise
          </button>

          <div className="hidden items-center gap-1 sm:flex" aria-label="Jump to exercise">
            {exerciseIds.map((id, index) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveExerciseIndex(index)}
                aria-label={`Exercise ${index + 1}`}
                aria-current={index === safeIndex ? 'step' : undefined}
                className={`h-7 w-7 rounded-md text-xs font-medium transition-colors ${
                  index === safeIndex
                    ? 'bg-violet-600 text-white'
                    : 'border border-stone-200 bg-white text-stone-600 hover:border-violet-300 hover:bg-violet-50'
                }`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            disabled={safeIndex === exerciseIds.length - 1}
            onClick={() =>
              setActiveExerciseIndex((prev) => Math.min(exerciseIds.length - 1, prev + 1))
            }
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next exercise
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

export function LessonSection({
  section,
  exercisesById,
  chapterCompleted,
  onToggleComplete,
}: LessonSectionProps) {
  const [checkedReview, setCheckedReview] = useState<Record<number, boolean>>({});

  function toggleReviewItem(index: number) {
    setCheckedReview((prev) => ({ ...prev, [index]: !prev[index] }));
  }

  const badge = SECTION_BADGE[section.type];

  return (
    <section
      id={section.id}
      aria-labelledby={`heading-${section.id}`}
      className="space-y-5"
    >
      <div className="space-y-1.5">
        <span
          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${badge.className}`}
        >
          {badge.label}
        </span>
        <h2
          id={`heading-${section.id}`}
          className="text-xl font-semibold tracking-tight text-stone-900"
        >
          {section.title}
        </h2>
      </div>

      {section.type === 'concept' && <ContentBlocks blocks={section.blocks} />}

      {section.type === 'application' && <ContentBlocks blocks={section.blocks} />}

      {section.type === 'examples' && (
        <div className="space-y-2.5">
          {section.examples.map((example, index) => (
            <div
              key={index}
              className="rounded-lg border border-stone-200 border-l-4 border-l-sky-400 bg-sky-50/20 px-4 py-3 space-y-1"
            >
              <p className="text-base font-medium text-stone-900">{example.german}</p>
              {example.translation && (
                <p className="text-sm text-stone-600">{example.translation}</p>
              )}
              {example.note && (
                <p className="text-xs text-stone-500">{example.note}</p>
              )}
            </div>
          ))}
        </div>
      )}

      {section.type === 'practice' && (
        <PracticeSectionBody
          exerciseIds={section.exerciseIds}
          exercisesById={exercisesById}
        />
      )}

      {section.type === 'speaking' && <SpeakingTask prompt={section.prompt} />}

      {section.type === 'review' && (
        <div className="space-y-5 rounded-lg border border-stone-200 bg-white p-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
              Completion checklist (session-only)
            </p>
            <ul className="space-y-2.5">
              {section.checklist.map((item, index) => (
                <li key={index}>
                  <label className="flex cursor-pointer items-start gap-2.5 text-sm text-stone-700">
                    <input
                      type="checkbox"
                      checked={Boolean(checkedReview[index])}
                      onChange={() => toggleReviewItem(index)}
                      className="mt-0.5 h-4 w-4 rounded accent-emerald-600"
                    />
                    <span>{item}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-3 border-t border-stone-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-stone-600">
              {chapterCompleted ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  Chapter marked complete in this browser.
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-stone-600">
                  <Circle className="h-4 w-4" aria-hidden="true" />
                  Mark complete manually when you feel ready.
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleComplete}
              className={
                chapterCompleted
                  ? 'min-h-[42px] rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100'
                  : 'min-h-[42px] rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700'
              }
            >
              {chapterCompleted ? 'Unmark completion' : 'Mark chapter complete'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
