import { BookOpenCheck, CalendarClock, KeyRound, RotateCcw, Sparkles, TrendingUp } from 'lucide-react';
import type { AiEngineSource } from '../types/bridgelearn';

export type ActiveTab = 'studio' | 'pacer' | 'progress';

interface HeaderBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  aiSource: AiEngineSource;
  hasApiKey: boolean;
  onOpenAiSettings: () => void;
  onResetDemo: () => void;
}

export function HeaderBar({
  activeTab,
  onSelectTab,
  aiSource,
  hasApiKey,
  onOpenAiSettings,
  onResetDemo,
}: HeaderBarProps) {
  const navItems: Array<{ id: ActiveTab; label: string; icon: typeof BookOpenCheck }> = [
    { id: 'studio', label: 'Study Studio', icon: BookOpenCheck },
    { id: 'pacer', label: 'Syllabus Pacer', icon: CalendarClock },
    { id: 'progress', label: 'Mastery & Impact', icon: TrendingUp },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-teal-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
            <BookOpenCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-editorial text-2xl font-bold tracking-tight text-slate-900">
                BridgeLearn
              </span>
              <span className="hidden rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-teal-200 sm:inline-block">
                Education Track
              </span>
            </div>
            <p className="text-xs text-slate-600">
              Adaptive Accessibility Studio &amp; Burnout-Aware Academic Pacer
            </p>
          </div>
        </div>

        <nav aria-label="Primary workspace" className="flex items-center gap-1 rounded-xl bg-teal-50/70 p-1 ring-1 ring-teal-200/70">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-white hover:text-teal-800'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenAiSettings}
            className={`flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
              aiSource === 'gemini' || hasApiKey
                ? 'border-teal-300 bg-teal-50 text-teal-900 hover:bg-teal-100'
                : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
            title="Configure optional Gemini API key or use zero-key Local Smart Engine"
          >
            {aiSource === 'gemini' || hasApiKey ? (
              <Sparkles className="h-4 w-4 text-teal-700" aria-hidden="true" />
            ) : (
              <KeyRound className="h-4 w-4 text-amber-700" aria-hidden="true" />
            )}
            <span>
              {hasApiKey ? 'AI: Gemini 2.5 Flash' : 'AI: Local Engine (Free)'}
            </span>
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            aria-label="Reset demo workspace"
            title="Reset demo workspace to initial STEM samples"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
