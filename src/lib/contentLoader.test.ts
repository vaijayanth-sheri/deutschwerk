import { describe, expect, it } from 'vitest';
import { getCurriculum, loadChapter, validateChapter } from './contentLoader';

describe('contentLoader', () => {
  it('loads the curriculum with published chapters 01 through 07', () => {
    const curriculum = getCurriculum();
    expect(curriculum.courseTitle).toBe('DeutschWerk');
    expect(curriculum.chapters.length).toBeGreaterThan(0);
    for (const id of [
      'chapter-01',
      'chapter-02',
      'chapter-03',
      'chapter-04',
      'chapter-05',
      'chapter-06',
      'chapter-07',
    ]) {
      const chapter = curriculum.chapters.find((c) => c.id === id);
      expect(chapter?.published).toBe(true);
    }
  });

  it('loads every published chapter and verifies all referenced exercises exist', () => {
    const published = getCurriculum().chapters.filter((c) => c.published);
    expect(published.length).toBeGreaterThanOrEqual(7);

    for (const meta of published) {
      const result = loadChapter(meta.id);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.chapter.id).toBe(meta.id);
        expect(result.chapter.sections.length).toBeGreaterThan(0);

        const exerciseIds = new Set((result.chapter.exercises ?? []).map((e) => e.id));
        for (const section of result.chapter.sections) {
          if (section.type === 'practice') {
            expect(section.exerciseIds.length).toBeGreaterThan(0);
            for (const id of section.exerciseIds) {
              expect(exerciseIds.has(id)).toBe(true);
            }
          }
        }
      }
    }
  });

  it('returns not_found for unknown chapter IDs', () => {
    const result = loadChapter('chapter-999');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('not_found');
    }
  });

  it('returns unpublished for planned chapters', () => {
    const result = loadChapter('chapter-08');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.reason).toBe('unpublished');
    }
  });

  it('rejects malformed chapter payloads safely', () => {
    expect(validateChapter(null)).toBeNull();
    expect(validateChapter({})).toBeNull();
    expect(validateChapter({ id: 'x', title: 'Bad' })).toBeNull();
  });
});
