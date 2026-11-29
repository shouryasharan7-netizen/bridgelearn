import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  Focus,
  Languages,
  Pause,
  Play,
  Sparkles,
  Square,
  Timer,
  Volume2,
} from 'lucide-react';
import { formatBionicWord } from '../engine/localNlp';
import type {
  ConceptNode,
  GlossaryEntry,
  LearnerLens,
  StudyAnalysis,
} from '../types/bridgelearn';

interface AdaptiveReaderProps {
  analysis: StudyAnalysis;
  lens: LearnerLens;
  onChangeLens: (lens: LearnerLens) => void;
  bionicEnabled: boolean;
  onToggleBionic: () => void;
  selectedConcept: ConceptNode | null;
  onSelectGlossaryTerm?: (entry: GlossaryEntry) => void;
}

const LENS_OPTIONS: Array<{
  id: LearnerLens;
  label: string;
  shortDesc: string;
  icon: typeof BookOpen;
}> = [
  { id: 'standard', label: 'Standard', shortDesc: 'Clean editorial layout', icon: BookOpen },
  { id: 'adhd', label: 'ADHD Focus', shortDesc: 'One chunk + 10m timer', icon: Focus },
  { id: 'dyslexia', label: 'Dyslexia Aid', shortDesc: 'Warm paper + spacing', icon: Eye },
  { id: 'esl', label: 'ESL Bridge', shortDesc: 'Plain English + glossary', icon: Languages },
];

function BionicSentence({ text, enabled }: { text: string; enabled: boolean }) {
  if (!enabled) return <>{text}</>;
  const tokens = text.split(/(\s+)/);
  return (
    <>
      {tokens.map((token, idx) => {
        if (/^\s+$/.test(token)) return <span key={idx}>{token}</span>;
        const { lead, rest } = formatBionicWord(token);
        return (
          <span key={idx}>
            <strong className="font-bold text-slate-950">{lead}</strong>
            <span>{rest}</span>
          </span>
        );
      })}
    </>
  );
}

