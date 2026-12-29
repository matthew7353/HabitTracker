import { db, type Completion, type GoalChange, type Task } from './db';

const APP = 'habit-tracker';
const VERSION = 1;

export interface Backup {
  app: typeof APP;
  version: typeof VERSION;
  exportedAt: string;
  tasks: Task[];
  completions: Completion[];
  goals: GoalChange[];
}

export function createBackup(): Promise<Backup> {
  return db.transaction('r', db.tasks, db.completions, db.goals, async () => ({
    app: APP,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    tasks: await db.tasks.toArray(),
    completions: await db.completions.toArray(),
    goals: await db.goals.toArray(),
  }));
}

/** Zastępuje wszystkie dane. Gdy coś się nie uda, dotychczasowe dane zostają bez zmian. */
export function restoreBackup(backup: Backup): Promise<void> {
  return db.transaction('rw', db.tasks, db.completions, db.goals, async () => {
    await Promise.all([db.tasks.clear(), db.completions.clear(), db.goals.clear()]);
    await db.tasks.bulkAdd(backup.tasks);
    await db.completions.bulkAdd(backup.completions);
    await db.goals.bulkAdd(backup.goals);
  });
}

/** Błąd z komunikatem, który można pokazać użytkownikowi. */
export class BackupError extends Error {}

type Fields = Record<string, unknown>;

function check(condition: boolean): asserts condition {
  if (!condition) throw new BackupError('Plik kopii jest uszkodzony. Dane w aplikacji się nie zmieniły.');
}

function fields(value: unknown): Fields {
  check(typeof value === 'object' && value !== null && !Array.isArray(value));
  return value as Fields;
}

function list<T>(value: unknown, read: (item: Fields) => T, key: (item: T) => string): T[] {
  check(Array.isArray(value));
  const items = value.map((item) => read(fields(item)));
  check(new Set(items.map(key)).size === items.length);
  return items;
}

function text(value: unknown): string {
  check(typeof value === 'string' && value !== '');
  return value;
}

function whole(value: unknown, min: number, max: number): number {
  check(typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max);
  return value;
}

function matching(value: unknown, pattern: RegExp): string {
  check(typeof value === 'string' && pattern.test(value));
  return value;
}

const dateKey = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

/** Czyta plik kopii i sprawdza każde pole, zanim cokolwiek trafi do bazy. */
export function parseBackup(content: string): Backup {
  let json: unknown;
  try {
    json = JSON.parse(content);
  } catch {
    throw new BackupError('To nie jest plik kopii zapasowej HabitTracker.');
  }
  const root = typeof json === 'object' && json !== null ? (json as Fields) : {};
  if (root.app !== APP) throw new BackupError('To nie jest plik kopii zapasowej HabitTracker.');
  if (root.version !== VERSION) {
    throw new BackupError('Kopia pochodzi z innej wersji aplikacji. Zaktualizuj aplikację i spróbuj ponownie.');
  }

  const tasks = list<Task>(root.tasks, (item) => ({
    id: text(item.id),
    name: text(item.name),
    icon: text(item.icon),
    color: matching(item.color, /^#[0-9a-f]{6}$/),
    points: whole(item.points, 1, 10),
    dailyLimit: whole(item.dailyLimit, 1, 20),
    order: whole(item.order, 0, Number.MAX_SAFE_INTEGER),
    ...(item.archivedAt === undefined ? {} : { archivedAt: text(item.archivedAt) }),
  }), (task) => task.id);
  const taskIds = new Set(tasks.map((task) => task.id));

  const completions = list<Completion>(root.completions, (item) => ({
    id: text(item.id),
    taskId: text(item.taskId),
    date: matching(item.date, dateKey),
    taskName: text(item.taskName),
    taskIcon: text(item.taskIcon),
    points: whole(item.points, 1, 10),
    createdAt: text(item.createdAt),
  }), (completion) => completion.id);
  check(completions.every((completion) => taskIds.has(completion.taskId)));

  const goals = list<GoalChange>(root.goals, (item) => ({
    effectiveFrom: matching(item.effectiveFrom, dateKey),
    points: whole(item.points, 1, 100),
  }), (goal) => goal.effectiveFrom);

  const exportedAt = text(root.exportedAt);
  check(!Number.isNaN(Date.parse(exportedAt)));
  return { app: APP, version: VERSION, exportedAt, tasks, completions, goals };
}
