import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { textColorOn } from '../data/colors';
import { inMonthLabel, monthOf, relativeDayLabel } from '../data/dates';
import { db } from '../data/db';
import { sumPoints } from '../data/rules';
import { getTaskCompletions } from '../data/store';
import { useToday } from '../useToday';
import { MonthCalendar, type DayMark } from './MonthCalendar';
import { Sheet } from './Sheet';
import { TaskSheet } from './TaskSheet';

const times = (count: number) => (count === 1 ? '1 raz' : `${count} razy`);

interface TaskDetailsProps {
  taskId: string;
  onClose: () => void;
}

/** Statystyki taska i kalendarz jego wykonań. */
export function TaskDetails({ taskId, onClose }: TaskDetailsProps) {
  const today = useToday();
  const [month, setMonth] = useState(monthOf(today));
  const [editing, setEditing] = useState(false);
  const data = useLiveQuery(async () => ({
    task: await db.tasks.get(taskId),
    completions: await getTaskCompletions(taskId),
  }), [taskId]);

  if (!data?.task) return null;

  const { task, completions } = data;
  const inMonth = completions.filter((completion) => monthOf(completion.date) === month);
  const last = completions.at(-1);

  const counts = new Map<string, number>();
  for (const { date } of inMonth) counts.set(date, (counts.get(date) ?? 0) + 1);
  const marks = new Map<string, DayMark>(
    [...counts].map(([date, count]) => [date, {
      text: count > 1 ? `×${count}` : undefined,
      description: `wykonano ${times(count)}`,
      style: { background: task.color, color: textColorOn(task.color) },
    }]),
  );

  const rows = [
    ['Łącznie', times(completions.length)],
    [inMonthLabel(month), times(inMonth.length)],
    ['Zdobyte punkty', `${sumPoints(completions)} pkt`],
    ['Ostatnio', last ? relativeDayLabel(last.date, today) : 'jeszcze nie'],
  ];

  return (
    <Sheet title={`${task.icon} ${task.name}`} full onClose={onClose}>
      <dl className="card inset">
        {rows.map(([label, value]) => (
          <div key={label} className="row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <MonthCalendar month={month} today={today} marks={marks} onMonthChange={setMonth} />
      <button type="button" className="secondary wide" onClick={() => setEditing(true)}>
        Edytuj task
      </button>
      {editing && <TaskSheet task={task} onClose={() => setEditing(false)} onRemoved={onClose} />}
    </Sheet>
  );
}
