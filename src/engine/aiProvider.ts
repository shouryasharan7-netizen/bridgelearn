import type {
  AiResult,
  ConceptNode,
  FeynmanFeedback,
  StudyAnalysis,
} from '../types/bridgelearn';
import { analyzePassageLocal, evaluateFeynmanLocal } from './localNlp';

const GEMINI_MODEL = 'gemini-2.5-flash';

function extractJsonObject(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate);
}

async function callGeminiJson(
  prompt: string,
  apiKey: string,
  fetchFn: typeof fetch
): Promise<unknown> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetchFn(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini HTTP ${response.status}`);
  }

  const payload = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = payload.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Empty Gemini response');
  }

  return extractJsonObject(text);
}

function isValidStudyAnalysis(value: unknown, fallback: StudyAnalysis): value is StudyAnalysis {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Partial<StudyAnalysis>;
  return (
    Array.isArray(obj.chunks) &&
    obj.chunks.length > 0 &&
    Array.isArray(obj.concepts) &&
    obj.concepts.length > 0 &&
    Array.isArray(obj.socraticPrompts) &&
    Boolean(fallback)
  );
}

function isValidFeynmanFeedback(value: unknown): value is FeynmanFeedback {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Partial<FeynmanFeedback>;
  return (
    typeof obj.score === 'number' &&
    Array.isArray(obj.coveredConcepts) &&
    Array.isArray(obj.missedConcepts) &&
    typeof obj.strengths === 'string' &&
    typeof obj.nextStepHint === 'string'
  );
}

export async function analyzeStudyPassage(
  title: string,
  text: string,
  apiKey?: string,
  fetchFn: typeof fetch = fetch
): Promise<AiResult<StudyAnalysis>> {
  const local = analyzePassageLocal(title, text);
  const cleanKey = apiKey?.trim();
  if (!cleanKey || !text.trim()) {
    return { data: local, source: 'local' };
  }

  const prompt = `You are an accessible STEM learning assistant. Transform the passage below into JSON matching this schema:
{
  "title": string,
  "chunks": [{"id": string, "title": string, "sentences": string[], "eslSentences": string[], "keyTakeaway": string, "estimatedMinutes": number}],
  "concepts": [{"id": string, "label": string, "summary": string, "importance": 1|2|3, "prerequisites": string[]}],
  "edges": [{"from": string, "to": string, "relation": string}],
  "glossary": [{"term": string, "plainDefinition": string}],
  "socraticPrompts": [{"id": string, "question": string, "hint": string, "targetConcept": string}]
}
Do not give homework answers away directly; generate conceptual Socratic prompts.
Title: ${title}
Passage: ${text}`;

  try {
    const parsed = await callGeminiJson(prompt, cleanKey, fetchFn);
    if (isValidStudyAnalysis(parsed, local)) {
      return {
        data: {
          ...local,
          ...parsed,
          id: local.id,
          rawText: text,
          readability: local.readability,
        },
        source: 'gemini',
      };
    }
    return {
      data: local,
      source: 'local',
      fallbackReason: 'Gemini returned incomplete structure; used Local Smart Engine fallback.',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown API error';
    return {
      data: local,
      source: 'local',
      fallbackReason: `Fallback to Local Smart Engine (${message})`,
    };
  }
}

export async function evaluateFeynman(
  explanation: string,
  passageTitle: string,
  concepts: ConceptNode[],
  apiKey?: string,
  fetchFn: typeof fetch = fetch
): Promise<AiResult<FeynmanFeedback>> {
  const local = evaluateFeynmanLocal(explanation, concepts);
  const cleanKey = apiKey?.trim();
  if (!cleanKey || !explanation.trim()) {
    return { data: local, source: 'local' };
  }

  const conceptList = concepts.map((c) => `${c.label}: ${c.summary}`).join('\n');
  const prompt = `Evaluate a student's Feynman "Teach It Back" explanation for "${passageTitle}".
Key concepts:
${conceptList}

Student explanation:
${explanation}

Return JSON only:
{
  "score": number (0-100),
  "coveredConcepts": string[],
  "missedConcepts": string[],
  "strengths": string,
  "nextStepHint": string,
  "mastered": boolean (score >= 60)
}`;

  try {
    const parsed = await callGeminiJson(prompt, cleanKey, fetchFn);
    if (isValidFeynmanFeedback(parsed)) {
      return {
        data: {
          ...parsed,
          score: Math.max(0, Math.min(100, Math.round(parsed.score))),
          mastered: parsed.score >= 60,
        },
        source: 'gemini',
      };
    }
    return {
      data: local,
      source: 'local',
      fallbackReason: 'Gemini returned invalid feedback schema; used Local Smart Engine fallback.',
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown API error';
    return {
      data: local,
      source: 'local',
      fallbackReason: `Fallback to Local Smart Engine (${message})`,
    };
  }
}
