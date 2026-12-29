import 'fake-indexeddb/auto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { toDateKey } from './dates';
import { db } from './db';
import { goalFor, sumPoints } from './rules';
import * as store from './store';

const input = { name: 'Umyć zęby', icon: '🪥', color: '#0f766e', points: 1, dailyLimit: 2 };
const today = '2026-12-29';

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 29, 12) });
  await db.delete();
  await db.open();
});
afterEach(() => vi.useRealTimers());

async function addTask(overrides: Partial<store.TaskInput> = {}) {
  await store.createTasks([{ ...input, ...overrides }]);
  return (await store.getActiveTasks()).at(-1)!;
}

describe('daty', () => {
  it('używa czasu lokalnego tuż przed i po północy', () => {
    expect(toDateKey(new Date(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31');
    expect(toDateKey(new Date(2027, 0, 1, 0, 0, 0))).toBe('2027-01-01');
  });
});

describe('wykonania', () => {
  it('nie przekracza limitu nawet przy równoczesnych dotknięciach', async () => {
    const task = await addTask();
    const results = await Promise.all([1, 2, 3, 4].map(() => store.addCompletion(task.id, today)));
    expect(results.filter(Boolean)).toHaveLength(2);
    expect(sumPoints(await db.completions.toArray())).toBe(2);
  });

  it('liczy limit osobno dla każdego dnia i nie pozwala na przyszłość', async () => {
    const task = await addTask({ dailyLimit: 1 });
    expect(await store.addCompletion(task.id, today)).toBe(true);
    expect(await store.addCompletion(task.id, '2026-12-28')).toBe(true);
    expect(await store.addCompletion(task.id, '2026-12-30')).toBe(false);
  });

  it('cofa ostatnie wykonanie tylko z wybranego dnia', async () => {
    const task = await addTask();
    await store.addCompletion(task.id, '2026-12-28');
    await store.addCompletion(task.id, today);
    vi.setSystemTime(new Date(2026, 11, 29, 13));
    await store.updateTask(task.id, { ...input, points: 5 });
    await store.addCompletion(task.id, today);
    await store.undoCompletion(task.id, today);
    const left = await db.completions.orderBy('date').toArray();
    expect(left.map((c) => [c.date, c.points])).toEqual([['2026-12-28', 1], [today, 1]]);
  });

  it('zachowuje historię po edycji i usunięciu taska', async () => {
    const task = await addTask();
    await store.addCompletion(task.id, today);
    await store.updateTask(task.id, { ...input, name: 'Inna', points: 9, dailyLimit: 1 });
    await store.archiveTask(task.id);
    expect(await store.getActiveTasks()).toEqual([]);
    expect(await db.completions.toArray()).toMatchObject([{ taskName: 'Umyć zęby', points: 1 }]);
    expect(await store.addCompletion(task.id, today)).toBe(false);
  });
});

describe('kolejność', () => {
  it('przesuwa taski i ignoruje ruch poza listę', async () => {
    await store.createTasks(['A', 'B', 'C'].map((name) => ({ ...input, name })));
    const names = async () => (await store.getActiveTasks()).map((t) => t.name).join('');
    const c = (await store.getActiveTasks())[2]!;
    await store.moveTask(c.id, -1);
    expect(await names()).toBe('ACB');
    await store.moveTask(c.id, -1);
    await store.moveTask(c.id, -1);
    expect(await names()).toBe('CAB');
  });
});

describe('cel', () => {
  it('zmiana działa od dziś i nie rusza wcześniejszych dni', async () => {
    vi.setSystemTime(new Date(2026, 11, 31, 12));
    await store.setGoal(7);
    const goals = await db.goals.toArray();
    expect(goalFor('2026-12-01', goals)).toBe(10);
    expect(goalFor('2026-12-30', goals)).toBe(10);
    expect(goalFor('2026-12-31', goals)).toBe(7);
    expect(goalFor('2027-01-15', goals)).toBe(7);
  });
});
