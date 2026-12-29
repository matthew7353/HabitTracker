import type { CSSProperties } from 'react';
import type { Task } from '../data/db';
import { textColorOn } from '../data/colors';

type FaceTask = Pick<Task, 'name' | 'icon' | 'color' | 'points' | 'dailyLimit'>;

/**
 * Wygląd karty, bez obsługi dotyku. Warstwa w pełnym kolorze odsłania się nad ciemniejszą
 * wraz z kolejnymi wykonaniami. Każda ma własny kolor tekstu, żeby był czytelny na obu.
 */
export function TaskFace({ task, count }: { task: FaceTask; count: number }) {
  const style = {
    '--task-color': task.color,
    '--task-text': textColorOn(task.color),
    '--done': Math.min(count / task.dailyLimit, 1),
  } as CSSProperties;

  const content = (
    <>
      <span className="task-icon">{task.icon}</span>
      <span className="task-name">{task.name}</span>
      <span className="task-meta">
        <span>+{task.points} pkt</span>
        <span>{count >= task.dailyLimit && '✓ '}{count}/{task.dailyLimit}</span>
      </span>
      {count > 0 && <span className="task-symbol">−</span>}
      <span className="task-symbol">›</span>
    </>
  );

  return (
    <div className="task-face" style={style} aria-hidden="true">
      <div className="task-layer">{content}</div>
      <div className="task-layer done">{content}</div>
    </div>
  );
}
