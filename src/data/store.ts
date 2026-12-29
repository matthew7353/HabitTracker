import Dexie from 'dexie';
import { toDateKey } from './dates';
import { db, type Completion, type Task } from './db';
import { goalFor, levelFor, sumPoints } from './rules';
import { sampleTasks } from './sampleTasks';

export type TaskInput = Pick<Task, 'name' | 'icon' | 'color' | 'points' | 'dailyLimit'>;

/** Taski widoczne na liście, w ustalonej kolejności. */
export async function getActiveTasks(): Promise<Task[]> {
  const tasks = await db.tasks.toArray();
  return tasks.filter((task) => !task.archivedAt).sort((a, b) => a.order - b.order);
}

export function createTasks(inputs: TaskInput[]): Promise<void> {
  return db.transaction('rw', db.tasks, async () => {
    const last = (await getActiveTasks()).at(-1)?.order ?? -1;
    await db.tasks.bulkAdd(
      inputs.map((input, index) => ({ ...input, id: crypto.randomUUID(), order: last + 1 + index })),
    );
  });
}

export function addSampleTasks(): Promise<void> {
  return db.transaction('rw', db.tasks, async () => {
    if ((await getActiveTasks()).length === 0) await createTasks(sampleTasks);
  });
}

export async function updateTask(id: string, input: TaskInput): Promise<void> {
  await db.tasks.update(id, input);
}

export async function archiveTask(id: string): Promise<void> {
  await db.tasks.update(id, { archivedAt: new Date().toISOString() });
}

export function moveTask(id: string, offset: -1 | 1): Promise<void> {
  return db.transaction('rw', db.tasks, async () => {
    const tasks = await getActiveTasks();
    const from = tasks.findIndex((task) => task.id === id);
    const moved = tasks[from];
    const other = tasks[from + offset];
    if (!moved || !other) return;
    await db.tasks.update(moved.id, { order: other.order });
    await db.tasks.update(other.id, { order: moved.order });
  });
}

export interface LevelUpResult {
  /** Numer nowego poziomu. */
  level: number;
  /** Część poprzedniego poziomu ukończona przed tym wykonaniem, od 0 do 1. */
  progressBefore: number;
}

export interface AddResult {
  /** To wykonanie przekroczyło próg celu dnia. */
  goalReached: boolean;
  /** Ustawione, jeśli to wykonanie podniosło poziom. */
  levelUp?: LevelUpResult;
}

/** Dodaje jedno wykonanie. Zwraca undefined, gdy limit dnia jest już wykorzystany. */
export function addCompletion(taskId: string, date: string): Promise<AddResult | undefined> {
  return db.transaction('rw', db.tasks, db.completions, db.goals, async () => {
    const now = new Date();
    const task = await db.tasks.get(taskId);
    if (!task || task.archivedAt || date > toDateKey(now)) return undefined;
    const done = await db.completions.where({ taskId, date }).count();
    if (done >= task.dailyLimit) return undefined;
    const total = await getTotalPoints();
    const dayPoints = sumPoints(await db.completions.where({ date }).toArray());
    const goal = goalFor(date, await db.goals.toArray());
    await db.completions.add({
      id: crypto.randomUUID(),
      taskId,
      date,
      taskName: task.name,
      taskIcon: task.icon,
      points: task.points,
      createdAt: now.toISOString(),
    });
    const before = levelFor(total);
    const { level } = levelFor(total + task.points);
    return {
      goalReached: dayPoints < goal && dayPoints + task.points >= goal,
      levelUp:
        level > before.level
          ? { level, progressBefore: (total - before.from) / (before.next - before.from) }
          : undefined,
    };
  });
}

/** Cofa ostatnio dodane wykonanie taska z danego dnia. */
export function undoCompletion(taskId: string, date: string): Promise<void> {
  return db.transaction('rw', db.completions, async () => {
    const last = (await db.completions.where({ taskId, date }).sortBy('createdAt')).at(-1);
    if (last) await db.completions.delete(last.id);
  });
}

/** Zmienia cel od dziś; wcześniejsze dni zachowują swój cel. */
export async function setGoal(points: number): Promise<void> {
  await db.goals.put({ effectiveFrom: toDateKey(new Date()), points });
}

export function getMonthCompletions(month: string): Promise<Completion[]> {
  return db.completions.where('date').between(`${month}-01`, `${month}-31`, true, true).toArray();
}

/** Wszystkie wykonania taska, od najstarszego dnia. */
export function getTaskCompletions(taskId: string): Promise<Completion[]> {
  return db.completions
    .where('[taskId+date]')
    .between([taskId, Dexie.minKey], [taskId, Dexie.maxKey])
    .toArray();
}

export async function getTotalPoints(): Promise<number> {
  return sumPoints(await db.completions.toArray());
}
