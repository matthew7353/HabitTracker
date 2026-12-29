import { useState } from 'react';
import { attempt } from '../attempt';
import type { Completion, Task } from '../data/db';
import { addCompletion, undoCompletion } from '../data/store';
import { Celebration } from './Celebration';
import { TaskCard } from './TaskCard';
import { TaskDetails } from './TaskDetails';

interface DayTasksProps {
  date: string;
  tasks: Task[];
  /** Wykonania z tego dnia. */
  completions: Completion[];
}

/** Lista tasków, na której dodaje się i cofa wykonania z wybranego dnia. */
export function DayTasks({ date, tasks, completions }: DayTasksProps) {
  const [openTaskId, setOpenTaskId] = useState<string>();
  const [gain, setGain] = useState({ taskId: '', id: 0 });
  const [celebration, setCelebration] = useState<{ id: number; message: string }>();
  const activeIds = new Set(tasks.map((task) => task.id));
  const removed = completions.filter((completion) => !activeIds.has(completion.taskId));

  async function add(taskId: string) {
    const result = (await attempt(addCompletion(taskId, date)))?.value;
    if (!result) return;
    const id = performance.now();
    setGain({ taskId, id });
    const messages = [
      result.goalReached && 'Cel osiągnięty! 🎉',
      result.newLevel && `Nowy poziom: ${result.newLevel} ⭐`,
    ].filter(Boolean);
    if (messages.length > 0) setCelebration({ id, message: messages.join(' ') });
  }

  return (
    <>
      <ul className="tasks">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            count={completions.filter((completion) => completion.taskId === task.id).length}
            gainId={gain.taskId === task.id ? gain.id : undefined}
            onAdd={() => add(task.id)}
            onUndo={() => attempt(undoCompletion(task.id, date))}
            onOpen={() => setOpenTaskId(task.id)}
          />
        ))}
      </ul>

      {removed.length > 0 && (
        <section className="removed">
          <h2>Wykonane, usunięte z listy</h2>
          <ul className="card">
            {removed.map((completion) => (
              <li key={completion.id} className="row order-row">
                <span>{completion.taskIcon} {completion.taskName}</span>
                <small>+{completion.points} pkt</small>
              </li>
            ))}
          </ul>
        </section>
      )}

      {celebration && (
        <Celebration
          key={celebration.id}
          message={celebration.message}
          onEnd={() => setCelebration(undefined)}
        />
      )}
      {openTaskId && <TaskDetails taskId={openTaskId} onClose={() => setOpenTaskId(undefined)} />}
    </>
  );
}
