import { useEffect, useMemo, useState } from 'react';
import {
  getDefaultSampleSyllabus,
  SAMPLE_STUDY_PACKS,
} from './data/samplePacks';
import { analyzeStudyPassage, evaluateFeynman } from './engine/aiProvider';
import { analyzePassageLocal } from './engine/localNlp';
import {
  addDays,
  buildStudySchedule,
  formatIsoDate,
  parseSyllabusText,
  rebalanceSchedule,
  summarizeSchedule,
} from './engine/syllabusPlanner';
import { AiSettingsModal } from './components/AiSettingsModal';
import { HeaderBar, type ActiveTab } from './components/HeaderBar';
import { ProgressOverview } from './components/ProgressOverview';
import { StudyStudio } from './components/StudyStudio';
import { SyllabusPacer } from './components/SyllabusPacer';
import type {
  AiEngineSource,
  EnergyMode,
  LearnerLens,
  MasteryRecord,
  StudyAnalysis,
  StudyBlock,
} from './types/bridgelearn';
import {
  clearSavedState,
  loadSessionApiKey,
  safeLoadState,
  safeSaveState,
  saveSessionApiKey,
  type PersistedBridgeState,
} from './utils/storage';

function buildDefaultState(): PersistedBridgeState {
  const now = new Date();
  const syllabusText = getDefaultSampleSyllabus(now);
  const tasks = parseSyllabusText(syllabusText, now);
  const schedule = buildStudySchedule(tasks, 45, now);
  return {
    dailyBudgetMinutes: 45,
    energyMode: 'balanced',
    lens: 'standard',
    bionicEnabled: false,
    syllabusText,
    blocks: schedule.blocks,
    mastery: [],
  };
}

