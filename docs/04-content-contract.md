# 04 — Content Contract

This document defines the contract between lesson authors and the React application. The application should render content from data rather than contain chapter-specific lesson copy.

## 1. Curriculum index

Example:

```json
{
  "version": 1,
  "courseTitle": "DeutschWerk",
  "chapters": [
    {
      "id": "chapter-01",
      "slug": "satzbau",
      "title": "Satzbau",
      "subtitle": "German sentence structure",
      "level": "A2-B1",
      "track": "grammar",
      "durationMinutes": 40,
      "published": true,
      "contentFile": "chapter-01-satzbau.json"
    }
  ]
}
```

Allowed track IDs:
- `grammar`
- `vocabulary`
- `speaking`
- `listening`
- `professional`

A chapter may have one primary track. Cross-track relevance can be represented by tags if needed, but progress should count a chapter in only one primary track to avoid double counting.

## 2. Chapter object

Required top-level fields:

```ts
type Chapter = {
  id: string;
  title: string;
  subtitle: string;
  level: "A2" | "A2-B1" | "B1" | "B1+";
  track: "grammar" | "vocabulary" | "speaking" | "listening" | "professional";
  durationMinutes: number;
  learningObjectives: string[];
  sections: LessonSection[];
  completionChecklist: string[];
  speakingPrompt?: SpeakingPrompt;
};
```

## 3. Lesson sections

Use an ordered array. Suggested section types:

```ts
type LessonSection =
  | { id: string; type: "concept"; title: string; blocks: ContentBlock[] }
  | { id: string; type: "examples"; title: string; examples: Example[] }
  | { id: string; type: "practice"; title: string; exerciseIds: string[] }
  | { id: string; type: "application"; title: string; blocks: ContentBlock[] }
  | { id: string; type: "speaking"; title: string; prompt: SpeakingPrompt }
  | { id: string; type: "review"; title: string; checklist: string[] };
```

Content blocks should be simple and safe to render:

```ts
type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; tone: "note" | "warning" | "tip"; title?: string; text: string }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "sentence"; german: string; translation?: string; note?: string };
```

Do not allow arbitrary HTML or executable markup in lesson JSON.

## 4. Exercise types

### Multiple choice

```json
{
  "id": "ex-01",
  "type": "multiple_choice",
  "prompt": "Choose the grammatically correct sentence.",
  "options": [
    { "id": "a", "text": "Heute ich gehe zur Arbeit." },
    { "id": "b", "text": "Heute gehe ich zur Arbeit." }
  ],
  "correctOptionIds": ["b"],
  "explanation": "In a German main clause, the conjugated verb occupies the second position."
}
```

### Fill in the blank

```json
{
  "id": "ex-02",
  "type": "fill_blank",
  "prompt": "Heute ___ ich Deutsch.",
  "acceptedAnswers": ["lerne"],
  "caseSensitive": false,
  "explanation": "The verb must be conjugated for 'ich'."
}
```

### Sentence ordering

Use token IDs so repeated words can be represented safely.

```json
{
  "id": "ex-03",
  "type": "sentence_order",
  "prompt": "Arrange the sentence elements.",
  "tokens": [
    { "id": "t1", "text": "Heute" },
    { "id": "t2", "text": "arbeite" },
    { "id": "t3", "text": "ich" },
    { "id": "t4", "text": "zu Hause." }
  ],
  "acceptedOrders": [["t1", "t2", "t3", "t4"]],
  "explanation": "The finite verb is in second position."
}
```

### Error correction

```json
{
  "id": "ex-04",
  "type": "error_correction",
  "prompt": "Correct the sentence.",
  "sourceSentence": "Heute ich gehe einkaufen.",
  "acceptedCorrections": ["Heute gehe ich einkaufen."],
  "modelCorrection": "Heute gehe ich einkaufen.",
  "explanation": "The finite verb must occupy the second position."
}
```

### Translation

```json
{
  "id": "ex-05",
  "type": "translation",
  "prompt": "Translate into German: Tomorrow I am working from home.",
  "acceptedAnswers": [
    "Morgen arbeite ich von zu Hause.",
    "Morgen arbeite ich zuhause."
  ],
  "modelAnswer": "Morgen arbeite ich von zu Hause.",
  "explanation": "Starting with 'Morgen' places the finite verb in the second position."
}
```

Translation validation is inherently incomplete. When a learner answer is not in the accepted list, show “Not matched to the model answers” rather than claiming categorically that the answer is wrong. Offer the model answer and explanation.

## 5. Speaking prompt

```json
{
  "title": "Mein Alltag in München",
  "scenario": "You are describing your normal weekday to a colleague.",
  "preparationSeconds": 60,
  "speakingSeconds": 90,
  "instructions": [
    "Describe your weekday.",
    "Use at least two different sentence openings.",
    "Include one modal verb."
  ],
  "selfAssessment": [
    "I used complete sentences.",
    "I kept the finite verb in the correct position.",
    "I spoke without reading a prepared paragraph."
  ],
  "chatGPTPrompt": "Act as an A2-B1 German conversation partner..."
}
```

## 6. Content authoring rules

- German must be idiomatic and level-appropriate.
- Every new grammar rule must have a clear explanation and contrastive examples.
- Examples must be realistic, not merely mechanically generated.
- Distinguish a strict grammar rule from a common default or stylistic preference.
- Include at least one common learner error per major concept.
- Include practice that moves from recognition to independent production.
- Speaking tasks must require original language production.
- Provide answer explanations for all deterministic exercises.
- For free-response tasks, provide a model answer but do not imply it is the only valid answer.
- Review grammar and translations before publishing.
