import type {
  ErrorCorrectionExercise,
  FillBlankExercise,
  MultipleChoiceExercise,
  SentenceOrderExercise,
  TranslationExercise,
} from '../types/content';

export type ValidationStatus = 'correct' | 'incorrect' | 'unmatched';

export interface ValidationResult {
  status: ValidationStatus;
  feedbackTitle: string;
  explanation: string;
  modelAnswer?: string;
}

/**
 * Conservative normalisation: trims surrounding whitespace and collapses
 * repeated internal spaces without stripping umlauts, ß, or punctuation.
 */
export function normalizeText(input: string, caseSensitive = true): string {
  const collapsed = input.trim().replace(/\s+/g, ' ');
  return caseSensitive ? collapsed : collapsed.toLocaleLowerCase('de-DE');
}

export function validateMultipleChoice(
  exercise: MultipleChoiceExercise,
  selectedOptionId: string | null,
): ValidationResult {
  const isCorrect =
    selectedOptionId !== null && exercise.correctOptionIds.includes(selectedOptionId);

  const modelOption = exercise.options.find((opt) =>
    exercise.correctOptionIds.includes(opt.id),
  );

  return {
    status: isCorrect ? 'correct' : 'incorrect',
    feedbackTitle: isCorrect ? 'Correct' : 'Not quite right',
    explanation: exercise.explanation,
    modelAnswer: !isCorrect && modelOption ? modelOption.text : undefined,
  };
}

export function validateFillBlank(
  exercise: FillBlankExercise,
  answer: string,
): ValidationResult {
  const caseSensitive = exercise.caseSensitive ?? false;
  const normalizedInput = normalizeText(answer, caseSensitive);

  const isCorrect =
    normalizedInput.length > 0 &&
    exercise.acceptedAnswers.some(
      (accepted) => normalizeText(accepted, caseSensitive) === normalizedInput,
    );

  return {
    status: isCorrect ? 'correct' : 'incorrect',
    feedbackTitle: isCorrect ? 'Correct' : 'Not quite right',
    explanation: exercise.explanation,
    modelAnswer: !isCorrect ? exercise.acceptedAnswers[0] : undefined,
  };
}

export function validateSentenceOrder(
  exercise: SentenceOrderExercise,
  selectedTokenIds: string[],
): ValidationResult {
  const isCorrect = exercise.acceptedOrders.some(
    (order) =>
      order.length === selectedTokenIds.length &&
      order.every((id, index) => id === selectedTokenIds[index]),
  );

  const tokenMap = new Map(exercise.tokens.map((t) => [t.id, t.text]));
  const firstOrder = exercise.acceptedOrders[0] ?? [];
  const modelSentence = firstOrder.map((id) => tokenMap.get(id) ?? '').join(' ');

  return {
    status: isCorrect ? 'correct' : 'incorrect',
    feedbackTitle: isCorrect ? 'Correct' : 'Check the word order',
    explanation: exercise.explanation,
    modelAnswer: !isCorrect && modelSentence ? modelSentence : undefined,
  };
}

export function validateErrorCorrection(
  exercise: ErrorCorrectionExercise,
  answer: string,
): ValidationResult {
  const normalizedInput = normalizeText(answer, true);
  const isCorrect =
    normalizedInput.length > 0 &&
    exercise.acceptedCorrections.some(
      (accepted) => normalizeText(accepted, true) === normalizedInput,
    );

  return {
    status: isCorrect ? 'correct' : 'incorrect',
    feedbackTitle: isCorrect ? 'Correct' : 'Not matched to the expected correction',
    explanation: exercise.explanation,
    modelAnswer: exercise.modelCorrection,
  };
}

export function validateTranslation(
  exercise: TranslationExercise,
  answer: string,
): ValidationResult {
  const normalizedInput = normalizeText(answer, true);
  const isMatch =
    normalizedInput.length > 0 &&
    exercise.acceptedAnswers.some(
      (accepted) => normalizeText(accepted, true) === normalizedInput,
    );

  if (isMatch) {
    return {
      status: 'correct',
      feedbackTitle: 'Matches a model answer',
      explanation: exercise.explanation,
      modelAnswer: exercise.modelAnswer,
    };
  }

  return {
    status: 'unmatched',
    feedbackTitle: 'Not matched to the model answers',
    explanation:
      'Your translation may still be valid if it uses different phrasing. Compare it against the model answer and rule below: ' +
      exercise.explanation,
    modelAnswer: exercise.modelAnswer,
  };
}
