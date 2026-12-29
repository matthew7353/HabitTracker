import type { CSSProperties } from 'react';
import type { Task } from '../data/db';
import { textColorOn } from '../data/colors';

type FaceTask = Pick<Task, 'name' | 'icon' | 'color' | 'points' | 'dailyLimit'>;

/**
 * Wygląd karty, bez obsługi dotyku. Pierwsze wykonanie odsłania warstwę w pełnym kolorze,
 * drugie dodaje obramówkę, a kolejne nie zmieniają już wyglądu poza licznikiem.
 * Każda warstwa ma własny kolor tekstu, żeby był czytelny na obu.
 */
export function TaskFace({ task, count }: { task: FaceTask; count: number }) {
  const style = {
    '--task-color': task.color,
    '--task-text': textColorOn(task.color),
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
    <div className={count >= 2 ? 'task-face repeated' : 'task-face'} style={style} aria-hidden="true">
      <div className="task-layer">{content}</div>
      <div className={count > 0 ? 'task-layer full visible' : 'task-layer full'}>{content}</div>
    </div>
  );
}
