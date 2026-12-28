import { describe, expect, it } from 'vitest';
import { getCurriculum, loadChapter, validateChapter } from './contentLoader';

describe('contentLoader', () => {
  it('loads the curriculum with published chapters 01 through 03', () => {
    const curriculum = getCurriculum();
    expect(curriculum.courseTitle).toBe('DeutschWerk');
    expect(curriculum.chapters.length).toBeGreaterThan(0);
    expect(curriculum.chapters[0]?.id).toBe('chapter-01');
    expect(curriculum.chapters[0]?.published).toBe(true);
    expect(curriculum.chapters[1]?.id).toBe('chapter-02');
    expect(curriculum.chapters[1]?.published).toBe(true);
    expect(curriculum.chapters[2]?.id).toBe('chapter-03');
    expect(curriculum.chapters[2]?.published).toBe(true);
  });

  it('loads every published chapter and verifies all referenced exercises exist', () => {
    const published = getCurriculum().chapters.filter((c) => c.published);
    expect(published.length).toBeGreaterThanOrEqual(3);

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
    const result = loadChapter('chapter-04');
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
