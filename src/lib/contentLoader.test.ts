import { describe, expect, it } from 'vitest';
import { getCurriculum, loadChapter, validateChapter } from './contentLoader';

describe('contentLoader', () => {
  it('loads the curriculum with published chapter-01', () => {
    const curriculum = getCurriculum();
    expect(curriculum.courseTitle).toBe('DeutschWerk');
    expect(curriculum.chapters.length).toBeGreaterThan(0);
    expect(curriculum.chapters[0]?.id).toBe('chapter-01');
    expect(curriculum.chapters[0]?.published).toBe(true);
  });

  it('loads chapter-01 from static JSON', () => {
    const result = loadChapter('chapter-01');
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.chapter.id).toBe('chapter-01');
      expect(result.chapter.sections.length).toBeGreaterThan(0);
      expect(result.chapter.exercises?.length).toBeGreaterThan(0);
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
    const result = loadChapter('chapter-02');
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
