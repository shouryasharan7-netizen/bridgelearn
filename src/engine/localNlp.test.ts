import { describe, expect, it } from 'vitest';
import {
  analyzePassageLocal,
  evaluateFeynmanLocal,
  formatBionicWord,
  simplifyForEsl,
} from './localNlp';

const SAMPLE_BIO_TEXT = `Cellular respiration is the metabolic pathway cells use to convert glucose into usable ATP energy. First, glycolysis splits six-carbon glucose into two pyruvate molecules inside the cytosol without requiring oxygen. Next, pyruvate enters the mitochondria where the citric acid cycle strips high-energy electrons into NADH and FADH2 carriers. Finally, oxidative phosphorylation drives protons across the inner mitochondrial membrane to synthesize roughly thirty ATP molecules per glucose.`;

describe('localNlp', () => {
  it('formats bionic words with bold lead stem and remaining tail', () => {
    expect(formatBionicWord('mitochondria')).toEqual({
      lead: 'mitoc',
      rest: 'hondria',
    });
    expect(formatBionicWord('a')).toEqual({ lead: 'a', rest: '' });
    expect(formatBionicWord('ATP.')).toEqual({ lead: 'AT', rest: 'P.' });
  });

  it('simplifies long academic sentences for ESL learners', () => {
    const simplified = simplifyForEsl([
      'First, glycolysis splits glucose into pyruvate; however, oxidative phosphorylation requires oxygen and synthesizes far more ATP molecules.',
    ]);
    expect(simplified.length).toBeGreaterThanOrEqual(2);
    expect(simplified.join(' ')).toMatch(/but/i);
  });

  it('extracts chunks, concepts, edges, glossary, readability, and socratic prompts from a STEM passage', () => {
    const result = analyzePassageLocal('Cellular Respiration', SAMPLE_BIO_TEXT);

    expect(result.title).toBe('Cellular Respiration');
    expect(result.chunks.length).toBeGreaterThanOrEqual(2);
    expect(result.concepts.length).toBeGreaterThanOrEqual(3);
    expect(result.edges.length).toBeGreaterThanOrEqual(1);
    expect(result.glossary.some((g) => g.term === 'glycolysis')).toBe(true);
    expect(result.socraticPrompts.length).toBeGreaterThanOrEqual(2);
    expect(result.readability.wordCount).toBeGreaterThan(40);
    expect(['Light', 'Moderate', 'Dense']).toContain(result.readability.cognitiveLoad);
  });

  it('handles empty or ultra-short inputs gracefully without NaN', () => {
    const emptyResult = analyzePassageLocal('', '   ');
    expect(emptyResult.readability.wordCount).toBe(0);
    expect(emptyResult.readability.gradeLevel).toBe(0);
    expect(emptyResult.chunks.length).toBe(1);

    const shortResult = analyzePassageLocal('Quick Note', 'Energy changes form.');
    expect(shortResult.readability.wordCount).toBe(3);
    expect(Number.isFinite(shortResult.readability.gradeLevel)).toBe(true);
    expect(shortResult.concepts.length).toBeGreaterThanOrEqual(1);
  });

  it('scores Feynman explanations based on concept coverage and causal reasoning', () => {
    const analysis = analyzePassageLocal('Cellular Respiration', SAMPLE_BIO_TEXT);

    const weak = evaluateFeynmanLocal('Cells make stuff.', analysis.concepts);
    expect(weak.score).toBeLessThan(50);
    expect(weak.mastered).toBe(false);
    expect(weak.missedConcepts.length).toBeGreaterThan(0);

    const strongText =
      'Cells convert glucose into ATP because glycolysis splits glucose in the cytosol first, and then mitochondria use oxygen during oxidative phosphorylation to produce most ATP.';
    const strong = evaluateFeynmanLocal(strongText, analysis.concepts);
    expect(strong.score).toBeGreaterThanOrEqual(60);
    expect(strong.coveredConcepts.length).toBeGreaterThanOrEqual(2);
    expect(strong.mastered).toBe(true);
  });
});
