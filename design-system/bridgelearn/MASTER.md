# Design System Master File: BridgeLearn

> **LOGIC:** Grounded in UI/UX Pro Max Education LMS (`#0D9488` / `#0F766E` Teal + Course Amber) and Academic/Research typography (`Crimson Pro` + `Atkinson Hyperlegible`).

## Global Rules
- **Pattern:** Unified Study Studio + Academic Analytics Dashboard
- **Primary Style:** Flat Design + Accessible & Ethical + Swiss Clarity
- **Primary CTA:** `#0F766E` (Deep Teal, 5.4:1 contrast with `#FFFFFF`)
- **Secondary / Focus:** `#0D9488` (Teal Accent)
- **Course / Alert Amber:** `#D97706`
- **Mastery Green:** `#16A34A`
- **Burnout Alert Red:** `#DC2626`
- **Background:** `#F0FDFA` / `#F8FAFC`
- **Card Surface:** `#FFFFFF` (Dyslexia Paper override: `#FDF8EC`)
- **Foreground Ink:** `#0F172A` / `#134E4A`
- **Muted Ink:** `#475569`
- **Border:** `#CCFBF1` / `#CBD5E1`
- **Heading Font:** `Crimson Pro`, serif
- **Body / Accessible Font:** `Atkinson Hyperlegible`, sans-serif
- **Monospace Font:** `JetBrains Mono`, monospace

## Accessibility & Polish Checklist
- Zero emojis as UI icons (use `lucide-react` SVGs exclusively)
- Visible focus rings (`focus-visible:ring-2 focus-visible:ring-teal-700`)
- Minimum 44x44px touch targets on primary interactive buttons
- Respect `prefers-reduced-motion`
- Contrast >= 4.5:1 across light and dyslexia-cream modes