export function AdaptiveReader({
  analysis,
  lens,
  onChangeLens,
  bionicEnabled,
  onToggleBionic,
  selectedConcept,
}: AdaptiveReaderProps) {
  const [activeChunkIndex, setActiveChunkIndex] = useState(0);
  const [speechRate, setSpeechRate] = useState(1);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingSentenceKey, setSpeakingSentenceKey] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(600);
  const [timerRunning, setTimerRunning] = useState(false);
  const [activeGlossary, setActiveGlossary] = useState<GlossaryEntry | null>(null);
  const speechAbortRef = useRef(false);

  const supportsSpeech =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    setActiveChunkIndex(0);
    setActiveGlossary(analysis.glossary[0] ?? null);
  }, [analysis.id, analysis.glossary]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  useEffect(() => {
    return () => {
      speechAbortRef.current = true;
      if (supportsSpeech) {
        window.speechSynthesis.cancel();
      }
    };
  }, [supportsSpeech]);

  const visibleChunks = useMemo(() => {
    if (lens === 'adhd') {
      const clamped = Math.min(activeChunkIndex, Math.max(0, analysis.chunks.length - 1));
      return [analysis.chunks[clamped]];
    }
    return analysis.chunks;
  }, [analysis.chunks, activeChunkIndex, lens]);

  const stopSpeech = () => {
    speechAbortRef.current = true;
    if (supportsSpeech) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setSpeakingSentenceKey(null);
  };

  const speakVisibleChunks = () => {
    if (!supportsSpeech) return;
    stopSpeech();
    speechAbortRef.current = false;

    const queue: Array<{ key: string; text: string }> = [];
    visibleChunks.forEach((chunk) => {
      const lines = lens === 'esl' ? chunk.eslSentences : chunk.sentences;
      lines.forEach((line, sIdx) => {
        queue.push({ key: `${chunk.id}-${sIdx}`, text: line });
      });
    });

    if (queue.length === 0) return;
    setIsSpeaking(true);

    const speakNext = (index: number) => {
      if (speechAbortRef.current || index >= queue.length) {
        setIsSpeaking(false);
        setSpeakingSentenceKey(null);
        return;
      }
      const item = queue[index];
      setSpeakingSentenceKey(item.key);
      const utterance = new SpeechSynthesisUtterance(item.text);
      utterance.rate = speechRate;
      utterance.onend = () => speakNext(index + 1);
      utterance.onerror = () => {
        setIsSpeaking(false);
        setSpeakingSentenceKey(null);
      };
      window.speechSynthesis.speak(utterance);
    };

    speakNext(0);
  };

  const formattedTimer = `${String(Math.floor(timerSeconds / 60)).padStart(2, '0')}:${String(
    timerSeconds % 60
  ).padStart(2, '0')}`;

  const useBionic = bionicEnabled || lens === 'dyslexia';

  return (
    <section
      aria-label="Adaptive Accessible Reader"
      className={`rounded-2xl border p-5 shadow-xs transition-colors sm:p-6 ${
        lens === 'dyslexia'
          ? 'dyslexia-surface border-amber-300 text-slate-900'
          : 'border-teal-200 bg-white text-slate-900'
      }`}
    >
      {/* Lens Switcher */}
      <div className="flex flex-col gap-3 border-b border-slate-200/80 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-slate-900">
              {analysis.title}
            </h2>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                {analysis.readability.wordCount} words
              </span>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                Grade {analysis.readability.gradeLevel}
              </span>
              <span
                className={`rounded-md px-2 py-0.5 font-semibold ${
                  analysis.readability.cognitiveLoad === 'Dense'
                    ? 'bg-amber-100 text-amber-900'
                    : analysis.readability.cognitiveLoad === 'Moderate'
                      ? 'bg-teal-100 text-teal-900'
                      : 'bg-emerald-100 text-emerald-900'
                }`}
              >
                Cognitive Load: {analysis.readability.cognitiveLoad}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleBionic}
            aria-pressed={useBionic}
            className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              useBionic
                ? 'border-teal-700 bg-teal-700 text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span>Bionic Stems: {useBionic ? 'On' : 'Off'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Learner lens modes">
          {LENS_OPTIONS.map((option) => {
            const Icon = option.icon;
            const selected = lens === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeLens(option.id)}
                aria-pressed={selected}
                className={`flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-left transition-all ${
                  selected
                    ? 'border-teal-700 bg-teal-50 text-teal-950 ring-1 ring-teal-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50/40'
                }`}
              >
                <Icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${
                    selected ? 'text-teal-700' : 'text-slate-500'
                  }`}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold">{option.label}</div>
                  <div className="truncate text-[11px] text-slate-600">{option.shortDesc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Audio Coach & ADHD Focus Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50/90 px-3.5 py-2.5 ring-1 ring-slate-200/80">
        <div className="flex flex-wrap items-center gap-2">
          <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-700">Read-Aloud Coach:</span>
          {supportsSpeech ? (
            <>
              <button
                type="button"
                onClick={isSpeaking ? stopSpeech : speakVisibleChunks}
                className="flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800"
              >
                {isSpeaking ? (
                  <>
                    <Square className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Listen</span>
                  </>
                )}
              </button>
              <div className="flex items-center gap-1" role="group" aria-label="Speech speed">
                {[0.85, 1, 1.15, 1.3].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeechRate(rate)}
                    className={`min-h-[32px] cursor-pointer rounded-md px-2 py-1 text-xs font-medium ${
                      speechRate === rate
                        ? 'bg-teal-100 font-bold text-teal-900'
                        : 'text-slate-600 hover:bg-slate-200/70'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </>
          ) : (
            <span className="text-xs text-slate-500">
              Audio narration unavailable in this browser.
            </span>
          )}
        </div>

        {lens === 'adhd' && (
          <div className="flex items-center gap-2">
            <Timer className="h-4 w-4 text-amber-700" aria-hidden="true" />
            <span className="font-code text-sm font-semibold text-slate-800">
              {formattedTimer}
            </span>
            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              {timerRunning ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Pause Sprint</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Start 10m Sprint</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Selected Concept Filter Banner */}
      {selectedConcept && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-teal-300 bg-teal-50/80 px-4 py-2.5 text-xs text-teal-950">
          <div>
            <span className="font-bold">Concept Focus: {selectedConcept.label}</span>
            <span className="ml-2 text-slate-700">{selectedConcept.summary}</span>
          </div>
        </div>
      )}

      {/* Chunks Display */}
      <div className="mt-5 space-y-4">
        {visibleChunks.map((chunk) => {
          const lines = lens === 'esl' ? chunk.eslSentences : chunk.sentences;
          return (
            <article
              key={chunk.id}
              className={`rounded-xl border p-4 ${
                lens === 'dyslexia'
                  ? 'border-amber-200 bg-amber-50/40'
                  : 'border-slate-200 bg-slate-50/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-editorial text-lg font-bold text-teal-950">
                  {chunk.title}
                </h3>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
                  ~{chunk.estimatedMinutes} min
                </span>
              </div>

              <div className="mt-3 space-y-2.5 text-base leading-relaxed">
                {lines.map((sentence, sIdx) => {
                  const key = `${chunk.id}-${sIdx}`;
                  const isActiveSpeech = speakingSentenceKey === key;
                  const matchesConcept =
                    selectedConcept &&
                    sentence
                      .toLowerCase()
                      .includes(selectedConcept.label.toLowerCase().split(' ')[0]);

                  return (
                    <p
                      key={key}
                      className={`rounded-lg px-2 py-1 transition-colors ${
                        isActiveSpeech
                          ? 'bg-teal-100 text-slate-950 ring-1 ring-teal-500'
                          : matchesConcept
                            ? 'bg-amber-100/80 text-slate-950 ring-1 ring-amber-300'
                            : ''
                      }`}
                    >
                      <BionicSentence text={sentence} enabled={useBionic} />
                    </p>
                  );
                })}
              </div>

              <div className="mt-3 border-t border-slate-200/70 pt-2.5 text-xs text-slate-600">
                <span className="font-bold text-teal-800">Key takeaway: </span>
                <span>{chunk.keyTakeaway}</span>
              </div>
            </article>
          );
        })}
      </div>

      {/* ADHD Chunk Stepper */}
      {lens === 'adhd' && analysis.chunks.length > 1 && (
        <div className="mt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={activeChunkIndex === 0}
            onClick={() => setActiveChunkIndex((i) => Math.max(0, i - 1))}
            className="flex min-h-[44px] cursor-pointer items-center gap-1 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span>Previous Chunk</span>
          </button>
          <span className="text-xs font-semibold text-slate-600">
            Chunk {activeChunkIndex + 1} of {analysis.chunks.length}
          </span>
          <button
            type="button"
            disabled={activeChunkIndex >= analysis.chunks.length - 1}
            onClick={() =>
              setActiveChunkIndex((i) => Math.min(analysis.chunks.length - 1, i + 1))
            }
            className="flex min-h-[44px] cursor-pointer items-center gap-1 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>Next Chunk</span>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Plain-English STEM Glossary */}
      {analysis.glossary.length > 0 && (
        <div className="mt-5 rounded-xl border border-teal-200 bg-teal-50/60 p-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-teal-900">
            <Languages className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>Plain-English Jargon Bridge ({analysis.glossary.length} terms detected)</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {analysis.glossary.map((entry) => {
              const active = activeGlossary?.term === entry.term;
              return (
                <button
                  key={entry.term}
                  type="button"
                  onClick={() => setActiveGlossary(entry)}
                  className={`min-h-[36px] cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-teal-700 text-white'
                      : 'bg-white text-teal-900 ring-1 ring-teal-300 hover:bg-teal-100'
                  }`}
                >
                  {entry.term}
                </button>
              );
            })}
          </div>
          {activeGlossary && (
            <p className="mt-3 rounded-lg bg-white p-3 text-sm text-slate-800 ring-1 ring-teal-200/80">
              <strong className="capitalize text-teal-900">{activeGlossary.term}: </strong>
              {activeGlossary.plainDefinition}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
