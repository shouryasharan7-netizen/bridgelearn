# Devpost Submission Copy — BridgeLearn

Use the sections below directly in your STEM2Connect AI Hackathon 2026 Devpost form.

---

## Project Name
**BridgeLearn**

## Elevator Pitch / Tagline
An adaptive accessibility study studio and burnout-aware academic pacer that turns overwhelming STEM readings and syllabi into calm, Socratic mastery.

## Primary Track
**Education** *(learning, accessibility, tutoring, and academic organization)*

## Built With
`react`, `typescript`, `vite`, `tailwindcss`, `vitest`, `lucide-react`, `google-gemini-api`, `web-speech-api`

---

## Inspiration (The Problem We Chose)
Nearly 1 in 5 students navigates ADHD, dyslexia, or studies STEM in a second language (ESL), while almost every student experiences executive-function paralysis when multiple lab reports, problem sets, and exams collide in the same week. Most AI study tools either dump long, unstructured summaries or hand out direct homework answers — hurting both accessibility and real learning. We wanted to build a calm, inclusive workspace that bridges *weekly time planning* directly into *accessible, anti-cheating mastery*.

## What It Does (How Our Project Solves It)
BridgeLearn connects two tightly integrated workspaces:
1. **Burnout-Aware Syllabus Pacer:** Students paste messy syllabus deadlines or use the sample semester pack, set their energy budget (*Low 30m*, *Balanced 45m*, *Deep Focus 90m*), and view a **10-Day Workload & Burnout Heatmap**. Heavy assignments are split into **15-minute micro-blocks**. When life happens, clicking **"I Fell Behind — Rebalance Week"** calmly moves missed blocks onto lighter days. Clicking **"Study Now"** launches that exact topic in the Study Studio.
2. **Adaptive Study Studio:** Students switch any STEM passage live across four **Learner Lenses** (*Standard*, *ADHD Focus Chunks + 10m timer*, *Dyslexia-Friendly Warm Paper + Bionic Reading*, and *ESL Plain-English Bridge + STEM Jargon Glossary*), listen via **Read-Aloud Coach** with live sentence highlighting, explore an **Interactive Concept Dependency Map**, answer **Socratic Checkpoints** (with hints instead of answer-spoiling), and prove mastery through a **Feynman "Explain It Back" Check** (typed or spoken).

## How We Used AI
- **In-App Hybrid AI:** BridgeLearn supports **Google Gemini (`gemini-2.5-flash`)** via an optional session-only API key for richer passage structuring and Feynman evaluation, while shipping a custom **Zero-Key Local Smart Engine** (readability scoring, concept-edge extraction, ESL simplification, bionic formatting, Feynman semantic/causal rubric grading, and capacity-aware schedule rebalancing) plus browser **Web Speech API** so every judge and student can run 100% of features with zero API credits.
- **AI Coding Assistant Attribution:** We used **Antigravity (Gemini 4 Hydrogen)** to help design the architecture, enforce WCAG AA UI/UX standards (`Atkinson Hyperlegible` + `Crimson Pro`), write unit tests with Vitest using TDD, and accelerate React/TypeScript implementation. Every test and production build was verified locally.
- **Demo Video Attribution:** Our live demo video (`https://bridgelearn-omega.vercel.app`) was captured via automated browser walkthrough (Playwright) with neural text-to-speech narration (`edge-tts`).

## Challenges We Ran Into
- Designing an accessible UI that adapts typography, spacing, chunking, and audio highlighting without feeling cluttered.
- Ensuring the syllabus rebalancer handles overloaded weeks honestly (warning when remaining hours exceed remaining capacity before deadlines rather than silently dropping tasks).
- Guaranteeing a seamless fallback between live Gemini API JSON responses and our local deterministic engine.

## Accomplishments That We're Proud Of
- Zero-setup, zero-paywall experience: anyone can clone and test every AI and accessibility feature immediately.
- Linking executive-function planning (15-min micro-blocks) directly to active recall (Feynman Teach-It-Back mastery).
- Full automated Vitest coverage across NLP analysis, syllabus rebalancing, corrupted storage recovery, and AI fallback handling.

## What We Learned
Good educational AI shouldn't replace student thinking — it should lower cognitive friction (through chunking, plain-language bridging, and calm pacing) while raising active recall through Socratic questioning and Feynman explanations.

## What's Next for BridgeLearn
- PDF and `.ics` calendar import/export for university LMS platforms (Canvas, Google Classroom).
- Multilingual ESL glossary translations (Spanish, Hindi, Mandarin, Arabic).
- Spaced-repetition (SM-2) review reminders synced to upcoming exam dates.
