export type LearnerLens = 'standard' | 'adhd' | 'dyslexia' | 'esl';

export type EnergyMode = 'low' | 'balanced' | 'focus';

export type AiEngineSource = 'gemini' | 'local';

export interface GlossaryEntry {
  term: string;
  plainDefinition: string;
}

export interface StudyChunk {
  id: string;
  title: string;
  sentences: string[];
  eslSentences: string[];
  keyTakeaway: string;
  estimatedMinutes: number;
}

export interface ConceptNode {
  id: string;
  label: string;
  summary: string;
  importance: number; // 1 to 3
  prerequisites: string[];
}

export interface ConceptEdge {
  from: string;
  to: string;
  relation: string;
}

export interface SocraticPrompt {
  id: string;
  question: string;
  hint: string;
  targetConcept: string;
}

export interface ReadabilityStats {
  wordCount: number;
  sentenceCount: number;
  gradeLevel: number;
  avgWordsPerSentence: number;
  cognitiveLoad: 'Light' | 'Moderate' | 'Dense';
}

export interface StudyAnalysis {
  id: string;
  title: string;
  rawText: string;
  chunks: StudyChunk[];
  concepts: ConceptNode[];
  edges: ConceptEdge[];
  glossary: GlossaryEntry[];
  socraticPrompts: SocraticPrompt[];
  readability: ReadabilityStats;
}

export interface FeynmanFeedback {
  score: number; // 0 to 100
  coveredConcepts: string[];
  missedConcepts: string[];
  strengths: string;
  nextStepHint: string;
  mastered: boolean;
}

export interface SyllabusTask {
  id: string;
  title: string;
  course: string;
  dueDate: string; // YYYY-MM-DD
  estimatedMinutes: number;
  difficulty: 1 | 2 | 3; // 1 = light, 2 = medium, 3 = heavy
  linkedPackId?: string;
}

export interface StudyBlock {
  id: string;
  taskId: string;
  title: string;
  course: string;
  scheduledDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  durationMinutes: number;
  completed: boolean;
  linkedPackId?: string;
}

export interface DayLoad {
  date: string; // YYYY-MM-DD
  totalMinutes: number;
  completedMinutes: number;
  capacityMinutes: number;
  burnoutLevel: 'calm' | 'busy' | 'overload';
}

export interface ScheduleSummary {
  blocks: StudyBlock[];
  dayLoads: DayLoad[];
  overloadDaysCount: number;
  totalMinutes: number;
}

export interface AiResult<T> {
  data: T;
  source: AiEngineSource;
  fallbackReason?: string;
}

export interface MasteryRecord {
  unitId: string;
  title: string;
  bestScore: number;
  attempts: number;
  lastPracticedAt: string;
}
