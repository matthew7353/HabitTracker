import type { CSSProperties } from 'react';
import type { Task } from '../data/db';

interface TaskCardProps {
  task: Task;
  count: number;
  onAdd: () => void;
  onUndo: () => void;
  onOpen: () => void;
}

export function TaskCard({ task, count, onAdd, onUndo, onOpen }: TaskCardProps) {
  const full = count >= task.dailyLimit;
  const style = {
    '--task-color': task.color,
    '--done': Math.min(count / task.dailyLimit, 1),
  } as CSSProperties;

  return (
    <li className="task" style={style}>
      <button
        type="button"
        className="task-main"
        aria-disabled={full}
        aria-label={`${task.name}, ${task.points} pkt, wykonano ${count} z ${task.dailyLimit}`}
        onClick={() => {
          if (!full) onAdd();
        }}
      >
        <span className="task-icon" aria-hidden="true">{task.icon}</span>
        <span className="task-name">{task.name}</span>
        <span className="task-meta">
          <span>+{task.points} pkt</span>
          <span>{full && '✓ '}{count}/{task.dailyLimit}</span>
        </span>
      </button>
      {count > 0 && (
        <button type="button" className="task-side" aria-label={`Cofnij: ${task.name}`} onClick={onUndo}>
          −
        </button>
      )}
      <button type="button" className="task-side" aria-label={`Edytuj: ${task.name}`} onClick={onOpen}>
        ›
      </button>
    </li>
  );
}
