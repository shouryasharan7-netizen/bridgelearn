import { useState } from 'react';
import { CheckCircle2, KeyRound, ShieldCheck, X } from 'lucide-react';

interface AiSettingsModalProps {
  isOpen: boolean;
  apiKey: string;
  onSaveKey: (key: string) => void;
  onClose: () => void;
}

export function AiSettingsModal({
  isOpen,
  apiKey,
  onSaveKey,
  onClose,
}: AiSettingsModalProps) {
  const [draft, setDraft] = useState(apiKey);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-settings-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-teal-200 bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="ai-settings-title" className="font-editorial text-2xl font-bold text-slate-900">
                Hybrid AI Configuration
              </h2>
              <p className="text-sm text-slate-600">
                Works 100% free with zero API key, or upgrade with Gemini 2.5 Flash.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI settings"
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-sm text-teal-950">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>Zero-Key Local Smart Engine Always Ready</span>
            </div>
            <p className="mt-1 text-slate-700">
              Without a key, BridgeLearn runs deterministic readability scoring, STEM jargon
              bridging, concept-dependency graph extraction, Feynman mastery grading, and
              burnout-aware syllabus rebalancing locally in your browser.
            </p>
          </div>

          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="block text-sm font-semibold text-slate-800"
            >
              Optional Google Gemini API Key (session-only)
            </label>
            <input
              id="gemini-api-key-input"
              type="password"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="AIza..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            />
            <p className="mt-1.5 text-xs text-slate-600">
              Stored only in <code className="rounded bg-slate-100 px-1 py-0.5">sessionStorage</code>{' '}
              for this browser tab. Automatically falls back to the Local Smart Engine if rate-limited.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2">
          {apiKey && (
            <button
              type="button"
              onClick={() => {
                setDraft('');
                onSaveKey('');
                onClose();
              }}
              className="min-h-[44px] cursor-pointer rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Clear Key (Use Local)
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onSaveKey(draft.trim());
              onClose();
            }}
            className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-teal-700 px-5 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Save &amp; Apply</span>
          </button>
        </div>
      </div>
    </div>
  );
}
