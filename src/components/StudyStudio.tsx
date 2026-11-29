import { useState } from 'react';
import { FileText, Loader2, Sparkles } from 'lucide-react';
import { SAMPLE_STUDY_PACKS } from '../data/samplePacks';
import type {
  AiEngineSource,
  ConceptNode,
  FeynmanFeedback,
  LearnerLens,
  StudyAnalysis,
} from '../types/bridgelearn';
import { AdaptiveReader } from './AdaptiveReader';
import { ConceptGraph } from './ConceptGraph';
import { SocraticCoach } from './SocraticCoach';

interface StudyStudioProps {
  analysis: StudyAnalysis;
  activePackId: string;
  lens: LearnerLens;
  bionicEnabled: boolean;
  isAnalyzing: boolean;
  statusBanner: string | null;
  linkedBlockTitle?: string;
  onSelectPack: (packId: string) => void;
  onAnalyzeCustom: (title: string, text: string) => Promise<void>;
  onChangeLens: (lens: LearnerLens) => void;
  onToggleBionic: () => void;
  onEvaluateFeynman: (
    explanation: string
  ) => Promise<{ data: FeynmanFeedback; source: AiEngineSource; fallbackReason?: string }>;
  onMasteryAchieved: (unitId: string, title: string, score: number) => void;
  onMarkLinkedBlockDone?: () => void;
}

export function StudyStudio({
  analysis,
  activePackId,
  lens,
  bionicEnabled,
  isAnalyzing,
  statusBanner,
  linkedBlockTitle,
  onSelectPack,
  onAnalyzeCustom,
  onChangeLens,
  onToggleBionic,
  onEvaluateFeynman,
  onMasteryAchieved,
  onMarkLinkedBlockDone,
}: StudyStudioProps) {
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customText, setCustomText] = useState('');
  const [selectedConcept, setSelectedConcept] = useState<ConceptNode | null>(null);

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customText.trim()) return;
    await onAnalyzeCustom(customTitle.trim() || 'Custom Study Notes', customText);
    setSelectedConcept(null);
    setShowCustomInput(false);
  };

  return (
    <div className="space-y-5">
      {/* Sample Selector & Custom Input Toggle */}
      <div className="rounded-2xl border border-teal-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
              STEM Study Packs:
            </span>
            {SAMPLE_STUDY_PACKS.map((pack) => {
              const active = activePackId === pack.id;
              return (
                <button
                  key={pack.id}
                  type="button"
                  onClick={() => {
                    setSelectedConcept(null);
                    onSelectPack(pack.id);
                  }}
                  className={`min-h-[38px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-teal-700 bg-teal-700 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-teal-300 hover:bg-teal-50'
                  }`}
                >
                  {pack.course}: {pack.title.split('&')[0].trim()}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowCustomInput((v) => !v)}
            className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100"
          >
            <FileText className="h-4 w-4 text-amber-700" aria-hidden="true" />
            <span>{showCustomInput ? 'Close Custom Paste' : 'Paste Your Own Notes'}</span>
          </button>
        </div>

        {statusBanner && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-950">
            {statusBanner}
          </div>
        )}

        {showCustomInput && (
          <form onSubmit={handleCustomSubmit} className="mt-4 space-y-3 border-t border-slate-200 pt-4">
            <div>
              <label htmlFor="custom-study-title" className="block text-xs font-semibold text-slate-700">
                Topic Title
              </label>
              <input
                id="custom-study-title"
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="e.g., Thermodynamics & Entropy"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="custom-study-text" className="block text-xs font-semibold text-slate-700">
                Paste Lecture Notes, Textbook Excerpt, or Assignment Prompt
              </label>
              <textarea
                id="custom-study-text"
                rows={4}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Paste any dense STEM paragraph here to transform it into accessible chunks, concept maps, and Socratic prompts..."
                className="mt-1 w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isAnalyzing || !customText.trim()}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Transforming...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                    <span>Transform Into Study Studio</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Main 2-Column Studio */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <AdaptiveReader
            analysis={analysis}
            lens={lens}
            onChangeLens={onChangeLens}
            bionicEnabled={bionicEnabled}
            onToggleBionic={onToggleBionic}
            selectedConcept={selectedConcept}
          />
        </div>

        <div className="space-y-5 lg:col-span-5">
          <ConceptGraph
            concepts={analysis.concepts}
            edges={analysis.edges}
            selectedConceptId={selectedConcept?.id ?? null}
            onSelectConcept={setSelectedConcept}
          />
          <SocraticCoach
            unitTitle={analysis.title}
            prompts={analysis.socraticPrompts}
            concepts={analysis.concepts}
            onEvaluateFeynman={onEvaluateFeynman}
            onMasteryAchieved={(score) =>
              onMasteryAchieved(analysis.id, analysis.title, score)
            }
            linkedBlockTitle={linkedBlockTitle}
            onMarkLinkedBlockDone={onMarkLinkedBlockDone}
          />
        </div>
      </div>
    </div>
  );
}
