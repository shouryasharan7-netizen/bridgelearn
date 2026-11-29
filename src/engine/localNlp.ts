import { STEM_GLOSSARY } from '../data/stemGlossary';
import type {
  ConceptEdge,
  ConceptNode,
  FeynmanFeedback,
  GlossaryEntry,
  ReadabilityStats,
  SocraticPrompt,
  StudyAnalysis,
  StudyChunk,
} from '../types/bridgelearn';

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'this', 'that', 'these', 'those', 'it', 'its', 'as', 'into', 'than', 'then',
  'first', 'next', 'finally', 'where', 'when', 'which', 'who', 'what', 'how',
  'use', 'used', 'using', 'can', 'could', 'will', 'would', 'may', 'might',
  'most', 'more', 'many', 'some', 'such', 'only', 'also', 'very', 'per',
  'inside', 'across', 'without', 'through', 'during', 'roughly', 'two', 'six',
]);

const CAUSAL_MARKERS = [
  'because',
  'so',
  'therefore',
  'thus',
  'since',
  'causes',
  'leads to',
  'which means',
  'in order to',
  'until',
  'first',
  'then',
];

const PLAIN_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bhowever\b/gi, 'but'],
  [/\bconsequently\b/gi, 'so'],
  [/\bfurthermore\b/gi, 'also'],
  [/\butilize\b/gi, 'use'],
  [/\bsynthesize\b/gi, 'make'],
  [/\bsynthesizes\b/gi, 'makes'],
  [/\brequires\b/gi, 'needs'],
  [/\brequiring\b/gi, 'needing'],
  [/\bmetabolic pathway\b/gi, 'step-by-step cell process'],
  [/\bapproximately\b/gi, 'about'],
  [/\broughly\b/gi, 'about'],
];

export function formatBionicWord(word: string): { lead: string; rest: string } {
  if (!word) return { lead: '', rest: '' };
  const match = word.match(/^([^A-Za-z0-9]*)([A-Za-z0-9-]+)([^A-Za-z0-9]*)$/);
  if (!match) return { lead: word, rest: '' };

  const [, prefix, core, suffix] = match;
  if (core.length <= 1) {
    return { lead: `${prefix}${core}`, rest: suffix };
  }
  const leadCount = Math.max(1, Math.ceil(core.length * 0.4));
  return {
    lead: `${prefix}${core.slice(0, leadCount)}`,
    rest: `${core.slice(leadCount)}${suffix}`,
  };
}

export function splitSentences(text: string): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const parts = cleaned
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [cleaned];
}

export function simplifyForEsl(sentences: string[]): string[] {
  const result: string[] = [];

  for (const sentence of sentences) {
    let working = sentence.trim();
    if (!working) continue;

    for (const [pattern, replacement] of PLAIN_REPLACEMENTS) {
      working = working.replace(pattern, replacement);
    }

    const subClauses = working
      .split(/\s*;\s*|\s*,\s*(?=(?:but|so|while|whereas)\b)/i)
      .map((clause) => clause.trim())
      .filter(Boolean);

    for (const clause of subClauses) {
      const normalized = clause.charAt(0).toUpperCase() + clause.slice(1);
      result.push(/[.!?]$/.test(normalized) ? normalized : `${normalized}.`);
    }
  }

  return result;
}

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!clean) return 0;
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '');
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups ? groups.length : 1);
}

export function computeReadability(text: string): ReadabilityStats {
  const sentences = splitSentences(text);
  const words = text
    .trim()
    .split(/\s+/)
    .map((w) => w.replace(/[^A-Za-z0-9-]/g, ''))
    .filter(Boolean);

  const wordCount = words.length;
  const sentenceCount = sentences.length;

  if (wordCount === 0 || sentenceCount === 0) {
    return {
      wordCount: 0,
      sentenceCount: 0,
      gradeLevel: 0,
      avgWordsPerSentence: 0,
      cognitiveLoad: 'Light',
    };
  }

  const totalSyllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
  const avgWordsPerSentence = Number((wordCount / sentenceCount).toFixed(1));
  const rawGrade =
    0.39 * (wordCount / sentenceCount) +
    11.8 * (totalSyllables / wordCount) -
    15.59;
  const gradeLevel = Number(Math.max(1, Math.min(18, rawGrade)).toFixed(1));

  const cognitiveLoad =
    gradeLevel >= 12 || avgWordsPerSentence >= 22
      ? 'Dense'
      : gradeLevel >= 8 || avgWordsPerSentence >= 15
        ? 'Moderate'
        : 'Light';

  return {
    wordCount,
    sentenceCount,
    gradeLevel,
    avgWordsPerSentence,
    cognitiveLoad,
  };
}

