import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  Clock,
  PanelLeft,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChapterSidebar } from '../components/ChapterSidebar';
import { LessonSection } from '../components/LessonSection';
import { useProgress } from '../hooks/useProgress';
import { getCurriculum, loadChapter } from '../lib/contentLoader';
import { TRACK_BADGE_STYLES, TRACK_LABELS, type Exercise } from '../types/content';

export function ChapterPage() {
  const { chapterId = '' } = useParams();
  const curriculum = getCurriculum();
  const result = loadChapter(chapterId);
  const { isCompleted, toggleComplete } = useProgress();

  const [activeSectionIndex, setActiveSectionIndex] = useState(0);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [objectivesOpen, setObjectivesOpen] = useState(true);

  useEffect(() => {
    setActiveSectionIndex(0);
    setObjectivesOpen(true);
    setMobileNavOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapterId]);

  const exercisesById = useMemo(() => {
    const map = new Map<string, Exercise>();
    if (result.ok && result.chapter.exercises) {
      for (const exercise of result.chapter.exercises) {
        map.set(exercise.id, exercise);
      }
    }
    return map;
  }, [result]);

  if (!result.ok) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 rounded-xl border border-stone-200 bg-white p-6">
        <h1 className="text-xl font-semibold text-stone-900">Chapter unavailable</h1>
        <p className="text-sm text-stone-600">{result.message}</p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to dashboard
        </Link>
      </div>
    );
  }

  const { chapter } = result;
  const completed = isCompleted(chapter.id);
  const totalSections = chapter.sections.length;
  const safeIndex = Math.min(activeSectionIndex, Math.max(0, totalSections - 1));
  const currentSection = chapter.sections[safeIndex];
  const previousSection = safeIndex > 0 ? chapter.sections[safeIndex - 1] : null;
  const nextSection =
    safeIndex < totalSections - 1 ? chapter.sections[safeIndex + 1] : null;
  const stepPercent =
    totalSections === 0 ? 0 : Math.round(((safeIndex + 1) / totalSections) * 100);
  const hasReviewSection = chapter.sections.some((s) => s.type === 'review');

  function goToSection(index: number) {
    setActiveSectionIndex(index);
    if (index > 0) {
      setObjectivesOpen(false);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
      <ChapterSidebar
        chapters={curriculum.chapters}
        activeChapterId={chapter.id}
        sections={chapter.sections}
        activeSectionIndex={safeIndex}
        isCompleted={isCompleted}
        onSelectSection={goToSection}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
      />

      <article className="min-w-0 flex-1 space-y-6">
        {/* Mobile chapter & section drawer trigger + step counter */}
        <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-3 py-2.5 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-100"
          >
            <PanelLeft className="h-4 w-4 text-stone-600" aria-hidden="true" />
            <span>Chapters &amp; Sections</span>
          </button>

          <span className="text-xs font-medium text-stone-500">
            Page {safeIndex + 1} of {totalSections}
          </span>
        </div>

        {/* Compact chapter header */}
        <header className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-stone-600">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                {chapter.level}
              </span>
              <span
                className={`rounded-md border px-2 py-0.5 font-medium ${TRACK_BADGE_STYLES[chapter.track]}`}
              >
                {TRACK_LABELS[chapter.track]}
              </span>
              <span className="inline-flex items-center gap-1 text-stone-500">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />~
                {chapter.durationMinutes} min
              </span>
            </div>

            {completed ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Completed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600">
                <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                Not started
              </span>
            )}
          </div>

          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">
              {chapter.title}
            </h1>
            <p className="text-sm text-stone-600">{chapter.subtitle}</p>
          </div>

          {/* Slim page-progress bar */}
          {totalSections > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs text-stone-500">
                <span>
                  Section {safeIndex + 1} of {totalSections}
                </span>
                <span>{stepPercent}% through chapter</span>
              </div>
              <div
                className="h-1.5 w-full overflow-hidden rounded-full bg-stone-100"
                role="progressbar"
                aria-label="Chapter reading position"
                aria-valuenow={stepPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    stepPercent === 100 ? 'bg-emerald-600' : 'bg-indigo-600'
                  }`}
                  style={{ width: `${stepPercent}%` }}
                />
              </div>
            </div>
          )}

          {/* Collapsible learning objectives */}
          {chapter.learningObjectives.length > 0 && (
            <div className="rounded-lg border border-indigo-100 bg-indigo-50/40 px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => setObjectivesOpen((prev) => !prev)}
                aria-expanded={objectivesOpen}
                className="flex w-full items-center justify-between text-left text-xs font-semibold uppercase tracking-wide text-indigo-700 hover:text-indigo-900"
              >
                <span>Learning objectives ({chapter.learningObjectives.length})</span>
                {objectivesOpen ? (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              {objectivesOpen && (
                <ul className="mt-2.5 list-disc space-y-1 pl-5 text-sm text-stone-700">
                  {chapter.learningObjectives.map((objective, index) => (
                    <li key={index}>{objective}</li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </header>

        {/* Focused single-section page */}
        {currentSection && (
          <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6">
            <LessonSection
              key={currentSection.id}
              section={currentSection}
              exercisesById={exercisesById}
              chapterCompleted={completed}
              onToggleComplete={() => toggleComplete(chapter.id)}
            />
          </div>
        )}

        {!hasReviewSection && safeIndex === totalSections - 1 && (
          <section className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-sm text-stone-700">
              {completed
                ? 'This chapter is marked complete.'
                : 'Mark this chapter complete when you are ready.'}
            </span>
            <button
              type="button"
              onClick={() => toggleComplete(chapter.id)}
              className={
                completed
                  ? 'min-h-[42px] rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100'
                  : 'min-h-[42px] rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800'
              }
            >
              {completed ? 'Unmark completion' : 'Mark chapter complete'}
            </button>
          </section>
        )}

        {/* Modern page-by-page Previous / Next footer */}
        <nav
          aria-label="Section pagination"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        >
          {previousSection ? (
            <button
              type="button"
              onClick={() => goToSection(safeIndex - 1)}
              className="group flex min-h-[60px] items-center gap-3 rounded-xl border border-stone-200 bg-white px-4 py-3 text-left transition-colors hover:border-stone-400 hover:bg-stone-50"
            >
              <ChevronLeft
                className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-hover:-translate-x-0.5 group-hover:text-stone-700"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
                  Previous
                </p>
                <p className="truncate text-sm font-medium text-stone-800">
                  {previousSection.title}
                </p>
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextSection ? (
            <button
              type="button"
              onClick={() => goToSection(safeIndex + 1)}
              className="group flex min-h-[60px] items-center justify-between gap-3 rounded-xl bg-indigo-600 px-4 py-3 text-left text-white transition-colors hover:bg-indigo-700"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-indigo-200">
                  Next section
                </p>
                <p className="truncate text-sm font-medium text-white">
                  {nextSection.title}
                </p>
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-indigo-200 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
                aria-hidden="true"
              />
            </button>
          ) : (
            <Link
              to="/"
              className="group flex min-h-[60px] items-center justify-between gap-3 rounded-xl border border-stone-300 bg-white px-4 py-3 text-left transition-colors hover:border-stone-400 hover:bg-stone-50"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
                  End of chapter
                </p>
                <p className="truncate text-sm font-medium text-stone-900">
                  Return to dashboard
                </p>
              </div>
              <ChevronRight
                className="h-4 w-4 shrink-0 text-stone-400 transition-transform group-hover:translate-x-0.5 group-hover:text-stone-700"
                aria-hidden="true"
              />
            </Link>
          )}
        </nav>
      </article>
    </div>
  );
}
