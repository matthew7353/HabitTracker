import Dexie from 'dexie';
import { toDateKey } from './dates';
import { db, type Completion, type Task } from './db';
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

/** Dodaje jedno wykonanie. Zwraca false, gdy limit dnia jest już wykorzystany. */
export function addCompletion(taskId: string, date: string): Promise<boolean> {
  return db.transaction('rw', db.tasks, db.completions, async () => {
    const now = new Date();
    const task = await db.tasks.get(taskId);
    if (!task || task.archivedAt || date > toDateKey(now)) return false;
    const done = await db.completions.where({ taskId, date }).count();
    if (done >= task.dailyLimit) return false;
    await db.completions.add({
      id: crypto.randomUUID(),
      taskId,
      date,
      taskName: task.name,
      taskIcon: task.icon,
      points: task.points,
      createdAt: now.toISOString(),
    });
    return true;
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
