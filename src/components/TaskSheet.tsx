import { useState, type FormEvent } from 'react';
import { attempt } from '../attempt';
import type { Task } from '../data/db';
import { taskColors } from '../data/colors';
import { archiveTask, createTasks, updateTask, type TaskInput } from '../data/store';
import { ColorPicker } from './ColorPicker';
import { Sheet } from './Sheet';
import { Stepper } from './Stepper';
import { TaskFace } from './TaskFace';

const icons = ['⭐', '🏋️', '🚶', '📖', '🧹', '🍳', '💧', '🪥', '🛏️', '💊', '🧘', '💼', '🛒', '🐶'];

interface TaskSheetProps {
  /** Brak oznacza dodawanie nowego taska. */
  task?: Task;
  onClose: () => void;
  onRemoved?: () => void;
}

export function TaskSheet({ task, onClose, onRemoved }: TaskSheetProps) {
  const [input, setInput] = useState<TaskInput>({
    name: task?.name ?? '',
    icon: task?.icon ?? icons[0]!,
    color: task?.color ?? taskColors[0].value,
    points: task?.points ?? 1,
    dailyLimit: task?.dailyLimit ?? 1,
  });
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const change = (part: Partial<TaskInput>) => setInput((current) => ({ ...current, ...part }));

  const preview = { ...input, name: input.name.trim() || 'Nazwa taska' };

  async function save(event: FormEvent) {
    event.preventDefault();
    const clean = { ...input, name: input.name.trim(), icon: input.icon.trim() || icons[0]! };
    if (!clean.name) return;
    if (await attempt(task ? updateTask(task.id, clean) : createTasks([clean]))) onClose();
  }

  async function remove() {
    if (task && (await attempt(archiveTask(task.id)))) (onRemoved ?? onClose)();
  }

  return (
    <Sheet title={task ? 'Edytuj task' : 'Nowy task'} onClose={onClose}>
      <form onSubmit={save}>
        <label className="field">
          Nazwa
          <input
            type="text"
            value={input.name}
            maxLength={60}
            required
            autoComplete="off"
            enterKeyHint="done"
            onChange={(event) => change({ name: event.target.value })}
          />
        </label>

        <fieldset>
          <legend>Ikona</legend>
          <div className="choices">
            {icons.map((icon) => (
              <button
                key={icon}
                type="button"
                className="choice"
                aria-pressed={icon === input.icon}
                onClick={() => change({ icon })}
              >
                {icon}
              </button>
            ))}
          </div>
          <label className="field inline">
            Inne emoji
            <input
              type="text"
              className="emoji-input"
              value={input.icon}
              maxLength={16}
              autoComplete="off"
              onChange={(event) => change({ icon: event.target.value })}
            />
          </label>
        </fieldset>

        <ColorPicker color={input.color} onChange={(color) => change({ color })} />

        <div className="preview" role="img" aria-label="Podgląd karty przed wykonaniem i po wykonaniu">
          <span>Przed wykonaniem</span>
          <TaskFace task={preview} count={0} />
          <span>Po wykonaniu</span>
          <TaskFace task={preview} count={1} />
          {preview.dailyLimit > 1 && (
            <>
              <span>Po drugim wykonaniu</span>
              <TaskFace task={preview} count={2} />
            </>
          )}
        </div>

        <Stepper
          label="Punkty za wykonanie"
          value={input.points}
          min={1}
          max={10}
          onChange={(points) => change({ points })}
        />
        <Stepper
          label="Ile razy dziennie"
          value={input.dailyLimit}
          min={1}
          max={20}
          onChange={(dailyLimit) => change({ dailyLimit })}
        />

        <div className="actions">
          <button type="button" className="secondary" onClick={onClose}>Anuluj</button>
          <button type="submit" className="primary">Zapisz</button>
        </div>
      </form>

      {task && !confirmingDelete && (
        <button type="button" className="danger" onClick={() => setConfirmingDelete(true)}>
          Usuń task
        </button>
      )}
      {confirmingDelete && (
        <div className="confirm" role="alert">
          <p>Usunąć „{task?.name}” z listy? Zdobyte punkty zostaną.</p>
          <div className="actions">
            <button type="button" className="secondary" onClick={() => setConfirmingDelete(false)}>
              Zostaw
            </button>
            <button type="button" className="danger" onClick={remove}>Usuń</button>
          </div>
        </div>
      )}
    </Sheet>
  );
}
