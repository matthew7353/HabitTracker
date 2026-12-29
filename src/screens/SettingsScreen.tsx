import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { attempt } from '../attempt';
import { BackupSection } from '../components/BackupSection';
import { GoalSheet } from '../components/GoalSheet';
import { toDateKey } from '../data/dates';
import { db } from '../data/db';
import { goalFor } from '../data/rules';
import { getActiveTasks, moveTask } from '../data/store';
import type { AppStatus } from '../useAppStatus';

export function SettingsScreen({ status }: { status: AppStatus }) {
  const [editingGoal, setEditingGoal] = useState(false);
  const data = useLiveQuery(async () => ({
    tasks: await getActiveTasks(),
    goal: goalFor(toDateKey(new Date()), await db.goals.toArray()),
  }));
  const rows = [
    ['Uruchomiona z ikony', status.installed],
    ['Gotowa do pracy offline', status.offlineReady],
    ['Trwały zapis danych', status.persisted],
  ] as const;

  return (
    <>
      <h1>Ustawienia</h1>

      {data && (
        <section>
          <h2>Cel dzienny</h2>
          <div className="card row">
            <span>{data.goal} pkt</span>
            <button type="button" className="link" onClick={() => setEditingGoal(true)}>Zmień</button>
          </div>
        </section>
      )}

      {data && data.tasks.length > 1 && (
        <section>
          <h2>Kolejność tasków</h2>
          <ul className="card">
            {data.tasks.map((task, index) => (
              <li key={task.id} className="row order-row">
                <span>{task.icon} {task.name}</span>
                <button
                  type="button"
                  className="round"
                  aria-label={`${task.name}: wyżej`}
                  disabled={index === 0}
                  onClick={() => attempt(moveTask(task.id, -1))}
                >
                  ↑
                </button>
                <button
                  type="button"
                  className="round"
                  aria-label={`${task.name}: niżej`}
                  disabled={index === data.tasks.length - 1}
                  onClick={() => attempt(moveTask(task.id, 1))}
                >
                  ↓
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <BackupSection />

      <section>
        <h2>Stan aplikacji</h2>
        <dl className="card">
          {rows.map(([label, value]) => (
            <div key={label} className="row">
              <dt>{label}</dt>
              <dd>{value ? 'Tak' : 'Nie'}</dd>
            </div>
          ))}
          <div className="row">
            <dt>Wersja</dt>
            <dd>{__APP_VERSION__}</dd>
          </div>
        </dl>
      </section>

      {editingGoal && data && <GoalSheet goal={data.goal} onClose={() => setEditingGoal(false)} />}
    </>
  );
}
