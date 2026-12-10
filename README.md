# BridgeLearn

> **STEM2Connect AI Hackathon 2026 — Education Track**
> An adaptive accessibility study studio and burnout-aware academic pacer that turns dense STEM material and overwhelming syllabi into calm, Socratic mastery.
> **Live App:** https://bridgelearn-omega.vercel.app

![BridgeLearn Live Preview](docs/preview.png)

---

## The Problem
1 in 5 students navigates learning differences like ADHD or dyslexia, or studies STEM in a second language (ESL) — while nearly every student faces executive-function overload when multiple lab reports, problem sets, and exams collide in the same week. Traditional tools either dump dense walls of text without cognitive scaffolding or hand out direct homework answers that undermine real understanding.

## What BridgeLearn Does
BridgeLearn connects **how you plan your week** directly to **how you read and master difficult concepts**:

### 1. Adaptive Study Studio (Accessibility & Socratic Mastery)
- **4 Learner Lenses:** Switch any reading or pasted lecture note live between:
  - **Standard:** Clean editorial typography (`Atkinson Hyperlegible` + `Crimson Pro`).
  - **ADHD Focus Chunks:** Progressive single-chunk spotlight (`Chunk 1 of N`) with an integrated 10-minute focus sprint timer.
  - **Dyslexia-Friendly:** Warm cream paper tint (`#FDF8EC`), generous letter/word/line spacing, and optional **Bionic Stem Reading**.
  - **ESL Plain-English Bridge:** Simplifies dense academic connectors/clauses and highlights STEM jargon with an interactive Plain-English Glossary.
- **Read-Aloud Coach:** Browser-native Web Speech narration (`0.85x`–`1.3x`) with live sentence highlighting.
- **Interactive Concept Dependency Map:** Visual SVG concept graph; clicking any concept node focuses matching sentences in the reader and shows plain-language takeaways.
- **Socratic Checkpoints & Feynman "Explain It Back" Coach:** Guides reasoning with targeted questions and revealable hints instead of spoiling answers, then scores your typed or spoken explanation (0–100) for concept coverage and causal reasoning.

### 2. Burnout-Aware Syllabus Pacer (Academic Organization)
- **Messy Syllabus Parser:** Paste deadlines, course codes, and durations (`BIO 101 | Lab | due YYYY-MM-DD | 60m | hard`) to break heavy tasks into calm **15-minute micro-blocks**.
- **10-Day Workload & Burnout Heatmap:** Flags `Calm`, `Busy`, and `Overload` days against your chosen energy preset (*Low 30m*, *Balanced 45m*, *Deep Focus 90m*).
- **"I Fell Behind — Rebalance Week":** Calmly redistributes missed or overloaded blocks onto lighter upcoming days without guilt (and warns honestly if total hours exceed remaining capacity).
- **Direct Studio Deep-Link:** Click **Study Now** on any micro-block to jump straight into the Study Studio and mark the block done upon earning mastery.

---

## Hybrid AI Architecture (Works With or Without API Credits)
BridgeLearn uses a **Zero-Key-First Hybrid AI Engine**:
- **Local Smart Engine (Default, No API Key Needed):** Runs deterministic readability scoring (Flesch-Kincaid & cognitive load), STEM glossary matching, concept-edge extraction, ESL clause simplification, bionic word stem splitting, Socratic prompt generation, Feynman rubric grading, and burnout-aware schedule rebalancing locally in the browser.
- **Live Gemini 2.5 Flash (Optional BYOK):** Enter a free-tier Google Gemini API key via the **AI Settings** modal (stored only in `sessionStorage`) or `.env` (`VITE_GEMINI_API_KEY`) to enrich chunking, concept synthesis, and Feynman feedback. If rate-limited or offline, BridgeLearn automatically falls back to the Local Smart Engine.

---

## Running Locally

```bash
npm install
npm run dev
```

Run tests and production build verification:

```bash
npm test
npm run build
```

---

## AI Tools & APIs Disclosure (STEM2Connect Attribution)
In accordance with STEM2Connect AI Hackathon guidelines:
- **Runtime AI Feature:** Optional integration with **Google Gemini API (`gemini-2.5-flash`)** for passage structuring and Feynman explanation evaluation, paired with a custom client-side TypeScript NLP & scheduling engine (`src/engine/localNlp.ts`, `src/engine/syllabusPlanner.ts`) and browser **Web Speech API** (`speechSynthesis` & `SpeechRecognition`) for zero-credit accessibility.
- **AI Coding Assistant Attribution:** Built with **Antigravity (Gemini 4 Hydrogen)** for architecture brainstorming, UI/UX accessibility tokens, TDD test-suite generation, React/TypeScript implementation, and documentation drafting. All code, tests, and production builds were reviewed and verified locally.
- **Demo Video Narration:** The submitted walkthrough video was automatically recorded on the live Vercel deployment using Playwright and narrated with neural text-to-speech (`edge-tts`).
