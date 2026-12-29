import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { attempt } from '../attempt';
import { BackupSection } from '../components/BackupSection';
import { GoalSheet } from '../components/GoalSheet';
import { TaskSheet } from '../components/TaskSheet';
import { toDateKey } from '../data/dates';
import { db, type Task } from '../data/db';
import { goalFor } from '../data/rules';
import { getActiveTasks, moveTask } from '../data/store';
import { checkForUpdate, type UpdateCheck } from '../updates';
import type { AppStatus } from '../useAppStatus';

const updateMessages: Record<UpdateCheck | 'checking', string> = {
  checking: 'Sprawdzam…',
  latest: 'Masz najnowszą wersję.',
  updating: 'Pobieram nową wersję. Aplikacja zaraz się odświeży.',
  failed: 'Nie udało się pobrać aktualizacji. Połącz się z internetem i spróbuj ponownie.',
};

export function SettingsScreen({ status }: { status: AppStatus }) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [editedTask, setEditedTask] = useState<Task>();
  const [update, setUpdate] = useState<keyof typeof updateMessages>();
  const data = useLiveQuery(async () => ({
    tasks: await getActiveTasks(),
    goal: goalFor(toDateKey(new Date()), await db.goals.toArray()),
  }));
  const rows = [
    ['Uruchomiona z ikony', status.installed],
    ['Gotowa do pracy offline', status.offlineReady],
    ['Trwały zapis danych', status.persisted],
  ] as const;

  async function check() {
    setUpdate('checking');
    setUpdate(await checkForUpdate(() => setUpdate('updating')));
  }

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

      {data && data.tasks.length > 0 && (
        <section>
          <h2>Taski</h2>
          <ul className="card">
            {data.tasks.map((task, index) => (
              <li key={task.id} className="row order-row">
                <button
                  type="button"
                  className="task-edit"
                  aria-label={`${task.name}: edytuj lub usuń`}
                  onClick={() => setEditedTask(task)}
                >
                  {task.icon} {task.name}
                  <small>Edytuj lub usuń</small>
                </button>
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
        <button
          type="button"
          className="secondary wide"
          disabled={update === 'checking'}
          onClick={check}
        >
          Sprawdź aktualizacje
        </button>
        <p className="hint" role="status">{update && updateMessages[update]}</p>
      </section>

      {editingGoal && data && <GoalSheet goal={data.goal} onClose={() => setEditingGoal(false)} />}
      {editedTask && <TaskSheet task={editedTask} onClose={() => setEditedTask(undefined)} />}
    </>
  );
}