function matchGlossaryTerms(text: string): GlossaryEntry[] {
  const lower = text.toLowerCase();
  return STEM_GLOSSARY.filter((entry) => {
    const escaped = entry.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(lower);
  });
}

function titleCase(text: string): string {
  return text
    .split(/\s+/)
    .map((w) =>
      w === w.toUpperCase() && w.length <= 5
        ? w
        : w.charAt(0).toUpperCase() + w.slice(1)
    )
    .join(' ');
}

function extractConcepts(
  title: string,
  sentences: string[],
  glossary: GlossaryEntry[]
): ConceptNode[] {
  const nodes: ConceptNode[] = [];
  const seenLabels = new Set<string>();

  for (const entry of glossary) {
    const label = titleCase(entry.term);
    if (seenLabels.has(label.toLowerCase())) continue;
    seenLabels.add(label.toLowerCase());
    nodes.push({
      id: `c-${nodes.length + 1}`,
      label,
      summary: entry.plainDefinition,
      importance: nodes.length < 2 ? 3 : 2,
      prerequisites: nodes.length > 0 ? [nodes[nodes.length - 1].id] : [],
    });
  }

  const freq = new Map<string, number>();
  for (const sentence of sentences) {
    const tokens = sentence
      .toLowerCase()
      .replace(/[^a-z0-9-\s]/g, ' ')
      .split(/\s+/)
      .filter((t) => t.length >= 4 && !STOPWORDS.has(t));
    for (const token of tokens) {
      freq.set(token, (freq.get(token) ?? 0) + 1);
    }
  }

  const rankedTokens = [...freq.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .map(([token]) => token);

  for (const token of rankedTokens) {
    if (nodes.length >= 6) break;
    const label = titleCase(token);
    if (seenLabels.has(label.toLowerCase())) continue;
    const matchingSentence =
      sentences.find((s) => s.toLowerCase().includes(token)) ??
      `${label} is a core idea in ${title || 'this topic'}.`;
    seenLabels.add(label.toLowerCase());
    nodes.push({
      id: `c-${nodes.length + 1}`,
      label,
      summary: matchingSentence,
      importance: nodes.length < 2 ? 3 : 1,
      prerequisites: nodes.length > 0 ? [nodes[nodes.length - 1].id] : [],
    });
  }

  if (nodes.length === 0) {
    nodes.push({
      id: 'c-1',
      label: title || 'Core Idea',
      summary: sentences[0] ?? 'Paste a study passage to map its key concepts.',
      importance: 3,
      prerequisites: [],
    });
  }

  return nodes.slice(0, 6);
}

function buildConceptEdges(concepts: ConceptNode[], sentences: string[]): ConceptEdge[] {
  const edges: ConceptEdge[] = [];
  for (let i = 0; i < concepts.length - 1; i++) {
    const current = concepts[i];
    const next = concepts[i + 1];
    const shared = sentences.some(
      (s) =>
        s.toLowerCase().includes(current.label.toLowerCase()) &&
        s.toLowerCase().includes(next.label.toLowerCase())
    );
    edges.push({
      from: current.id,
      to: next.id,
      relation: shared ? 'connects to' : 'builds toward',
    });
  }
  return edges;
}

function buildChunks(title: string, sentences: string[]): StudyChunk[] {
  if (sentences.length === 0) {
    return [
      {
        id: 'chunk-1',
        title: title || 'Overview',
        sentences: ['Paste a lecture excerpt or pick a sample pack to begin studying.'],
        eslSentences: ['Paste a lecture excerpt or pick a sample pack to begin studying.'],
        keyTakeaway: 'Ready for your study material.',
        estimatedMinutes: 5,
      },
    ];
  }

  const chunkSize = sentences.length <= 3 ? sentences.length : 2;
  const chunks: StudyChunk[] = [];
  for (let i = 0; i < sentences.length; i += chunkSize) {
    const slice = sentences.slice(i, i + chunkSize);
    const index = chunks.length + 1;
    chunks.push({
      id: `chunk-${index}`,
      title:
        chunks.length === 0
          ? `${title || 'Topic'} — Core Idea`
          : `Step ${index}: Deepening Understanding`,
      sentences: slice,
      eslSentences: simplifyForEsl(slice),
      keyTakeaway: slice[0],
      estimatedMinutes: Math.max(4, slice.length * 3),
    });
  }
  return chunks;
}

function buildSocraticPrompts(concepts: ConceptNode[]): SocraticPrompt[] {
  const top = concepts.slice(0, 3);
  return top.map((concept, idx) => ({
    id: `soc-${idx + 1}`,
    targetConcept: concept.label,
    question:
      idx === 0
        ? `In your own words, what role does ${concept.label} play in the overall process?`
        : `How does ${top[idx - 1].label} connect to or enable ${concept.label}?`,
    hint: concept.summary,
  }));
}

export function analyzePassageLocal(title: string, text: string): StudyAnalysis {
  const safeTitle = title.trim() || 'Untitled Study Topic';
  const sentences = splitSentences(text);
  const glossary = matchGlossaryTerms(text);
  const concepts = extractConcepts(safeTitle, sentences, glossary);
  const edges = buildConceptEdges(concepts, sentences);
  const chunks = buildChunks(safeTitle, sentences);
  const socraticPrompts = buildSocraticPrompts(concepts);
  const readability = computeReadability(text);

  return {
    id: `unit-${safeTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    title: safeTitle,
    rawText: text,
    chunks,
    concepts,
    edges,
    glossary,
    socraticPrompts,
    readability,
  };
}

export function evaluateFeynmanLocal(
  explanation: string,
  concepts: ConceptNode[]
): FeynmanFeedback {
  const normalized = explanation.toLowerCase().trim();
  if (!normalized || concepts.length === 0) {
    return {
      score: 0,
      coveredConcepts: [],
      missedConcepts: concepts.map((c) => c.label),
      strengths: 'Write or speak a short explanation in your own words to get feedback.',
      nextStepHint: concepts[0]?.summary ?? 'Start by naming the main process.',
      mastered: false,
    };
  }

  const coveredConcepts: string[] = [];
  const missedConcepts: string[] = [];

  for (const concept of concepts) {
    const labelTokens = concept.label
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length >= 3);
    const matched = labelTokens.some((token) => normalized.includes(token));
    if (matched) {
      coveredConcepts.push(concept.label);
    } else {
      missedConcepts.push(concept.label);
    }
  }

  const coverageRatio = coveredConcepts.length / concepts.length;
  const wordCount = normalized.split(/\s+/).filter(Boolean).length;
  const hasCausalReasoning = CAUSAL_MARKERS.some((marker) =>
    normalized.includes(marker)
  );

  let rawScore = Math.round(coverageRatio * 70);
  if (wordCount >= 14) rawScore += 15;
  else if (wordCount >= 7) rawScore += 8;
  if (hasCausalReasoning && coveredConcepts.length >= 1) rawScore += 15;

  const score = Math.min(100, Math.max(0, rawScore));
  const mastered = score >= 60;

  const strengths =
    coveredConcepts.length > 0
      ? `You clearly connected ${coveredConcepts.join(', ')}${hasCausalReasoning ? ' with cause-and-effect reasoning' : ''}.`
      : 'Good start putting thoughts into words — try anchoring your explanation with specific key terms.';

  const nextStepHint =
    missedConcepts.length > 0
      ? `Try weaving in ${missedConcepts[0]}: ${
          concepts.find((c) => c.label === missedConcepts[0])?.summary ?? ''
        }`
      : 'Great synthesis! Try explaining one edge case or what would break if the first step failed.';

  return {
    score,
    coveredConcepts,
    missedConcepts,
    strengths,
    nextStepHint,
    mastered,
  };
}
