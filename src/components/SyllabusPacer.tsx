import { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BatteryCharging,
  CalendarClock,
  CheckCircle2,
  Circle,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { formatIsoDate } from '../engine/syllabusPlanner';
import type {
  EnergyMode,
  ScheduleSummary,
  StudyBlock,
} from '../types/bridgelearn';

interface SyllabusPacerProps {
  syllabusText: string;
  dailyBudgetMinutes: number;
  energyMode: EnergyMode;
  schedule: ScheduleSummary;
  rebalanceNotice: string | null;
  onChangeSyllabusText: (text: string) => void;
  onGenerateSchedule: (text: string) => void;
  onChangeBudget: (minutes: number) => void;
  onChangeEnergy: (mode: EnergyMode) => void;
  onToggleBlock: (blockId: string) => void;
  onRebalance: () => void;
  onSimulateMissedDay: () => void;
  onStudyBlockNow: (block: StudyBlock) => void;
}

const ENERGY_MODES: Array<{ id: EnergyMode; label: string; suggestedBudget: number }> = [
  { id: 'low', label: 'Low Energy (30m/day)', suggestedBudget: 30 },
  { id: 'balanced', label: 'Balanced (45m/day)', suggestedBudget: 45 },
  { id: 'focus', label: 'Deep Focus (90m/day)', suggestedBudget: 90 },
];

export function SyllabusPacer({
  syllabusText,
  dailyBudgetMinutes,
  energyMode,
  schedule,
  rebalanceNotice,
  onChangeSyllabusText,
  onGenerateSchedule,
  onChangeBudget,
  onChangeEnergy,
  onToggleBlock,
  onRebalance,
  onSimulateMissedDay,
  onStudyBlockNow,
}: SyllabusPacerProps) {
  const [showImporter, setShowImporter] = useState(false);
  const todayIso = formatIsoDate(new Date());
  const overdueCount = schedule.blocks.filter(
    (b) => !b.completed && b.scheduledDate < todayIso
  ).length;

  return (
    <div className="space-y-5">
      {/* Top Controls & Energy Budget */}
      <section
        aria-label="Burnout-Aware Capacity Controls"
        className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-teal-700" aria-hidden="true" />
              <h2 className="font-editorial text-2xl font-bold text-slate-900">
                Burnout-Aware Syllabus Pacer
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              Splits heavy deadlines into calm 15-minute micro-blocks calibrated to your daily capacity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowImporter((v) => !v)}
              className="min-h-[44px] cursor-pointer rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
            >
              {showImporter ? 'Hide Syllabus Text' : 'Edit / Paste Syllabus'}
            </button>

            <button
              type="button"
              onClick={onSimulateMissedDay}
              className="min-h-[44px] cursor-pointer rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100"
              title="Demo helper: move two uncompleted blocks to yesterday so you can test Rebalance"
            >
              Simulate Missed Day
            </button>

            <button
              type="button"
              onClick={onRebalance}
              className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>I Fell Behind — Rebalance Week</span>
            </button>
          </div>
        </div>

        {/* Energy & Budget Controls */}
        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-200/80 pt-4 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
              <BatteryCharging className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>Energy Preset</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {ENERGY_MODES.map((mode) => (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => {
                    onChangeEnergy(mode.id);
                    onChangeBudget(mode.suggestedBudget);
                  }}
                  aria-pressed={energyMode === mode.id}
                  className={`min-h-[38px] cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    energyMode === mode.id
                      ? 'border-teal-700 bg-teal-50 text-teal-950 ring-1 ring-teal-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wide text-slate-700">
              <label htmlFor="daily-budget-range">Daily Study Budget</label>
              <span className="font-code text-sm text-teal-900">
                {dailyBudgetMinutes} min / day
              </span>
            </div>
            <input
              id="daily-budget-range"
              type="range"
              min={30}
              max={150}
              step={15}
              value={dailyBudgetMinutes}
              onChange={(e) => onChangeBudget(Number(e.target.value))}
              className="mt-3 w-full accent-teal-700"
            />
          </div>
        </div>

        {rebalanceNotice && (
          <div className="mt-4 rounded-xl border border-teal-300 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-950">
            {rebalanceNotice}
          </div>
        )}

        {(schedule.overloadDaysCount > 0 || overdueCount > 0) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-950">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              {overdueCount > 0 && (
                <strong>{overdueCount} overdue block(s) detected. </strong>
              )}
              {schedule.overloadDaysCount > 0 && (
                <span>
                  {schedule.overloadDaysCount} day(s) exceed your {dailyBudgetMinutes}m burnout threshold.
                </span>
              )}{' '}
              Click <strong>Rebalance Week</strong> or raise your daily study budget slightly.
            </span>
          </div>
        )}

        {showImporter && (
          <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
            <label
              htmlFor="syllabus-paste-area"
              className="block text-xs font-semibold text-slate-700"
            >
              Syllabus Lines (Course | Task | due YYYY-MM-DD | minutes | difficulty)
            </label>
            <textarea
              id="syllabus-paste-area"
              rows={5}
              value={syllabusText}
              onChange={(e) => onChangeSyllabusText(e.target.value)}
              className="font-code w-full rounded-xl border border-slate-300 p-3 text-xs text-slate-900 focus:border-teal-700 focus:outline-none"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onGenerateSchedule(syllabusText);
                  setShowImporter(false);
                }}
                className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Rebuild 15-Min Micro-Plan</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 10-Day Workload & Burnout Heatmap */}
      <section
        aria-label="10-Day Workload Heatmap"
        className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-editorial text-xl font-bold text-slate-900">
            10-Day Workload &amp; Burnout Heatmap
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-600" /> Calm
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Busy
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-600" /> Overload
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5 lg:grid-cols-10">
          {schedule.dayLoads.map((day) => {
            const pct = Math.min(
              100,
              Math.round((day.totalMinutes / Math.max(1, day.capacityMinutes)) * 100)
            );
            const barClass =
              day.burnoutLevel === 'overload'
                ? 'bg-red-600'
                : day.burnoutLevel === 'busy'
                  ? 'bg-amber-500'
                  : 'bg-teal-600';

            return (
              <div
                key={day.date}
                className={`rounded-xl border p-2.5 ${
                  day.burnoutLevel === 'overload'
                    ? 'border-red-300 bg-red-50/70'
                    : day.burnoutLevel === 'busy'
                      ? 'border-amber-200 bg-amber-50/50'
                      : 'border-slate-200 bg-slate-50/60'
                }`}
              >
                <div className="font-code text-[11px] font-semibold text-slate-700">
                  {day.date.slice(5)}
                </div>
                <div className="mt-1 text-sm font-bold text-slate-900">
                  {day.totalMinutes}m
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white ring-1 ring-slate-200">
                  <div className={`h-full ${barClass}`} style={{ width: `${pct}%` }} />
                </div>
                <div className="mt-1.5 text-[10px] font-bold uppercase tracking-wide text-slate-700">
                  {day.burnoutLevel}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Micro-Block Action Queue */}
      <section
        aria-label="15-Minute Study Micro-Blocks"
        className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-editorial text-xl font-bold text-slate-900">
            Micro-Block Action Queue ({schedule.blocks.filter((b) => b.completed).length}/
            {schedule.blocks.length} done)
          </h3>
          <span className="text-xs text-slate-600">
            Total scheduled: <strong>{schedule.totalMinutes} min</strong>
          </span>
        </div>

        <div className="mt-4 divide-y divide-slate-200/80">
          {schedule.blocks.map((block) => {
            const isOverdue = !block.completed && block.scheduledDate < todayIso;
            return (
              <div
                key={block.id}
                className={`flex flex-wrap items-center justify-between gap-3 py-3 ${
                  block.completed ? 'opacity-65' : ''
                }`}
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleBlock(block.id)}
                    aria-label={
                      block.completed
                        ? `Mark ${block.title} incomplete`
                        : `Mark ${block.title} complete`
                    }
                    className="mt-0.5 flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg text-teal-700 hover:bg-teal-50"
                  >
                    {block.completed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" aria-hidden="true" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-400" aria-hidden="true" />
                    )}
                  </button>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-900 ring-1 ring-teal-200">
                        {block.course}
                      </span>
                      <span
                        className={`text-sm font-semibold ${
                          block.completed ? 'line-through text-slate-500' : 'text-slate-900'
                        }`}
                      >
                        {block.title}
                      </span>
                      {isOverdue && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                          Missed ({block.scheduledDate.slice(5)})
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs text-slate-600">
                      Planned: <span className="font-code">{block.scheduledDate}</span> · Due:{' '}
                      <span className="font-code">{block.dueDate}</span> · {block.durationMinutes} min
                    </div>
                  </div>
                </div>

                {!block.completed && (
                  <button
                    type="button"
                    onClick={() => onStudyBlockNow(block)}
                    className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-semibold text-teal-900 hover:bg-teal-100"
                  >
                    <span>Study Now</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
