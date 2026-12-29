import { describe, expect, it } from 'vitest';
import { contrastWithWhite, hexToRgb, rgbToHex, taskColors, textColorOn } from './colors';

describe('kolory', () => {
  it('zamienia RGB na zapis szesnastkowy i z powrotem', () => {
    expect(rgbToHex([255, 5, 0])).toBe('#ff0500');
    expect(hexToRgb('#ff0500')).toEqual([255, 5, 0]);
    expect(rgbToHex(hexToRgb('#000000'))).toBe('#000000');
  });

  it('daje czytelny tekst na każdym kolorze', () => {
    for (let r = 0; r <= 255; r += 15)
      for (let g = 0; g <= 255; g += 15)
        for (let b = 0; b <= 255; b += 15) {
          const hex = rgbToHex([r, g, b]);
          const white = contrastWithWhite(hex);
          const contrast = textColorOn(hex) === '#ffffff' ? white : 21 / white;
          expect(contrast, hex).toBeGreaterThanOrEqual(4.5);
        }
  });

  it('zostawia biały tekst na gotowych kolorach', () => {
    for (const { value } of taskColors) expect(textColorOn(value)).toBe('#ffffff');
  });
});
