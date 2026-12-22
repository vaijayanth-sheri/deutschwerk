import { ArrowRight, CheckCircle2, Circle, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  TRACK_BADGE_STYLES,
  TRACK_LABELS,
  type CurriculumChapterMeta,
} from '../types/content';

interface ChapterCardProps {
  chapter: CurriculumChapterMeta;
  index: number;
  completed: boolean;
}

export function ChapterCard({ chapter, index, completed }: ChapterCardProps) {
  const numberLabel = String(index + 1).padStart(2, '0');

  return (
    <li className="flex flex-col gap-3 px-4 py-4 transition-colors hover:bg-stone-50/70 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-stone-400">{numberLabel}</span>
          <h3 className="text-sm font-semibold text-stone-900">{chapter.title}</h3>
          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-700">
            {chapter.level}
          </span>
          <span
            className={`rounded-md border px-1.5 py-0.5 text-xs font-medium ${TRACK_BADGE_STYLES[chapter.track]}`}
          >
            {TRACK_LABELS[chapter.track]}
          </span>
        </div>

        <p className="text-sm text-stone-600">{chapter.subtitle}</p>

        <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            ~{chapter.durationMinutes} min
          </span>

          {chapter.published ? (
            completed ? (
              <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Completed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-stone-600">
                <Circle className="h-3.5 w-3.5 text-stone-400" aria-hidden="true" />
                Not started
              </span>
            )
          ) : (
            <span className="text-stone-400">Planned</span>
          )}
        </div>
      </div>

      <div className="shrink-0">
        {chapter.published ? (
          <Link
            to={`/chapter/${chapter.id}`}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors ${
              completed
                ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 hover:bg-emerald-100/70'
                : 'border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:bg-indigo-100/80'
            }`}
          >
            <span>{completed ? 'Review chapter' : 'Open chapter'}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <span className="inline-block rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-400">
            Not published yet
          </span>
        )}
      </div>
    </li>
  );
}
