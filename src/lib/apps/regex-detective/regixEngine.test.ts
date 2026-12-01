import { describe, expect, it } from 'vitest';
import {
  calculateArcadeScore,
  evaluateRegex,
  REGEX_CASES
} from './regexEngine';

describe('regexEngine', () => {
  it('evaluates Case 1 target pattern accurately and ignores decoys', () => {
    const case1 = REGEX_CASES[0];
    const result = evaluateRegex('EGG-\\d{4}', case1);

    expect(result.isValidRegex).toBe(true);
    expect(result.matchCount).toBe(2);
    expect(result.matchedTexts).toEqual(['EGG-9021', 'EGG-7741']);
    expect(result.hasFalseLeads).toBe(false);
    expect(result.isSolved).toBe(true);
    expect(result.formattedHtml).toContain('<mark');
  });

  it('prevents solving when false leads are matched', () => {
    const case1 = REGEX_CASES[0];
    // Mencocokkan EGG-9021, EGG-7741, sekaligus EGG-99 dan EGG-B01
    const result = evaluateRegex('EGG-[A-Z0-9]+', case1);

    expect(result.isValidRegex).toBe(true);
    expect(result.hasFalseLeads).toBe(true);
    expect(result.isSolved).toBe(false);
  });

  it('handles invalid regex syntax gracefully without throwing', () => {
    const case2 = REGEX_CASES[1];
    const result = evaluateRegex('[unclosed-group', case2);

    expect(result.isValidRegex).toBe(false);
    expect(result.errorMessage).toBeTruthy();
    expect(result.isSolved).toBe(false);
  });

  it('calculates arcade score with time and hint penalties and floor of 100', () => {
    expect(calculateArcadeScore(84, 1, 1000)).toBe(682);
    expect(calculateArcadeScore(9999, 10, 1000)).toBe(100);
  });

  it('uses provided localized tooltips in highlighted HTML', () => {
    const case1 = REGEX_CASES[0];
    const result = evaluateRegex('EGG-99', case1, true, {
      partialMatch: 'Partial custom',
      falseLead: 'Trap custom',
      targetClue: 'Target custom'
    });

    expect(result.formattedHtml).toContain('title="Trap custom"');
    expect(result.formattedHtml).toContain('title="Target custom"');
  });
});