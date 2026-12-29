import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { attempt } from '../attempt';
import { GoalSheet } from '../components/GoalSheet';
import { TaskCard } from '../components/TaskCard';
import { TaskSheet } from '../components/TaskSheet';
import { db, type Task } from '../data/db';
import { goalFor, sumPoints } from '../data/rules';
import { addCompletion, addSampleTasks, getActiveTasks, undoCompletion } from '../data/store';
import type { AppStatus } from '../useAppStatus';
import { useToday } from '../useToday';

type OpenSheet = { type: 'goal' } | { type: 'task'; task?: Task } | null;

export function TodayScreen({ status }: { status: AppStatus }) {
  const today = useToday();
  const [sheet, setSheet] = useState<OpenSheet>(null);
  const data = useLiveQuery(async () => ({
    tasks: await getActiveTasks(),
    completions: await db.completions.where({ date: today }).toArray(),
    goal: goalFor(today, await db.goals.toArray()),
  }), [today]);

  if (!data) return <h1>Dziś</h1>;

  const { tasks, completions, goal } = data;
  const points = sumPoints(completions);
  const reached = points >= goal;
  const available = tasks.reduce((sum, task) => sum + task.points * task.dailyLimit, 0);

  return (
    <>
      <h1>Dziś</h1>

      {import.meta.env.PROD && !status.offlineReady && (
        <p className="notice">Pobieram pliki do pracy bez internetu. Nie zamykaj jeszcze aplikacji.</p>
      )}

      <section className="progress-card" aria-label="Postęp dnia">
        <button type="button" className="goal" onClick={() => setSheet({ type: 'goal' })}>
          <strong>{points}</strong>
          <span> / {goal} pkt</span>
          <span className="goal-edit">Zmień cel</span>
        </button>
        <progress
          className={reached ? 'reached' : undefined}
          value={Math.min(points, goal)}
          max={goal}
          aria-label="Postęp do celu"
        />
        <p className="hint" aria-live="polite">
          {reached ? 'Cel na dziś osiągnięty! 🎉' : `Do celu: ${goal - points} pkt`}
        </p>
      </section>

      {tasks.length === 0 ? (
        <section className="empty">
          <p>Dodaj czynności, za które chcesz zbierać punkty.</p>
          <button type="button" className="secondary" onClick={() => attempt(addSampleTasks())}>
            Wstaw przykładowe
          </button>
        </section>
      ) : (
        <>
          <h2>Co dziś zrobiłeś?</h2>
          <ul className="tasks">
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                count={completions.filter((completion) => completion.taskId === task.id).length}
                onAdd={() => attempt(addCompletion(task.id, today))}
                onUndo={() => attempt(undoCompletion(task.id, today))}
                onOpen={() => setSheet({ type: 'task', task })}
              />
            ))}
          </ul>
          {available < goal && (
            <p className="hint">
              Wszystkie taski dają razem {available} pkt. Dodaj kolejne albo zmniejsz cel.
            </p>
          )}
        </>
      )}

      <button type="button" className="primary wide" onClick={() => setSheet({ type: 'task' })}>
        + Dodaj task
      </button>

      {sheet?.type === 'goal' && <GoalSheet goal={goal} onClose={() => setSheet(null)} />}
      {sheet?.type === 'task' && <TaskSheet task={sheet.task} onClose={() => setSheet(null)} />}
    </>
  );
}
