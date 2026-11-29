# BridgeLearn — Design Specification

**Date:** 2026-11-29
**Event:** STEM2Connect AI Hackathon 2026 (Education Track)
**Workspace:** `/Users/shouryasharan/.gemini/antigravity/scratch/bridgelearn`

## 1. Problem & Goal
1 in 5 students has a learning difference (ADHD, dyslexia) or learns in a second language (ESL), while nearly all students face executive-function overload from dense STEM readings and unstructured syllabi. **BridgeLearn** is a calm, accessible learning studio and burnout-aware study pacer that bridges *weekly academic planning* directly into *adaptive, Socratic mastery*.

## 2. Core User Flows

### Flow A: Burnout-Aware Syllabus Pacer (Academic Organization)
1. Student pastes messy syllabus text (assignments, exams, dates, estimated hours/difficulty) OR selects a preloaded semester pack.
2. `syllabusPlanner.ts` parses items into `SyllabusTask[]`, calculates a **7–14 day Workload & Burnout Heatmap** (flagging days exceeding daily capacity), and decomposes each task into **10–15 minute micro-blocks** (`StudyBlock[]`) calibrated to the student's daily time budget (`30–180 min/day`) and energy mode (`Low`, `Balanced`, `Deep Focus`).
3. **"I Fell Behind — Rebalance Week"**: Moves incomplete past-due or skipped blocks onto upcoming lighter days without exceeding burnout thresholds where capacity permits, and clearly reports any overflow if total hours exceed remaining days.
4. Clicking **"Study Now"** on any micro-block opens its linked reading/topic directly inside the **Adaptive Study Studio**.

### Flow B: Adaptive Study Studio (Learning, Accessibility & Tutoring)
1. Student pastes any dense STEM lecture note, textbook excerpt, or assignment prompt OR loads one of 4 curated STEM sample packs (*AP Biology: Cellular Respiration*, *Intro CS: Recursion & Big-O*, *Calculus: Chain Rule*, *Climate Science: Carbon Cycle*).
2. **Learner Lens Switcher** transforms the reading live:
   - **Standard:** Clean editorial view (`Atkinson Hyperlegible` + `Crimson Pro`).
   - **ADHD Focus Chunks:** Progressive single-chunk focus spotlight with chunk navigation (`1 of N`), cognitive load badge, and 10-minute focus sprint timer.
   - **Dyslexia-Friendly:** Warm cream paper tint (`#FDF8EC`), increased letter/word/line spacing, and optional **Bionic Reading** emphasis (bolding leading word stems).
   - **ESL Plain-English Bridge:** Breaks long nested sentences into shorter plain-English clauses and highlights STEM jargon with inline plain-language definitions.
3. **Read-Aloud Coach:** Browser-native `window.speechSynthesis` reads the active chunk or full passage at selectable speed (`0.85x`, `1.0x`, `1.15x`, `1.3x`) with live sentence highlighting and clean stop/pause controls.
4. **Interactive Concept Map:** Visual SVG node-link graph extracted from the passage (`ConceptNode[]`, `ConceptEdge[]`). Clicking any node highlights matching sentences in the reader and displays a crisp 1-sentence plain-English takeaway + prerequisites.
5. **Socratic & Feynman Mastery Check:**
   - **Socratic Tutor:** Generates 2–3 scaffolded conceptual questions (never gives away direct homework answers; offers progressive hints).
   - **Feynman "Explain It Back" Check:** Student explains the topic in their own words (typed or via browser `SpeechRecognition` when supported) and receives a **Concept Coverage & Clarity Score (0–100)**, missed concepts list, and a **Mastery Badge**.
   - Completing a Feynman check (score >= 60) updates topic mastery (`MasteryRecord`) and can mark the linked Pacer micro-block complete.

## 3. Hybrid AI Architecture (Zero-Key + Live Gemini)
- `aiProvider.ts` exposes a single async interface (`analyzeStudyPassage`, `evaluateFeynmanExplanation`, `parseSyllabusWithAi`).
- **Live AI Mode:** When the user provides a Google Gemini API key (stored in `sessionStorage` or `import.meta.env.VITE_GEMINI_API_KEY`), calls `gemini-2.5-flash` via `generativelanguage.googleapis.com` REST API with strict JSON schema extraction and validation.
- **Zero-Key Local Smart Engine (Default / Fallback):**
  - `localNlp.ts` performs deterministic readability scoring (Flesch-Kincaid Grade Level, average sentence length, jargon density), keyword & co-occurrence concept graph extraction, STEM jargon dictionary matching, sentence-splitting ESL simplification, bionic stem formatting, Socratic question templating, and semantic keyword/reasoning Feynman scoring.
  - If Gemini fails (missing key, offline, HTTP error, malformed JSON), `aiProvider.ts` transparently falls back to `localNlp.ts` and surfaces an informative status indicator (`"Local Smart Engine (No API Key Required)"` vs `"Live Gemini 2.5 Flash"`).

## 4. Visual & Accessibility System
- Grounded in `ui-ux-pro-max` Education LMS + Academic/Research pairing:
  - Fonts: `Crimson Pro` (headings) + `Atkinson Hyperlegible` (body & accessible UI) + `JetBrains Mono` (code/CS snippets).
  - Colors: Calm Studio Mint `#F0FDFA` / `#F8FAFC` base, Pure White `#FFFFFF` cards, Deep Teal `#0F766E` primary (WCAG AA >= 4.5:1 contrast with white text), Course Amber `#D97706`, Mastery Green `#16A34A`, Burnout Alert `#DC2626`.
  - Dyslexia mode paper override: `#FDF8EC` warm cream with `#1E293B` ink.
  - Strict WCAG AA: visible focus rings, `aria-label` on icon-only controls, `prefers-reduced-motion` support, minimum 44x44px hit targets on primary controls, zero emoji-as-UI-icons (Lucide SVGs only).

## 5. Error Handling & Edge Cases
- Empty or ultra-short passage (< 10 words): friendly validation message; never crashes concept graph or readability math.
- Messy/un-dated syllabus lines: defaults missing dates gracefully across the next 7 days and normalizes malformed durations.
- Overloaded week where even rebalancing exceeds daily budget: displays honest burnout warning banner with suggested budget adjustment.
- Unsupported browser Web Speech / SpeechRecognition: hides unsupported voice-input button cleanly while keeping typed mode 100% functional.
- Corrupted `localStorage` state: safe JSON parse with automatic recovery to default sample state.

## 6. Testing & Verification Plan
- **Vitest Unit & Integration Tests:**
  - `localNlp.test.ts`: readability edge cases (empty/short/dense text), concept graph extraction, ESL simplification, bionic stem logic, Feynman scoring accuracy.
  - `syllabusPlanner.test.ts`: messy syllabus parsing, burnout day detection, micro-block splitting, week rebalancing without duplicating completed blocks, overflow warning.
  - `aiProvider.test.ts`: fallback behavior when no key is set, fallback on Gemini API error/malformed JSON, and valid Gemini response parsing.
- **Build & Browser Verification:** `npm run test`, `npm run build` (TypeScript + Vite production bundle), plus live browser walkthrough against running dev server.
