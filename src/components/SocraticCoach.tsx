import { useEffect, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  HelpCircle,
  Lightbulb,
  Loader2,
  Mic,
  MicOff,
  Send,
} from 'lucide-react';
import type {
  AiEngineSource,
  ConceptNode,
  FeynmanFeedback,
  SocraticPrompt,
} from '../types/bridgelearn';

interface SocraticCoachProps {
  unitTitle: string;
  prompts: SocraticPrompt[];
  concepts: ConceptNode[];
  onEvaluateFeynman: (
    explanation: string
  ) => Promise<{ data: FeynmanFeedback; source: AiEngineSource; fallbackReason?: string }>;
  onMasteryAchieved: (score: number) => void;
  linkedBlockTitle?: string;
  onMarkLinkedBlockDone?: () => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => SpeechRecognitionInstanceLike) | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstanceLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstanceLike;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function SocraticCoach({
  unitTitle,
  prompts,
  concepts,
  onEvaluateFeynman,
  onMasteryAchieved,
  linkedBlockTitle,
  onMarkLinkedBlockDone,
}: SocraticCoachProps) {
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>({});
  const [explanation, setExplanation] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState<FeynmanFeedback | null>(null);
  const [feedbackSource, setFeedbackSource] = useState<AiEngineSource | null>(null);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);

  const SpeechCtor = getSpeechRecognitionCtor();

  useEffect(() => {
    setFeedback(null);
    setExplanation('');
    setRevealedHints({});
  }, [unitTitle]);

  const toggleVoiceInput = () => {
    if (!SpeechCtor) return;
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const rec = new SpeechCtor();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (event) => {
      const parts: string[] = [];
      for (let i = 0; i < event.results.length; i++) {
        const text = event.results[i]?.[0]?.transcript;
        if (text) parts.push(text);
      }
      if (parts.length > 0) {
        setExplanation((prev) => `${prev.trim()} ${parts.join(' ')}`.trim());
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!explanation.trim()) return;
    setEvaluating(true);
    try {
      const res = await onEvaluateFeynman(explanation);
      setFeedback(res.data);
      setFeedbackSource(res.source);
      onMasteryAchieved(res.data.score);
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <section
      aria-label="Socratic Tutor and Feynman Mastery Coach"
      className="space-y-5 rounded-2xl border border-teal-200 bg-white p-5 shadow-xs"
    >
      {/* Socratic Prompts */}
      <div>
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-teal-700" aria-hidden="true" />
          <h3 className="font-editorial text-xl font-bold text-slate-900">
            Socratic Checkpoints
          </h3>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Questions guide your reasoning instead of spoiling answers.
        </p>

        <div className="mt-3 space-y-2.5">
          {prompts.map((prompt) => {
            const showHint = Boolean(revealedHints[prompt.id]);
            return (
              <div
                key={prompt.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
              >
                <div className="text-xs font-bold uppercase tracking-wide text-teal-800">
                  Target: {prompt.targetConcept}
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900">
                  {prompt.question}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedHints((prev) => ({
                      ...prev,
                      [prompt.id]: !prev[prompt.id],
                    }))
                  }
                  className="mt-2 inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-amber-800 hover:text-amber-950"
                >
                  <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{showHint ? 'Hide Hint' : 'Need a Nudge? Reveal Hint'}</span>
                </button>
                {showHint && (
                  <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-950">
                    {prompt.hint}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Feynman Teach-It-Back */}
      <div className="border-t border-slate-200 pt-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <h3 className="font-editorial text-xl font-bold text-slate-900">
              Feynman “Explain It Back” Check
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {concepts.length} target concepts
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Explain <strong>{unitTitle}</strong> in plain words as if teaching a classmate. Score 60+ to earn mastery.
        </p>

        <form onSubmit={handleSubmit} className="mt-3 space-y-3">
          <label htmlFor="feynman-textarea" className="sr-only">
            Your explanation of {unitTitle}
          </label>
          <textarea
            id="feynman-textarea"
            rows={4}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            placeholder="Example: First, glycolysis breaks glucose into pyruvate in the cytosol, and then mitochondria..."
            className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:outline-none"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            {SpeechCtor ? (
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                  listening
                    ? 'border-red-300 bg-red-50 text-red-800'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {listening ? (
                  <>
                    <MicOff className="h-4 w-4" aria-hidden="true" />
                    <span>Stop Listening</span>
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4" aria-hidden="true" />
                    <span>Speak Explanation</span>
                  </>
                )}
              </button>
            ) : (
              <span className="text-xs text-slate-500">
                Tip: include cause-and-effect words like “because” or “so”.
              </span>
            )}

            <button
              type="submit"
              disabled={evaluating || !explanation.trim()}
              className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {evaluating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Evaluating...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Check My Mastery</span>
                </>
              )}
            </button>
          </div>
        </form>

        {feedback && (
          <div
            className={`mt-4 rounded-xl border p-4 ${
              feedback.mastered
                ? 'border-emerald-300 bg-emerald-50/70'
                : 'border-amber-300 bg-amber-50/70'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-editorial text-2xl font-bold text-slate-900">
                  Mastery Score: {feedback.score}/100
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                    feedback.mastered
                      ? 'bg-emerald-700 text-white'
                      : 'bg-amber-700 text-white'
                  }`}
                >
                  {feedback.mastered ? 'Mastered' : 'Keep Building'}
                </span>
              </div>
              {feedbackSource && (
                <span className="text-[11px] font-medium text-slate-600">
                  Scored by {feedbackSource === 'gemini' ? 'Gemini 2.5 Flash' : 'Local Smart Engine'}
                </span>
              )}
            </div>

            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/80 ring-1 ring-slate-200">
              <div
                className={`h-full transition-all ${
                  feedback.mastered ? 'bg-emerald-600' : 'bg-amber-500'
                }`}
                style={{ width: `${feedback.score}%` }}
              />
            </div>

            <p className="mt-3 text-sm text-slate-800">{feedback.strengths}</p>
            <p className="mt-1.5 text-xs font-medium text-slate-700">
              <strong>Next step:</strong> {feedback.nextStepHint}
            </p>

            {(feedback.coveredConcepts.length > 0 || feedback.missedConcepts.length > 0) && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {feedback.coveredConcepts.map((c) => (
                  <span
                    key={`cov-${c}`}
                    className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-900"
                  >
                    Covered: {c}
                  </span>
                ))}
                {feedback.missedConcepts.map((c) => (
                  <span
                    key={`miss-${c}`}
                    className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900"
                  >
                    Missing: {c}
                  </span>
                ))}
              </div>
            )}

            {feedback.mastered && linkedBlockTitle && onMarkLinkedBlockDone && (
              <button
                type="button"
                onClick={onMarkLinkedBlockDone}
                className="mt-3 flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>Mark Pacer Block Done: {linkedBlockTitle}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
