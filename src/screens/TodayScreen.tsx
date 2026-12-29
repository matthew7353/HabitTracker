import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { attempt } from '../attempt';
import { DayTasks } from '../components/DayTasks';
import { GoalSheet } from '../components/GoalSheet';
import { LevelProgress } from '../components/LevelProgress';
import { Sheet } from '../components/Sheet';
import { TaskSheet } from '../components/TaskSheet';
import { inMonthLabel, monthOf } from '../data/dates';
import { db } from '../data/db';
import { goalFor, levelFor, sumPoints } from '../data/rules';
import { addSampleTasks, getActiveTasks, getMonthCompletions, getTotalPoints } from '../data/store';
import type { AppStatus } from '../useAppStatus';
import { useToday } from '../useToday';

type OpenSheet = 'goal' | 'level' | 'task' | null;

export function TodayScreen({ status }: { status: AppStatus }) {
  const today = useToday();
  const [sheet, setSheet] = useState<OpenSheet>(null);
  const data = useLiveQuery(async () => ({
    tasks: await getActiveTasks(),
    monthCompletions: await getMonthCompletions(monthOf(today)),
    goal: goalFor(today, await db.goals.toArray()),
    total: await getTotalPoints(),
  }), [today]);

  if (!data) return <h1>Dziś</h1>;

  const { tasks, monthCompletions, goal, total } = data;
  const completions = monthCompletions.filter((completion) => completion.date === today);
  const points = sumPoints(completions);
  const reached = points >= goal;
  const available = tasks.reduce((sum, task) => sum + task.points * task.dailyLimit, 0);

  return (
    <>
      <header className="today-header">
        <h1>Dziś</h1>
        <button type="button" className="level-badge" onClick={() => setSheet('level')}>
          ⭐ Poziom {levelFor(total).level} ›
        </button>
      </header>

      {import.meta.env.PROD && !status.offlineReady && (
        <p className="notice">Pobieram pliki do pracy bez internetu. Nie zamykaj jeszcze aplikacji.</p>
      )}

      <section className="progress-card" aria-label="Postęp dnia">
        <button type="button" className="goal" onClick={() => setSheet('goal')}>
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
        <p className="month-points">
          <span>{inMonthLabel(monthOf(today))}</span>
          <strong>{sumPoints(monthCompletions)} pkt</strong>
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
          <DayTasks date={today} tasks={tasks} completions={completions} />
          {available < goal && (
            <p className="hint">
              Wszystkie taski dają razem {available} pkt. Dodaj kolejne albo zmniejsz cel.
            </p>
          )}
        </>
      )}

      <button type="button" className="primary wide" onClick={() => setSheet('task')}>
        + Dodaj task
      </button>

      {sheet === 'goal' && <GoalSheet goal={goal} onClose={() => setSheet(null)} />}
      {sheet === 'level' && (
        <Sheet title="Twój poziom" onClose={() => setSheet(null)}>
          <LevelProgress total={total} />
          <p className="hint">Poziom rośnie z sumą wszystkich zdobytych punktów.</p>
          <button type="button" className="primary wide" onClick={() => setSheet(null)}>Zamknij</button>
        </Sheet>
      )}
      {sheet === 'task' && <TaskSheet onClose={() => setSheet(null)} />}
    </>
  );
}