export function App() {
  const defaultState = useMemo(() => buildDefaultState(), []);
  const [persisted, setPersisted] = useState<PersistedBridgeState>(() =>
    safeLoadState(
      typeof window !== 'undefined' ? window.localStorage : undefined,
      defaultState
    )
  );

  const [activeTab, setActiveTab] = useState<ActiveTab>('studio');
  const [activePackId, setActivePackId] = useState<string>(SAMPLE_STUDY_PACKS[0].id);
  const [analysis, setAnalysis] = useState<StudyAnalysis>(() =>
    analyzePassageLocal(SAMPLE_STUDY_PACKS[0].title, SAMPLE_STUDY_PACKS[0].text)
  );
  const [linkedBlockId, setLinkedBlockId] = useState<string | null>(null);

  const [apiKey, setApiKey] = useState<string>(() => loadSessionApiKey());
  const [aiSource, setAiSource] = useState<AiEngineSource>('local');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [rebalanceNotice, setRebalanceNotice] = useState<string | null>(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  useEffect(() => {
    safeSaveState(
      typeof window !== 'undefined' ? window.localStorage : undefined,
      persisted
    );
  }, [persisted]);

  const schedule = useMemo(
    () =>
      summarizeSchedule(
        persisted.blocks,
        persisted.dailyBudgetMinutes,
        new Date()
      ),
    [persisted.blocks, persisted.dailyBudgetMinutes]
  );

  const linkedBlock = persisted.blocks.find((b) => b.id === linkedBlockId);

  const runAnalysis = async (title: string, text: string, packId: string) => {
    setActivePackId(packId);
    setIsAnalyzing(true);
    setStatusBanner(null);
    try {
      const result = await analyzeStudyPassage(title, text, apiKey);
      setAnalysis(result.data);
      setAiSource(result.source);
      if (result.fallbackReason) {
        setStatusBanner(result.fallbackReason);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectPack = (packId: string) => {
    const pack = SAMPLE_STUDY_PACKS.find((p) => p.id === packId);
    if (!pack) return;
    setLinkedBlockId(null);
    void runAnalysis(pack.title, pack.text, pack.id);
  };

  const handleAnalyzeCustom = async (title: string, text: string) => {
    setLinkedBlockId(null);
    await runAnalysis(title, text, 'custom');
  };

  const handleMasteryAchieved = (unitId: string, title: string, score: number) => {
    setPersisted((prev) => {
      const existing = prev.mastery.find((m) => m.unitId === unitId);
      const nextMastery: MasteryRecord[] = existing
        ? prev.mastery.map((m) =>
            m.unitId === unitId
              ? {
                  ...m,
                  bestScore: Math.max(m.bestScore, score),
                  attempts: m.attempts + 1,
                  lastPracticedAt: new Date().toISOString(),
                }
              : m
          )
        : [
            ...prev.mastery,
            {
              unitId,
              title,
              bestScore: score,
              attempts: 1,
              lastPracticedAt: new Date().toISOString(),
            },
          ];
      return { ...prev, mastery: nextMastery };
    });
  };

  const handleGenerateSchedule = (rawText: string) => {
    const tasks = parseSyllabusText(rawText, new Date());
    const nextSchedule = buildStudySchedule(
      tasks,
      persisted.dailyBudgetMinutes,
      new Date()
    );
    setPersisted((prev) => ({
      ...prev,
      syllabusText: rawText,
      blocks: nextSchedule.blocks,
    }));
    setRebalanceNotice(
      `Built ${nextSchedule.blocks.length} calm 15-minute micro-blocks across ${tasks.length} syllabus tasks.`
    );
  };

  const handleRebalance = () => {
    const result = rebalanceSchedule(
      persisted.blocks,
      persisted.dailyBudgetMinutes,
      new Date()
    );
    setPersisted((prev) => ({ ...prev, blocks: result.blocks }));
    if (result.overflowMinutes > 0) {
      setRebalanceNotice(
        `Moved ${result.movedCount} block(s). Warning: ${result.overflowMinutes} min still exceeds your daily budget before upcoming deadlines.`
      );
    } else if (result.movedCount > 0) {
      setRebalanceNotice(
        `Calmly rebalanced ${result.movedCount} missed or overloaded block(s) into upcoming light days.`
      );
    } else {
      setRebalanceNotice('Your week is already balanced within your daily capacity.');
    }
  };

  const handleSimulateMissedDay = () => {
    const yesterday = formatIsoDate(addDays(new Date(), -1));
    let shifted = 0;
    const nextBlocks = persisted.blocks.map((block) => {
      if (!block.completed && shifted < 2) {
        shifted++;
        return { ...block, scheduledDate: yesterday };
      }
      return block;
    });
    setPersisted((prev) => ({ ...prev, blocks: nextBlocks }));
    setRebalanceNotice(
      `Simulated ${shifted} missed block(s) from yesterday (${yesterday}). Click "Rebalance Week" to recover calmly.`
    );
  };

  const handleStudyBlockNow = (block: StudyBlock) => {
    setLinkedBlockId(block.id);
    const matchingPack =
      SAMPLE_STUDY_PACKS.find((p) => p.id === block.linkedPackId) ??
      SAMPLE_STUDY_PACKS[0];
    setActiveTab('studio');
    void runAnalysis(matchingPack.title, matchingPack.text, matchingPack.id);
  };

  const handleResetDemo = () => {
    clearSavedState(
      typeof window !== 'undefined' ? window.localStorage : undefined
    );
    const fresh = buildDefaultState();
    setPersisted(fresh);
    setLinkedBlockId(null);
    setStatusBanner(null);
    setRebalanceNotice('Workspace reset to clean STEM demo state.');
    void runAnalysis(
      SAMPLE_STUDY_PACKS[0].title,
      SAMPLE_STUDY_PACKS[0].text,
      SAMPLE_STUDY_PACKS[0].id
    );
  };

  return (
    <div className="min-h-screen bg-[#F0FDFA] text-slate-900">
      <HeaderBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        aiSource={aiSource}
        hasApiKey={Boolean(apiKey)}
        onOpenAiSettings={() => setAiModalOpen(true)}
        onResetDemo={handleResetDemo}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'studio' && (
          <StudyStudio
            analysis={analysis}
            activePackId={activePackId}
            lens={persisted.lens}
            bionicEnabled={persisted.bionicEnabled}
            isAnalyzing={isAnalyzing}
            statusBanner={statusBanner}
            linkedBlockTitle={linkedBlock && !linkedBlock.completed ? linkedBlock.title : undefined}
            onSelectPack={handleSelectPack}
            onAnalyzeCustom={handleAnalyzeCustom}
            onChangeLens={(lens: LearnerLens) =>
              setPersisted((prev) => ({ ...prev, lens }))
            }
            onToggleBionic={() =>
              setPersisted((prev) => ({ ...prev, bionicEnabled: !prev.bionicEnabled }))
            }
            onEvaluateFeynman={(explanation) =>
              evaluateFeynman(explanation, analysis.title, analysis.concepts, apiKey)
            }
            onMasteryAchieved={handleMasteryAchieved}
            onMarkLinkedBlockDone={() => {
              if (!linkedBlockId) return;
              setPersisted((prev) => ({
                ...prev,
                blocks: prev.blocks.map((b) =>
                  b.id === linkedBlockId ? { ...b, completed: true } : b
                ),
              }));
              setLinkedBlockId(null);
              setActiveTab('pacer');
            }}
          />
        )}

        {activeTab === 'pacer' && (
          <SyllabusPacer
            syllabusText={persisted.syllabusText}
            dailyBudgetMinutes={persisted.dailyBudgetMinutes}
            energyMode={persisted.energyMode}
            schedule={schedule}
            rebalanceNotice={rebalanceNotice}
            onChangeSyllabusText={(syllabusText) =>
              setPersisted((prev) => ({ ...prev, syllabusText }))
            }
            onGenerateSchedule={handleGenerateSchedule}
            onChangeBudget={(dailyBudgetMinutes) =>
              setPersisted((prev) => ({ ...prev, dailyBudgetMinutes }))
            }
            onChangeEnergy={(energyMode: EnergyMode) =>
              setPersisted((prev) => ({ ...prev, energyMode }))
            }
            onToggleBlock={(blockId) =>
              setPersisted((prev) => ({
                ...prev,
                blocks: prev.blocks.map((b) =>
                  b.id === blockId ? { ...b, completed: !b.completed } : b
                ),
              }))
            }
            onRebalance={handleRebalance}
            onSimulateMissedDay={handleSimulateMissedDay}
            onStudyBlockNow={handleStudyBlockNow}
          />
        )}

        {activeTab === 'progress' && (
          <ProgressOverview
            mastery={persisted.mastery}
            schedule={schedule}
            lens={persisted.lens}
          />
        )}
      </main>

      <AiSettingsModal
        isOpen={aiModalOpen}
        apiKey={apiKey}
        onSaveKey={(nextKey) => {
          setApiKey(nextKey);
          saveSessionApiKey(nextKey);
        }}
        onClose={() => setAiModalOpen(false)}
      />
    </div>
  );
}

export default App;
