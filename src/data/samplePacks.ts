import { addDays, formatIsoDate } from '../engine/syllabusPlanner';

export interface SampleStudyPack {
  id: string;
  course: string;
  title: string;
  level: string;
  text: string;
}

export const SAMPLE_STUDY_PACKS: SampleStudyPack[] = [
  {
    id: 'bio-respiration',
    course: 'BIO 101',
    title: 'Cellular Respiration & ATP Synthesis',
    level: 'AP / Intro Biology',
    text: 'Cellular respiration is the metabolic pathway cells use to convert glucose into usable ATP energy. First, glycolysis splits six-carbon glucose into two pyruvate molecules inside the cytosol without requiring oxygen. Next, pyruvate enters the mitochondria where the citric acid cycle strips high-energy electrons into NADH and FADH2 carriers. Finally, oxidative phosphorylation drives protons across the inner mitochondrial membrane to synthesize roughly thirty ATP molecules per glucose.',
  },
  {
    id: 'cs-recursion',
    course: 'CS 201',
    title: 'Recursion, Base Cases & Call Stack Growth',
    level: 'Intro Computer Science',
    text: 'Recursion solves a complex algorithm problem by breaking it into smaller identical subproblems until reaching a base case. Every recursive call pushes a new stack frame onto the call stack; however, forgetting a reachable base case causes stack overflow. Consequently, analyzing Big-O space complexity requires measuring the maximum call stack depth alongside the total number of subproblem calls.',
  },
  {
    id: 'calc-chain-rule',
    course: 'MATH 150',
    title: 'The Chain Rule for Composite Functions',
    level: 'Calculus I',
    text: 'The chain rule computes the derivative of a composite function where one function sits inside another. First, differentiate the outer function while keeping the inner expression unchanged; furthermore, multiply that rate by the derivative of the inner function. Conceptually, related rates propagate across layers because a tiny change in x triggers a scaled gradient through each nested step.',
  },
  {
    id: 'climate-carbon',
    course: 'CLIMATE 110',
    title: 'Carbon Sinks, Albedo & Feedback Loops',
    level: 'Environmental Science',
    text: 'Earth regulates atmospheric carbon through natural carbon sinks such as forests, soils, and deep oceans that absorb more carbon dioxide than they release. Meanwhile, polar ice sheets maintain high albedo by reflecting incoming solar radiation back into space; however, warming temperatures melt reflective ice and expose darker ocean water. Consequently, reduced albedo accelerates heat absorption and stresses ocean carbon sinks.',
  },
];

export function getDefaultSampleSyllabus(referenceDate: Date = new Date()): string {
  const d2 = formatIsoDate(addDays(referenceDate, 2));
  const d3 = formatIsoDate(addDays(referenceDate, 3));
  const d4 = formatIsoDate(addDays(referenceDate, 4));
  const d6 = formatIsoDate(addDays(referenceDate, 6));
  return [
    `BIO 101 | Cellular Respiration & ATP Lab | due ${d2} | 60m | hard`,
    `CS 201 | Recursion & Big-O Problem Set | due ${d3} | 45m | medium`,
    `MATH 150 | Chain Rule Practice Sheet | due ${d4} | 45m | medium`,
    `CLIMATE 110 | Carbon Sinks & Albedo Reflection | due ${d6} | 30m | easy`,
  ].join('\n');
}

export const DEFAULT_SAMPLE_SYLLABUS = getDefaultSampleSyllabus();
