import { ArrowRight, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChapterCard } from '../components/ChapterCard';
import { ProgressBar } from '../components/ProgressBar';
import { useProgress } from '../hooks/useProgress';
import { getCurriculum } from '../lib/contentLoader';
import {
  calculateOverallProgress,
  calculateTrackProgress,
  getNextIncompleteChapter,
} from '../lib/progress';

export function DashboardPage() {
  const curriculum = getCurriculum();
  const { completedIds, isCompleted, resetProgress } = useProgress();
  const [confirmingReset, setConfirmingReset] = useState(false);

  const overall = calculateOverallProgress(curriculum.chapters, completedIds);
  const trackProgress = calculateTrackProgress(curriculum.chapters, completedIds);
  const nextChapter = getNextIncompleteChapter(curriculum.chapters, completedIds);

  function handleConfirmReset() {
    resetProgress();
    setConfirmingReset(false);
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4 border-b border-stone-200 pb-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">
            {curriculum.courseTitle}
          </h1>
          {curriculum.description && (
            <p className="max-w-2xl text-sm text-stone-600">
              {curriculum.description} Aim for ~40 minutes per chapter and complete each
              speaking challenge aloud.
            </p>
          )}
        </div>

        {nextChapter ? (
          <div className="flex flex-col gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                Up next
              </p>
              <p className="text-sm font-semibold text-stone-900">
                {nextChapter.title} — {nextChapter.subtitle}
              </p>
              <p className="text-xs text-stone-600">
                {nextChapter.level} · ~{nextChapter.durationMinutes} min
              </p>
            </div>
            <Link
              to={`/chapter/${nextChapter.id}`}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              <span>Start chapter</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        ) : overall.publishedCount > 0 ? (
          <div className="rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            All published chapters are marked complete. You can revisit and practise any
            chapter below.
          </div>
        ) : null}
      </section>

      <section aria-label="Course progress" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
            Progress
          </h2>
          <p className="text-xs text-stone-500">
            {overall.publishedCount} of {overall.totalCount} roadmap chapters published
          </p>
        </div>

        <div className="space-y-4 rounded-md border border-stone-200 bg-white p-4">
          <ProgressBar
            label="Overall course"
            percent={overall.percent}
            summary={`${overall.completedCount} of ${overall.publishedCount} published chapters`}
          />

          {trackProgress.length > 0 && (
            <div className="space-y-3 border-t border-stone-100 pt-4">
              <h3 className="text-xs font-medium uppercase tracking-wide text-stone-500">
                Active tracks
              </h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {trackProgress.map((item) => (
                  <ProgressBar
                    key={item.track}
                    label={item.label}
                    percent={item.percent}
                    summary={`${item.completedCount}/${item.publishedCount}`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section aria-label="Curriculum chapters" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-stone-500">
            Curriculum ({curriculum.chapters.length} chapters)
          </h2>
          <p className="text-xs text-stone-500">Fixed A2–B1 sequence</p>
        </div>

        <ol className="divide-y divide-stone-200 rounded-md border border-stone-200 bg-white">
          {curriculum.chapters.map((chapter, index) => (
            <ChapterCard
              key={chapter.id}
              chapter={chapter}
              index={index}
              completed={isCompleted(chapter.id)}
            />
          ))}
        </ol>
      </section>

      {completedIds.length > 0 && (
        <section
          aria-label="Reset progress"
          className="border-t border-stone-200 pt-6"
        >
          {!confirmingReset ? (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 hover:text-stone-900"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset local completion data</span>
            </button>
          ) : (
            <div className="flex flex-col gap-3 rounded-md border border-amber-300 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-amber-950">
                Clear all saved chapter completions in this browser? This cannot be
                undone.
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="rounded-md bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
