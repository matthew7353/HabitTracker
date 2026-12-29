/** Lokalna data w formacie RRRR-MM-DD. Daty w tym formacie można porównywać jak tekst. */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function fromDateKey(key: string): Date {
  const [year, month, day] = key.split('-').map(Number) as [number, number, number];
  return new Date(year, month - 1, day);
}

/** Miesiąc daty w formacie RRRR-MM. */
export function monthOf(dateKey: string): string {
  return dateKey.slice(0, 7);
}

export function shiftMonth(month: string, offset: number): string {
  const date = fromDateKey(`${month}-01`);
  date.setMonth(date.getMonth() + offset);
  return monthOf(toDateKey(date));
}

export interface MonthGrid {
  /** Liczba pustych pól przed pierwszym dniem; tydzień zaczyna się w poniedziałek. */
  leading: number;
  days: string[];
}

export function monthGrid(month: string): MonthGrid {
  const first = fromDateKey(`${month}-01`);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  return {
    leading: (first.getDay() + 6) % 7,
    days: Array.from({ length }, (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`),
  };
}

const inMonthNames = [
  'styczniu', 'lutym', 'marcu', 'kwietniu', 'maju', 'czerwcu',
  'lipcu', 'sierpniu', 'wrześniu', 'październiku', 'listopadzie', 'grudniu',
];

/** Na przykład „W grudniu”. */
export function inMonthLabel(month: string): string {
  return `W ${inMonthNames[fromDateKey(`${month}-01`).getMonth()]}`;
}

/** Na przykład „Grudzień 2026”. */
export function monthLabel(month: string): string {
  const date = fromDateKey(`${month}-01`);
  const name = date.toLocaleDateString('pl-PL', { month: 'long' });
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${date.getFullYear()}`;
}

/** Na przykład „wtorek, 29 grudnia”. */
export function dayLabel(key: string): string {
  return fromDateKey(key).toLocaleDateString('pl-PL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
}

/** „dziś”, „wczoraj” albo pełna data. */
export function relativeDayLabel(key: string, today: string): string {
  if (key === today) return 'dziś';
  const yesterday = fromDateKey(today);
  yesterday.setDate(yesterday.getDate() - 1);
  if (key === toDateKey(yesterday)) return 'wczoraj';
  return fromDateKey(key).toLocaleDateString('pl-PL', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
