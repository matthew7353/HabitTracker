import type { Task } from '../data/db';
import { TaskFace } from './TaskFace';

interface TaskCardProps {
  task: Task;
  count: number;
  onAdd: () => void;
  onUndo: () => void;
  onOpen: () => void;
}

export function TaskCard({ task, count, onAdd, onUndo, onOpen }: TaskCardProps) {
  const full = count >= task.dailyLimit;

  return (
    <li className="task">
      <TaskFace task={task} count={count} />
      <div className="task-buttons">
        <button
          type="button"
          className="task-main"
          aria-disabled={full}
          aria-label={`${task.name}, ${task.points} pkt, wykonano ${count} z ${task.dailyLimit}`}
          onClick={() => {
            if (!full) onAdd();
          }}
        />
        {count > 0 && (
          <button type="button" className="task-side" aria-label={`Cofnij: ${task.name}`} onClick={onUndo} />
        )}
        <button type="button" className="task-side" aria-label={`Szczegóły: ${task.name}`} onClick={onOpen} />
      </div>
    </li>
  );
}
