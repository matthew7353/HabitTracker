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
