import { useState } from 'react';
import { attempt } from '../attempt';
import type { Completion, Task } from '../data/db';
import { addCompletion, undoCompletion } from '../data/store';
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
  const activeIds = new Set(tasks.map((task) => task.id));
  const removed = completions.filter((completion) => !activeIds.has(completion.taskId));

  return (
    <>
      <ul className="tasks">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            count={completions.filter((completion) => completion.taskId === task.id).length}
            onAdd={() => attempt(addCompletion(task.id, date))}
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

      {openTaskId && <TaskDetails taskId={openTaskId} onClose={() => setOpenTaskId(undefined)} />}
    </>
  );
}
