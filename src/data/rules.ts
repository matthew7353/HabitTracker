import { DEFAULT_GOAL, type Completion, type GoalChange } from './db';

/** Cel obowiązujący danego dnia; dla dni sprzed pierwszego wpisu obowiązuje najwcześniejszy. */
export function goalFor(date: string, goals: GoalChange[]): number {
  const sorted = [...goals].sort((a, b) => (a.effectiveFrom < b.effectiveFrom ? -1 : 1));
  const current = sorted.filter((goal) => goal.effectiveFrom <= date).at(-1) ?? sorted[0];
  return current?.points ?? DEFAULT_GOAL;
}

export function sumPoints(completions: Completion[]): number {
  return completions.reduce((sum, completion) => sum + completion.points, 0);
}

export function pointsByDate(completions: Completion[]): Map<string, number> {
  const result = new Map<string, number>();
  for (const { date, points } of completions) result.set(date, (result.get(date) ?? 0) + points);
  return result;
}

/** Liczba dni, w których punkty osiągnęły cel obowiązujący danego dnia. */
export function countGoalDays(completions: Completion[], goals: GoalChange[]): number {
  return [...pointsByDate(completions)].filter(([date, points]) => points >= goalFor(date, goals))
    .length;
}

export interface Level {
  level: number;
  /** Suma punktów, od której zaczyna się ten poziom. */
  from: number;
  /** Suma punktów potrzebna na kolejny poziom. */
  next: number;
}

/** Poziom L wymaga łącznie 25 × L × (L − 1) punktów. */
export function levelFor(totalPoints: number): Level {
  const threshold = (level: number) => 25 * level * (level - 1);
  let level = 1;
  while (threshold(level + 1) <= totalPoints) level += 1;
  return { level, from: threshold(level), next: threshold(level + 1) };
}
