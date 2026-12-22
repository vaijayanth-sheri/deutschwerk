export type TrackId =
  | 'grammar'
  | 'vocabulary'
  | 'speaking'
  | 'listening'
  | 'professional';

export type Level = 'A2' | 'A2-B1' | 'B1' | 'B1+';

export interface CurriculumChapterMeta {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  level: Level;
  track: TrackId;
  durationMinutes: number;
  published: boolean;
  contentFile: string;
}

export interface Curriculum {
  version: number;
  courseTitle: string;
  description?: string;
  chapters: CurriculumChapterMeta[];
}

export type ContentBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'callout'; tone: 'note' | 'warning' | 'tip'; title?: string; text: string }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'sentence'; german: string; translation?: string; note?: string };

export interface Example {
  german: string;
  translation?: string;
  note?: string;
}

export interface SpeakingPrompt {
  title: string;
  scenario: string;
  preparationSeconds?: number;
  speakingSeconds?: number;
  instructions: string[];
  selfAssessment: string[];
  chatGPTPrompt?: string;
}

export type LessonSection =
  | { id: string; type: 'concept'; title: string; blocks: ContentBlock[] }
  | { id: string; type: 'examples'; title: string; examples: Example[] }
  | { id: string; type: 'practice'; title: string; exerciseIds: string[] }
  | { id: string; type: 'application'; title: string; blocks: ContentBlock[] }
  | { id: string; type: 'speaking'; title: string; prompt: SpeakingPrompt }
  | { id: string; type: 'review'; title: string; checklist: string[] };

export interface MultipleChoiceOption {
  id: string;
  text: string;
}

export interface MultipleChoiceExercise {
  id: string;
  type: 'multiple_choice';
  prompt: string;
  options: MultipleChoiceOption[];
  correctOptionIds: string[];
  explanation: string;
}

export interface FillBlankExercise {
  id: string;
  type: 'fill_blank';
  prompt: string;
  acceptedAnswers: string[];
  caseSensitive?: boolean;
  explanation: string;
}

export interface SentenceOrderToken {
  id: string;
  text: string;
}

export interface SentenceOrderExercise {
  id: string;
  type: 'sentence_order';
  prompt: string;
  tokens: SentenceOrderToken[];
  acceptedOrders: string[][];
  explanation: string;
}

export interface ErrorCorrectionExercise {
  id: string;
  type: 'error_correction';
  prompt: string;
  sourceSentence: string;
  acceptedCorrections: string[];
  modelCorrection: string;
  explanation: string;
}

export interface TranslationExercise {
  id: string;
  type: 'translation';
  prompt: string;
  acceptedAnswers: string[];
  modelAnswer: string;
  explanation: string;
}

export type Exercise =
  | MultipleChoiceExercise
  | FillBlankExercise
  | SentenceOrderExercise
  | ErrorCorrectionExercise
  | TranslationExercise;

export interface Chapter {
  schemaVersion?: number;
  id: string;
  title: string;
  subtitle: string;
  level: Level;
  track: TrackId;
  durationMinutes: number;
  learningObjectives: string[];
  sections: LessonSection[];
  exercises?: Exercise[];
  completionChecklist: string[];
  speakingPrompt?: SpeakingPrompt;
}

export const TRACK_LABELS: Record<TrackId, string> = {
  grammar: 'Grammar',
  vocabulary: 'Vocabulary',
  speaking: 'Speaking',
  listening: 'Listening',
  professional: 'Professional',
};

export const TRACK_BADGE_STYLES: Record<TrackId, string> = {
  grammar: 'border-indigo-200/80 bg-indigo-50 text-indigo-700',
  vocabulary: 'border-amber-200/80 bg-amber-50 text-amber-800',
  speaking: 'border-teal-200/80 bg-teal-50 text-teal-800',
  listening: 'border-sky-200/80 bg-sky-50 text-sky-800',
  professional: 'border-violet-200/80 bg-violet-50 text-violet-800',
};
