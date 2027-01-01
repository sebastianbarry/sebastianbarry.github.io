import { describe, expect, it } from 'vitest';
import { selectTheme } from './theme-selection';

const themes = [
  { id: 'plain', playable: false },
  { id: 'town', playable: true }
];

describe('selectTheme', () => {
  it('uses query theme before saved choice', () => {
    expect(selectTheme('plain', 'town', themes)).toBe('plain');
  });

  it('uses saved choice when query is unknown', () => {
    expect(selectTheme('unknown', 'town', themes)).toBe('town');
  });

  it('randomizes only among playable themes', () => {
    expect(selectTheme(null, null, themes, () => 0)).toBe('town');
  });

  it('never randomizes plain', () => {
    expect(selectTheme(null, null, [{ id: 'plain', playable: false }])).toBe('plain');
  });
});
