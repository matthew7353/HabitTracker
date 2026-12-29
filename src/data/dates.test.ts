import { describe, expect, it } from 'vitest';
import * as dates from './dates';

describe('kalendarz', () => {
  it('układa miesiąc od poniedziałku', () => {
    // 1 grudnia 2026 to wtorek, 1 lutego 2027 poniedziałek, 1 sierpnia 2027 niedziela.
    expect(dates.monthGrid('2026-12').leading).toBe(1);
    expect(dates.monthGrid('2027-02').leading).toBe(0);
    expect(dates.monthGrid('2027-08').leading).toBe(6);
  });

  it('zna długość miesięcy, także w roku przestępnym', () => {
    expect(dates.monthGrid('2026-12').days.at(-1)).toBe('2026-12-31');
    expect(dates.monthGrid('2027-02').days).toHaveLength(28);
    expect(dates.monthGrid('2028-02').days).toHaveLength(29);
  });

  it('przechodzi przez granicę roku', () => {
    expect(dates.shiftMonth('2026-12', 1)).toBe('2027-01');
    expect(dates.shiftMonth('2027-01', -1)).toBe('2026-12');
  });

  it('opisuje daty po polsku', () => {
    expect(dates.monthLabel('2026-12')).toBe('Grudzień 2026');
    expect(dates.inMonthLabel('2026-12')).toBe('W grudniu');
    expect(dates.dayLabel('2026-12-29')).toBe('wtorek, 29 grudnia');
    expect(dates.relativeDayLabel('2026-12-31', '2027-01-01')).toBe('wczoraj');
    expect(dates.relativeDayLabel('2027-01-01', '2027-01-01')).toBe('dziś');
    expect(dates.relativeDayLabel('2026-12-05', '2027-01-01')).toBe('5 grudnia 2026');
  });
});
