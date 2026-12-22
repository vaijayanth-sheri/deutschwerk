import { useCallback, useEffect, useState } from 'react';
import {
  PROGRESS_STORAGE_KEY,
  clearCompletedChapterIds,
  readCompletedChapterIds,
  writeCompletedChapterIds,
} from '../lib/progress';

export function useProgress() {
  const [completedIds, setCompletedIds] = useState<string[]>(() =>
    readCompletedChapterIds(),
  );

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === PROGRESS_STORAGE_KEY || event.key === null) {
        setCompletedIds(readCompletedChapterIds());
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isCompleted = useCallback(
    (chapterId: string) => completedIds.includes(chapterId),
    [completedIds],
  );

  const markComplete = useCallback((chapterId: string) => {
    setCompletedIds((prev) => {
      if (prev.includes(chapterId)) return prev;
      const next = [...prev, chapterId];
      writeCompletedChapterIds(next);
      return next;
    });
  }, []);

  const unmarkComplete = useCallback((chapterId: string) => {
    setCompletedIds((prev) => {
      if (!prev.includes(chapterId)) return prev;
      const next = prev.filter((id) => id !== chapterId);
      writeCompletedChapterIds(next);
      return next;
    });
  }, []);

  const toggleComplete = useCallback((chapterId: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(chapterId)
        ? prev.filter((id) => id !== chapterId)
        : [...prev, chapterId];
      writeCompletedChapterIds(next);
      return next;
    });
  }, []);

  const resetProgress = useCallback(() => {
    clearCompletedChapterIds();
    setCompletedIds([]);
  }, []);

  return {
    completedIds,
    isCompleted,
    markComplete,
    unmarkComplete,
    toggleComplete,
    resetProgress,
  };
}
