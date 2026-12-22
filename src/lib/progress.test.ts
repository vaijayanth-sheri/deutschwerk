import { describe, expect, it } from 'vitest';
import type { CurriculumChapterMeta } from '../types/content';
import {
  PROGRESS_STORAGE_KEY,
  calculateOverallProgress,
  calculateTrackProgress,
  clearCompletedChapterIds,
  getNextIncompleteChapter,
  readCompletedChapterIds,
  writeCompletedChapterIds,
  type StorageLike,
} from './progress';

function createMemoryStorage(): StorageLike & { store: Map<string, string> } {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => {
      store.set(key, value);
    },
    removeItem: (key) => {
      store.delete(key);
    },
  };
}

const sampleChapters: CurriculumChapterMeta[] = [
  {
    id: 'chapter-01',
    slug: 'satzbau',
    title: 'Satzbau',
    subtitle: 'German sentence structure',
    level: 'A2-B1',
    track: 'grammar',
    durationMinutes: 40,
    published: true,
    contentFile: 'chapter-01-satzbau.json',
  },
  {
    id: 'chapter-02',
    slug: 'akkusativ-dativ',
    title: 'Akkusativ & Dativ',
    subtitle: 'Cases',
    level: 'A2',
    track: 'grammar',
    durationMinutes: 40,
    published: true,
    contentFile: 'chapter-02-akkusativ-dativ.json',
  },
  {
    id: 'chapter-08',
    slug: 'konnektoren',
    title: 'Konnektoren',
    subtitle: 'Connecting ideas',
    level: 'B1',
    track: 'speaking',
    durationMinutes: 40,
    published: false,
    contentFile: 'chapter-08-konnektoren.json',
  },
];

describe('progress storage', () => {
  it('stores only completedChapterIds under the namespaced key', () => {
    const storage = createMemoryStorage();
    writeCompletedChapterIds(['chapter-01', 'chapter-01'], storage);

    const raw = storage.store.get(PROGRESS_STORAGE_KEY);
    expect(raw).toBe('{"completedChapterIds":["chapter-01"]}');
    expect(readCompletedChapterIds(storage)).toEqual(['chapter-01']);
  });

  it('recovers safely from malformed localStorage payloads', () => {
    const storage = createMemoryStorage();
    storage.store.set(PROGRESS_STORAGE_KEY, '{not valid json');
    expect(readCompletedChapterIds(storage)).toEqual([]);

    storage.store.set(PROGRESS_STORAGE_KEY, '{"other":123}');
    expect(readCompletedChapterIds(storage)).toEqual([]);
  });

  it('handles null or throwing storage without crashing', () => {
    expect(readCompletedChapterIds(null)).toEqual([]);
    expect(writeCompletedChapterIds(['chapter-01'], null)).toBe(false);

    const brokenStorage: StorageLike = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
      removeItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readCompletedChapterIds(brokenStorage)).toEqual([]);
    expect(writeCompletedChapterIds(['chapter-01'], brokenStorage)).toBe(false);
    expect(clearCompletedChapterIds(brokenStorage)).toBe(false);
  });

  it('clears the stored key on reset', () => {
    const storage = createMemoryStorage();
    writeCompletedChapterIds(['chapter-01'], storage);
    clearCompletedChapterIds(storage);
    expect(storage.store.has(PROGRESS_STORAGE_KEY)).toBe(false);
  });
});

describe('progress calculations', () => {
  it('calculates overall progress from published chapters and ignores stale IDs', () => {
    const progress = calculateOverallProgress(sampleChapters, [
      'chapter-01',
      'chapter-08',
      'deleted-chapter',
    ]);
    expect(progress).toEqual({
      completedCount: 1,
      publishedCount: 2,
      totalCount: 3,
      percent: 50,
    });
  });

  it('handles zero published chapters without dividing by zero', () => {
    const unpublished = sampleChapters.map((c) => ({ ...c, published: false }));
    expect(calculateOverallProgress(unpublished, ['chapter-01'])).toEqual({
      completedCount: 0,
      publishedCount: 0,
      totalCount: 3,
      percent: 0,
    });
  });

  it('calculates track progress only for tracks with published chapters', () => {
    const tracks = calculateTrackProgress(sampleChapters, ['chapter-01']);
    expect(tracks).toEqual([
      {
        track: 'grammar',
        label: 'Grammar',
        completedCount: 1,
        publishedCount: 2,
        percent: 50,
      },
    ]);
  });

  it('finds the next incomplete published chapter in curriculum order', () => {
    expect(getNextIncompleteChapter(sampleChapters, [])?.id).toBe('chapter-01');
    expect(getNextIncompleteChapter(sampleChapters, ['chapter-01'])?.id).toBe('chapter-02');
    expect(
      getNextIncompleteChapter(sampleChapters, ['chapter-01', 'chapter-02']),
    ).toBeNull();
  });
});
