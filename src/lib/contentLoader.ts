import rawCurriculum from '../content/curriculum.json';
import type { Chapter, Curriculum, CurriculumChapterMeta, Level, TrackId } from '../types/content';

const chapterModules = import.meta.glob<unknown>('../content/chapters/*.json', {
  eager: true,
  import: 'default',
});

const VALID_TRACKS = new Set<TrackId>([
  'grammar',
  'vocabulary',
  'speaking',
  'listening',
  'professional',
]);

const VALID_LEVELS = new Set<Level>(['A2', 'A2-B1', 'B1', 'B1+']);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isValidChapterMeta(value: unknown): value is CurriculumChapterMeta {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    value.id.trim().length > 0 &&
    typeof value.slug === 'string' &&
    typeof value.title === 'string' &&
    typeof value.subtitle === 'string' &&
    typeof value.level === 'string' &&
    VALID_LEVELS.has(value.level as Level) &&
    typeof value.track === 'string' &&
    VALID_TRACKS.has(value.track as TrackId) &&
    typeof value.durationMinutes === 'number' &&
    typeof value.published === 'boolean' &&
    typeof value.contentFile === 'string'
  );
}

export function validateChapter(raw: unknown): Chapter | null {
  if (!isRecord(raw)) return null;
  if (
    typeof raw.id !== 'string' ||
    typeof raw.title !== 'string' ||
    typeof raw.subtitle !== 'string' ||
    typeof raw.level !== 'string' ||
    !VALID_LEVELS.has(raw.level as Level) ||
    typeof raw.track !== 'string' ||
    !VALID_TRACKS.has(raw.track as TrackId) ||
    typeof raw.durationMinutes !== 'number' ||
    !isStringArray(raw.learningObjectives) ||
    !Array.isArray(raw.sections) ||
    !isStringArray(raw.completionChecklist)
  ) {
    return null;
  }

  for (const section of raw.sections) {
    if (!isRecord(section)) return null;
    if (
      typeof section.id !== 'string' ||
      typeof section.type !== 'string' ||
      typeof section.title !== 'string'
    ) {
      return null;
    }
  }

  return raw as unknown as Chapter;
}

export function getCurriculum(): Curriculum {
  if (!isRecord(rawCurriculum) || !Array.isArray(rawCurriculum.chapters)) {
    return {
      version: 1,
      courseTitle: 'DeutschWerk',
      description: 'Curriculum data could not be loaded.',
      chapters: [],
    };
  }

  const validChapters = rawCurriculum.chapters.filter(isValidChapterMeta);

  return {
    version: typeof rawCurriculum.version === 'number' ? rawCurriculum.version : 1,
    courseTitle:
      typeof rawCurriculum.courseTitle === 'string'
        ? rawCurriculum.courseTitle
        : 'DeutschWerk',
    description:
      typeof rawCurriculum.description === 'string'
        ? rawCurriculum.description
        : undefined,
    chapters: validChapters,
  };
}

export function getChapterMeta(chapterId: string): CurriculumChapterMeta | undefined {
  return getCurriculum().chapters.find((chapter) => chapter.id === chapterId);
}

export type ChapterLoadResult =
  | { ok: true; meta: CurriculumChapterMeta; chapter: Chapter }
  | {
      ok: false;
      reason: 'not_found' | 'unpublished' | 'missing_file' | 'invalid';
      message: string;
      meta?: CurriculumChapterMeta;
    };

export function loadChapter(chapterId: string): ChapterLoadResult {
  const meta = getChapterMeta(chapterId);

  if (!meta) {
    return {
      ok: false,
      reason: 'not_found',
      message: `Chapter "${chapterId}" was not found in the curriculum.`,
    };
  }

  if (!meta.published) {
    return {
      ok: false,
      reason: 'unpublished',
      message: `Chapter "${meta.title}" is planned in the curriculum but not published yet.`,
      meta,
    };
  }

  const modulePath = `../content/chapters/${meta.contentFile}`;
  const rawChapter = chapterModules[modulePath];

  if (!rawChapter) {
    return {
      ok: false,
      reason: 'missing_file',
      message: `Content file "${meta.contentFile}" could not be found.`,
      meta,
    };
  }

  const validated = validateChapter(rawChapter);
  if (!validated) {
    return {
      ok: false,
      reason: 'invalid',
      message: `Content file "${meta.contentFile}" is malformed and cannot be rendered.`,
      meta,
    };
  }

  return { ok: true, meta, chapter: validated };
}
