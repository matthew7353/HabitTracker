import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { BackupError, createBackup, parseBackup, restoreBackup } from './backup';
import { toDateKey } from './dates';
import { db } from './db';
import { sampleTasks } from './sampleTasks';
import * as store from './store';

beforeEach(async () => {
  await db.delete();
  await db.open();
  await store.addSampleTasks();
  const [first, second] = await store.getActiveTasks();
  await store.addCompletion(first!.id, toDateKey(new Date()));
  await store.addCompletion(second!.id, '2026-01-31');
  await store.archiveTask(second!.id);
  await store.setGoal(7);
});

const snapshot = async () => ({
  tasks: await db.tasks.toArray(),
  completions: await db.completions.toArray(),
  goals: await db.goals.toArray(),
});

describe('kopia zapasowa', () => {
  it('odtwarza wszystkie dane i usuwa te spoza kopii', async () => {
    const before = await snapshot();
    const file = JSON.stringify(await createBackup());
    await store.createTasks([sampleTasks[0]!]);
    await store.setGoal(50);
    await restoreBackup(parseBackup(file));
    expect(await snapshot()).toEqual(before);
    expect(before.completions).toHaveLength(2);
  });

  it('odrzuca obce, uszkodzone i nowsze pliki', async () => {
    const good = await createBackup();
    const bad: unknown[] = [
      null,
      [],
      { ...good, app: 'inna' },
      { ...good, version: 2 },
      { ...good, tasks: undefined },
      { ...good, tasks: [] },
      { ...good, tasks: [...good.tasks, good.tasks[0]] },
      { ...good, tasks: good.tasks.map((t) => ({ ...t, color: 'url(x)' })) },
      { ...good, completions: good.completions.map((c) => ({ ...c, points: 1.5 })) },
      { ...good, completions: good.completions.map((c) => ({ ...c, date: '2026-13-01' })) },
      { ...good, goals: [{ effectiveFrom: '2026-01-01', points: 0 }] },
      { ...good, exportedAt: 'kiedyś' },
    ];
    expect(() => parseBackup('to nie json')).toThrow(BackupError);
    for (const value of bad)
      expect(() => parseBackup(JSON.stringify(value)), JSON.stringify(value)?.slice(0, 80)).toThrow(BackupError);
  });

  it('nieudane przywracanie zostawia dotychczasowe dane', async () => {
    const before = await snapshot();
    const backup = await createBackup();
    const broken = { ...backup, goals: [backup.goals[0]!, backup.goals[0]!] };
    await expect(restoreBackup(broken)).rejects.toThrow();
    expect(await snapshot()).toEqual(before);
  });
});
