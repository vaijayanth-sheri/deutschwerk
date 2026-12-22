import {
  TRACK_LABELS,
  type CurriculumChapterMeta,
  type TrackId,
} from '../types/content';

export const PROGRESS_STORAGE_KEY = 'deutschwerk.progress.v1';

interface StoredProgress {
  completedChapterIds: string[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

export function readCompletedChapterIds(storage: StorageLike | null = getDefaultStorage()): string[] {
  if (!storage) return [];

  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('completedChapterIds' in parsed) ||
      !Array.isArray((parsed as StoredProgress).completedChapterIds)
    ) {
      return [];
    }

    const seen = new Set<string>();
    for (const item of (parsed as StoredProgress).completedChapterIds) {
      if (typeof item === 'string' && item.trim().length > 0) {
        seen.add(item);
      }
    }
    return Array.from(seen);
  } catch {
    return [];
  }
}

export function writeCompletedChapterIds(
  ids: string[],
  storage: StorageLike | null = getDefaultStorage(),
): boolean {
  if (!storage) return false;

  try {
    const uniqueIds = Array.from(
      new Set(ids.filter((id) => typeof id === 'string' && id.trim().length > 0)),
    );
    const payload: StoredProgress = { completedChapterIds: uniqueIds };
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearCompletedChapterIds(storage: StorageLike | null = getDefaultStorage()): boolean {
  if (!storage) return false;

  try {
    storage.removeItem(PROGRESS_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

export interface OverallProgress {
  completedCount: number;
  publishedCount: number;
  totalCount: number;
  percent: number;
}

export function calculateOverallProgress(
  chapters: CurriculumChapterMeta[],
  completedChapterIds: string[],
): OverallProgress {
  const published = chapters.filter((c) => c.published);
  const completedSet = new Set(completedChapterIds);
  const completedCount = published.filter((c) => completedSet.has(c.id)).length;
  const publishedCount = published.length;
  const percent =
    publishedCount === 0 ? 0 : Math.round((completedCount / publishedCount) * 100);

  return {
    completedCount,
    publishedCount,
    totalCount: chapters.length,
    percent,
  };
}

export interface TrackProgress {
  track: TrackId;
  label: string;
  completedCount: number;
  publishedCount: number;
  percent: number;
}

const TRACK_ORDER: TrackId[] = [
  'grammar',
  'vocabulary',
  'speaking',
  'listening',
  'professional',
];

export function calculateTrackProgress(
  chapters: CurriculumChapterMeta[],
  completedChapterIds: string[],
): TrackProgress[] {
  const completedSet = new Set(completedChapterIds);
  const results: TrackProgress[] = [];

  for (const track of TRACK_ORDER) {
    const publishedInTrack = chapters.filter((c) => c.published && c.track === track);
    if (publishedInTrack.length === 0) continue;

    const completedCount = publishedInTrack.filter((c) => completedSet.has(c.id)).length;
    results.push({
      track,
      label: TRACK_LABELS[track],
      completedCount,
      publishedCount: publishedInTrack.length,
      percent: Math.round((completedCount / publishedInTrack.length) * 100),
    });
  }

  return results;
}

export function getNextIncompleteChapter(
  chapters: CurriculumChapterMeta[],
  completedChapterIds: string[],
): CurriculumChapterMeta | null {
  const completedSet = new Set(completedChapterIds);
  return chapters.find((c) => c.published && !completedSet.has(c.id)) ?? null;
}
