import Dexie, { type EntityTable } from 'dexie';
import { toDateKey } from './dates';

export interface Task {
  id: string;
  name: string;
  icon: string;
  color: string;
  /** Punkty za jedno wykonanie. */
  points: number;
  /** Maksymalna liczba wykonań jednego dnia. */
  dailyLimit: number;
  order: number;
  /** Ustawiane przy usunięciu, żeby historia zachowała powiązanie z taskiem. */
  archivedAt?: string;
}

/** Jeden wpis to jedno wykonanie. Nazwa, ikona i punkty są kopią z chwili dodania. */
export interface Completion {
  id: string;
  taskId: string;
  date: string;
  taskName: string;
  taskIcon: string;
  points: number;
  createdAt: string;
}

export interface GoalChange {
  effectiveFrom: string;
  points: number;
}

export const DEFAULT_GOAL = 10;

export const db = new Dexie('habit-tracker') as Dexie & {
  tasks: EntityTable<Task, 'id'>;
  completions: EntityTable<Completion, 'id'>;
  goals: EntityTable<GoalChange, 'effectiveFrom'>;
};

db.version(1).stores({
  tasks: 'id',
  completions: 'id, date, [taskId+date]',
  goals: 'effectiveFrom',
});

// Zapisany cel początkowy sprawia, że późniejsza zmiana nie wpływa na wcześniejsze dni.
db.on('populate', (tx) => {
  tx.table('goals').add({ effectiveFrom: toDateKey(new Date()), points: DEFAULT_GOAL });
});
