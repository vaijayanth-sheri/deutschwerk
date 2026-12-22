import { CheckCircle2, Circle, Lock, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import type { CurriculumChapterMeta, LessonSection } from '../types/content';

interface ChapterSidebarProps {
  chapters: CurriculumChapterMeta[];
  activeChapterId: string;
  sections: LessonSection[];
  activeSectionIndex: number;
  isCompleted: (chapterId: string) => boolean;
  onSelectSection: (index: number) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function SidebarContent({
  chapters,
  activeChapterId,
  sections,
  activeSectionIndex,
  isCompleted,
  onSelectSection,
  onNavigate,
}: Omit<ChapterSidebarProps, 'mobileOpen' | 'onCloseMobile'> & {
  onNavigate?: () => void;
}) {
  return (
    <div className="space-y-6">
      {sections.length > 0 && (
        <div className="space-y-2">
          <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
            In this chapter
          </p>
          <ol className="space-y-1">
            {sections.map((section, index) => {
              const isActive = index === activeSectionIndex;
              return (
                <li key={section.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectSection(index);
                      onNavigate?.();
                    }}
                    aria-current={isActive ? 'step' : undefined}
                    className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-stone-700 hover:bg-indigo-50/60 hover:text-indigo-950'
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-stone-100 text-stone-600'
                      }`}
                    >
                      {index + 1}
                    </span>
                    <span className="truncate">{section.title.replace(/^\d+\.\s*/, '')}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      <div className="space-y-2 border-t border-stone-200 pt-5">
        <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500">
          Chapters
        </p>
        <ol className="space-y-1">
          {chapters.map((chapter, index) => {
            const isCurrent = chapter.id === activeChapterId;
            const completed = isCompleted(chapter.id);
            const num = String(index + 1).padStart(2, '0');

            if (!chapter.published) {
              return (
                <li
                  key={chapter.id}
                  className="flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs text-stone-400"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-[11px]">{num}</span>
                    <span className="truncate">{chapter.title}</span>
                  </span>
                  <Lock className="h-3 w-3 shrink-0 text-stone-300" aria-hidden="true" />
                </li>
              );
            }

            return (
              <li key={chapter.id}>
                <Link
                  to={`/chapter/${chapter.id}`}
                  onClick={onNavigate}
                  aria-current={isCurrent ? 'page' : undefined}
                  className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                    isCurrent
                      ? 'bg-indigo-50 text-indigo-950 ring-1 ring-inset ring-indigo-200/80'
                      : 'text-stone-700 hover:bg-stone-100 hover:text-stone-900'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-[11px] text-stone-500">{num}</span>
                    <span className="truncate">{chapter.title}</span>
                  </span>
                  {completed ? (
                    <CheckCircle2
                      className="h-3.5 w-3.5 shrink-0 text-emerald-700"
                      aria-label="Completed"
                    />
                  ) : (
                    <Circle
                      className="h-3.5 w-3.5 shrink-0 text-stone-300"
                      aria-label="Not started"
                    />
                  )}
                </Link>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export function ChapterSidebar(props: ChapterSidebarProps) {
  const { mobileOpen, onCloseMobile } = props;

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onCloseMobile();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop persistent left sidebar */}
      <aside
        aria-label="Chapter navigation"
        className="hidden lg:block lg:w-64 lg:shrink-0"
      >
        <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-xl border border-stone-200 bg-white p-3.5">
          <SidebarContent {...props} />
        </div>
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Chapter and section navigation"
        >
          <div
            className="fixed inset-0 bg-stone-950/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="fixed inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
              <span className="text-sm font-semibold text-stone-900">Navigation</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-3.5">
              <SidebarContent {...props} onNavigate={onCloseMobile} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
