import { Award, CheckCircle2, Clock, ShieldCheck, TrendingUp } from 'lucide-react';
import type { LearnerLens, MasteryRecord, ScheduleSummary } from '../types/bridgelearn';

interface ProgressOverviewProps {
  mastery: MasteryRecord[];
  schedule: ScheduleSummary;
  lens: LearnerLens;
}

export function ProgressOverview({
  mastery,
  schedule,
  lens,
}: ProgressOverviewProps) {
  const completedBlocks = schedule.blocks.filter((b) => b.completed);
  const completedMinutes = completedBlocks.reduce(
    (acc, b) => acc + b.durationMinutes,
    0
  );
  const avgMastery =
    mastery.length > 0
      ? Math.round(mastery.reduce((acc, m) => acc + m.bestScore, 0) / mastery.length)
      : 0;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Clock className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>Focused Study Completed</span>
          </div>
          <div className="font-editorial mt-2 text-3xl font-bold text-slate-900">
            {completedMinutes} min
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {completedBlocks.length} of {schedule.blocks.length} micro-blocks finished
          </p>
        </div>

        <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <Award className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>Feynman Mastery Avg</span>
          </div>
          <div className="font-editorial mt-2 text-3xl font-bold text-slate-900">
            {avgMastery}%
          </div>
          <p className="mt-1 text-xs text-slate-600">
            {mastery.length} topic(s) assessed via Teach-It-Back
          </p>
        </div>

        <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <TrendingUp className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>Schedule Health</span>
          </div>
          <div className="font-editorial mt-2 text-3xl font-bold text-slate-900">
            {schedule.overloadDaysCount === 0 ? 'Balanced' : `${schedule.overloadDaysCount} Overload`}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            10-day burnout threshold check
          </p>
        </div>

        <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-600">
            <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>Active Accessibility Lens</span>
          </div>
          <div className="font-editorial mt-2 text-3xl font-bold capitalize text-slate-900">
            {lens}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Atkinson Hyperlegible + WCAG AA contrast
          </p>
        </div>
      </div>

      <section className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
        <h2 className="font-editorial text-2xl font-bold text-slate-900">
          Topic Mastery Log
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Scores are earned by explaining concepts back in your own words (not passive reading).
        </p>

        {mastery.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center text-sm text-slate-600">
            Complete a Feynman “Explain It Back” check in the Study Studio to record your first mastery score.
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {mastery.map((record) => (
              <div
                key={record.unitId}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    className={`h-5 w-5 ${
                      record.bestScore >= 60 ? 'text-emerald-600' : 'text-amber-600'
                    }`}
                    aria-hidden="true"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-900">{record.title}</div>
                    <div className="text-xs text-slate-600">
                      Attempts: {record.attempts} · Last practiced:{' '}
                      {new Date(record.lastPracticedAt).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    record.bestScore >= 60
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-amber-100 text-amber-900'
                  }`}
                >
                  Best: {record.bestScore}/100
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
