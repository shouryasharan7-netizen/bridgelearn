# BridgeLearn Implementation Plan

> **For agentic workers:** Implementing BridgeLearn task-by-task using TDD (`test-driven-development`) and `verification-before-completion`.

**Goal:** Build BridgeLearn — an accessible adaptive study studio and burnout-aware academic pacer for the STEM2Connect AI Hackathon (Education track).

**Architecture:** Client-side React + TypeScript + Vite + Tailwind CSS application with zero-setup `localStorage` persistence, a deterministic local NLP & syllabus planning engine (`localNlp.ts`, `syllabusPlanner.ts`), a unified hybrid Gemini/Local AI facade (`aiProvider.ts`), and accessible multi-lens studio components.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4, Lucide React, Vitest.

**Spec:** `docs/superpowers/specs/2026-11-29-bridgelearn-design.md`

## Global Constraints
- Zero backend required: `npm install && npm run dev` must work immediately with no API key.
- WCAG AA accessibility: `Atkinson Hyperlegible` + `Crimson Pro`, >=4.5:1 contrast, visible focus rings, `aria-label` on icon buttons, `prefers-reduced-motion`.
- No emojis as UI icons — use `lucide-react` SVG icons exclusively.
- Transparent AI attribution and visible `"Live Gemini"` vs `"Local Smart Engine"` indicator.

## Review Focus
1. Empty, whitespace-only, or 3-word inputs pasted into Study Studio or Syllabus Pacer must return graceful fallback/validation instead of `NaN` or empty crashes.
2. Rebalancing a heavily overloaded week must never drop tasks or create infinite loops when remaining capacity is smaller than remaining minutes.
3. Gemini API returning HTTP 429/500 or non-JSON text must cleanly fall back to `localNlp` without throwing unhandled rejections.
4. `localStorage` containing corrupted JSON must recover silently to clean default state.
5. Browsers without `window.speechSynthesis` or `SpeechRecognition` must render cleanly without runtime `ReferenceError`.

---

### Task 1: Project Scaffolding & Design System Setup
- **Files:** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`, `src/types/bridgelearn.ts`
- **Steps:**
  - Initialize Vite + React + TypeScript + Tailwind CSS + Vitest + Lucide React.
  - Configure Google Fonts (`Crimson Pro`, `Atkinson Hyperlegible`, `JetBrains Mono`) and semantic CSS variables in `src/index.css` matching the verified Education Teal + Course Amber palette.
  - Define domain TypeScript interfaces in `src/types/bridgelearn.ts`.
  - Verify `npm test` (Vitest) and `npm run build` run cleanly.

### Task 2: Local NLP & Accessibility Engine (`src/engine/localNlp.ts`) — TDD
- **Files:** Create `src/engine/localNlp.test.ts`, `src/engine/localNlp.ts`, `src/data/stemGlossary.ts`
- **Interfaces:**
  - `analyzePassageLocal(title: string, text: string): StudyAnalysis`
  - `formatBionicWord(word: string): { lead: string; rest: string }`
  - `simplifyForEsl(sentences: string[]): string[]`
  - `evaluateFeynmanLocal(explanation: string, concepts: ConceptNode[]): FeynmanFeedback`
- **Steps:** Write failing unit tests for readability, concept graph extraction, ESL simplification, bionic splitting, empty/short inputs, and Feynman rubric scoring -> verify RED -> implement minimal clean code -> verify GREEN.

### Task 3: Burnout-Aware Syllabus Planner (`src/engine/syllabusPlanner.ts`) — TDD
- **Files:** Create `src/engine/syllabusPlanner.test.ts`, `src/engine/syllabusPlanner.ts`
- **Interfaces:**
  - `parseSyllabusText(raw: string, referenceDate?: Date): SyllabusTask[]`
  - `buildStudySchedule(tasks: SyllabusTask[], dailyBudgetMinutes: number, startDate?: Date): ScheduleSummary`
  - `rebalanceSchedule(blocks: StudyBlock[], dailyBudgetMinutes: number, fromDate?: Date): { blocks: StudyBlock[]; overflowMinutes: number; movedCount: number }`
- **Steps:** Write failing tests for messy syllabus parsing, burnout day detection, micro-block chunking, rebalancing missed blocks without duplicating completed blocks, and overloaded capacity overflow -> verify RED -> implement -> verify GREEN.

### Task 4: Hybrid AI Facade (`src/engine/aiProvider.ts`) & Sample STEM Packs (`src/data/samplePacks.ts`) — TDD
- **Files:** Create `src/engine/aiProvider.test.ts`, `src/engine/aiProvider.ts`, `src/data/samplePacks.ts`
- **Interfaces:**
  - `analyzeStudyPassage(title: string, text: string, apiKey?: string): Promise<AiResult<StudyAnalysis>>`
  - `evaluateFeynman(explanation: string, passageTitle: string, concepts: ConceptNode[], apiKey?: string): Promise<AiResult<FeynmanFeedback>>`
- **Steps:** Write failing tests verifying zero-key local mode, valid Gemini JSON parsing (mocked fetch), and automatic fallback on API/parse failure -> verify RED -> implement -> verify GREEN.

### Task 5: Storage & Application Shell + Header + AI Settings Modal
- **Files:** Create `src/utils/storage.ts`, `src/components/HeaderBar.tsx`, `src/components/AiSettingsModal.tsx`, `src/App.tsx`
- **Steps:** Build persistent state hook/storage with safe JSON recovery, top navigation switching between **Study Studio**, **Syllabus Pacer**, and **Progress & Mastery**, AI mode badge, and Gemini BYOK modal (stored in `sessionStorage` only).

### Task 6: Adaptive Study Studio Components
- **Files:** Create `src/components/AdaptiveReader.tsx`, `src/components/ConceptGraph.tsx`, `src/components/SocraticCoach.tsx`, `src/components/StudyStudio.tsx`
- **Steps:** Implement Learner Lens switcher (*Standard*, *ADHD Focus Chunks* + 10m timer, *Dyslexia-Friendly* + Bionic toggle, *ESL Plain-English* + inline glossary), Web Speech TTS with live sentence highlight, interactive clickable SVG Concept Graph, and Socratic + Feynman Coach (with SpeechRecognition mic when supported).

### Task 7: Burnout-Aware Syllabus Pacer Components
- **Files:** Create `src/components/SyllabusPacer.tsx`, `src/components/ProgressOverview.tsx`
- **Steps:** Implement syllabus importer, daily capacity & energy selector, 7–14 day Workload & Burnout Heatmap, micro-block checklist with **"Study Now"** deep-link into Study Studio, and **"I Fell Behind — Rebalance Week"** button with clear rebalance summary.

### Task 8: Hackathon Submission Docs & Final Verification
- **Files:** `README.md`, `DEVPOST_SUBMISSION.md`, `DEMO_SCRIPT.md`, `.env.example`
- **Steps:** Write comprehensive README with AI attribution disclosure, Devpost copy, and <=5m demo script; run full `npm test` and `npm run build`; run live dev server and verify UI/UX interactions in a real headless/browser check.
