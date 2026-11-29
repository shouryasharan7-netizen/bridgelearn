import { describe, expect, it, vi } from 'vitest';
import { analyzeStudyPassage, evaluateFeynman } from './aiProvider';
import { analyzePassageLocal } from './localNlp';

const SAMPLE_TEXT =
  'Recursion solves a complex problem by calling the same function on a smaller input until reaching a base case that stops the call stack.';

describe('aiProvider', () => {
  it('uses local smart engine when no API key is provided', async () => {
    const result = await analyzeStudyPassage('Recursion Basics', SAMPLE_TEXT);
    expect(result.source).toBe('local');
    expect(result.data.title).toBe('Recursion Basics');
    expect(result.data.concepts.length).toBeGreaterThanOrEqual(2);
  });

  it('uses Gemini response when a valid API key and valid JSON response are returned', async () => {
    const mockAnalysis = analyzePassageLocal('Recursion Basics', SAMPLE_TEXT);
    mockAnalysis.chunks[0].keyTakeaway = 'Gemini-synthesized key takeaway.';

    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [{ text: JSON.stringify(mockAnalysis) }],
            },
          },
        ],
      }),
    });

    const result = await analyzeStudyPassage(
      'Recursion Basics',
      SAMPLE_TEXT,
      'test-api-key',
      mockFetch as unknown as typeof fetch
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(result.source).toBe('gemini');
    expect(result.data.chunks[0].keyTakeaway).toBe('Gemini-synthesized key takeaway.');
  });

  it('falls back cleanly to local engine when Gemini API fails or returns malformed JSON', async () => {
    const failingFetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ error: { message: 'Rate limited' } }),
    });

    const result = await analyzeStudyPassage(
      'Recursion Basics',
      SAMPLE_TEXT,
      'test-api-key',
      failingFetch as unknown as typeof fetch
    );

    expect(result.source).toBe('local');
    expect(result.fallbackReason).toMatch(/429|fallback/i);
    expect(result.data.chunks.length).toBeGreaterThanOrEqual(1);

    const badJsonFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: 'not valid json {' }] } }],
      }),
    });

    const feynman = await evaluateFeynman(
      'Recursion repeats on smaller inputs until a base case stops the call stack.',
      'Recursion Basics',
      result.data.concepts,
      'test-api-key',
      badJsonFetch as unknown as typeof fetch
    );

    expect(feynman.source).toBe('local');
    expect(feynman.data.score).toBeGreaterThanOrEqual(0);
  });
});
