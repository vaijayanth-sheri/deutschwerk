import { describe, expect, it } from 'vitest';
import {
  normalizeText,
  validateErrorCorrection,
  validateFillBlank,
  validateMultipleChoice,
  validateSentenceOrder,
  validateTranslation,
} from './validation';

describe('exercise validation', () => {
  it('normalises whitespace conservatively without stripping umlauts or ß', () => {
    expect(normalizeText('  Ich   möchte   Straße  ', true)).toBe('Ich möchte Straße');
    expect(normalizeText('  MÖCHTE  ', false)).toBe('möchte');
  });

  it('validates multiple choice by option ID', () => {
    const exercise = {
      id: 'mc-1',
      type: 'multiple_choice' as const,
      prompt: 'Choose the correct sentence.',
      options: [
        { id: 'a', text: 'Heute ich gehe.' },
        { id: 'b', text: 'Heute gehe ich.' },
      ],
      correctOptionIds: ['b'],
      explanation: 'Verb is in position two.',
    };

    expect(validateMultipleChoice(exercise, 'b').status).toBe('correct');
    const wrong = validateMultipleChoice(exercise, 'a');
    expect(wrong.status).toBe('incorrect');
    expect(wrong.modelAnswer).toBe('Heute gehe ich.');
  });

  it('validates fill-in-the-blank with whitespace normalisation and case sensitivity option', () => {
    const exercise = {
      id: 'fb-1',
      type: 'fill_blank' as const,
      prompt: 'Morgen ___ ich.',
      acceptedAnswers: ['arbeite'],
      caseSensitive: false,
      explanation: 'Conjugated for ich.',
    };

    expect(validateFillBlank(exercise, '  ARBEITE ').status).toBe('correct');
    expect(validateFillBlank(exercise, 'arbeiten').status).toBe('incorrect');
  });

  it('validates sentence ordering by stable token IDs', () => {
    const exercise = {
      id: 'so-1',
      type: 'sentence_order' as const,
      prompt: 'Order the sentence.',
      tokens: [
        { id: 't1', text: 'Morgen' },
        { id: 't2', text: 'fahre' },
        { id: 't3', text: 'ich' },
        { id: 't4', text: 'nach München.' },
      ],
      acceptedOrders: [['t1', 't2', 't3', 't4']],
      explanation: 'V2 word order.',
    };

    expect(validateSentenceOrder(exercise, ['t1', 't2', 't3', 't4']).status).toBe('correct');
    const wrong = validateSentenceOrder(exercise, ['t1', 't3', 't2', 't4']);
    expect(wrong.status).toBe('incorrect');
    expect(wrong.modelAnswer).toBe('Morgen fahre ich nach München.');
  });

  it('validates error correction and always provides model correction', () => {
    const exercise = {
      id: 'ec-1',
      type: 'error_correction' as const,
      prompt: 'Fix the sentence.',
      sourceSentence: 'Heute ich gehe einkaufen.',
      acceptedCorrections: ['Heute gehe ich einkaufen.'],
      modelCorrection: 'Heute gehe ich einkaufen.',
      explanation: 'Finite verb in second position.',
    };

    expect(validateErrorCorrection(exercise, 'Heute  gehe ich einkaufen.').status).toBe(
      'correct',
    );
    const wrong = validateErrorCorrection(exercise, 'Heute gehe ich einkaufen');
    expect(wrong.status).toBe('incorrect');
    expect(wrong.modelAnswer).toBe('Heute gehe ich einkaufen.');
  });

  it('validates translation and treats unmatched answers cautiously', () => {
    const exercise = {
      id: 'tr-1',
      type: 'translation' as const,
      prompt: 'Translate: Tomorrow I am working from home.',
      acceptedAnswers: [
        'Morgen arbeite ich von zu Hause.',
        'Morgen arbeite ich zuhause.',
      ],
      modelAnswer: 'Morgen arbeite ich von zu Hause.',
      explanation: 'Verb second after Morgen.',
    };

    expect(validateTranslation(exercise, 'Morgen arbeite ich zuhause.').status).toBe('correct');

    const unmatched = validateTranslation(exercise, 'Morgen mache ich Homeoffice.');
    expect(unmatched.status).toBe('unmatched');
    expect(unmatched.feedbackTitle).toBe('Not matched to the model answers');
    expect(unmatched.modelAnswer).toBe('Morgen arbeite ich von zu Hause.');
  });
});
