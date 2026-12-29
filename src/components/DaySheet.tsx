import { useLiveQuery } from 'dexie-react-hooks';
import { dayLabel } from '../data/dates';
import { db } from '../data/db';
import { goalFor, sumPoints } from '../data/rules';
import { getActiveTasks } from '../data/store';
import { DayTasks } from './DayTasks';
import { Sheet } from './Sheet';

interface DaySheetProps {
  date: string;
  onClose: () => void;
}

/** Wybrany dzień z kalendarza z możliwością uzupełnienia wykonań. */
export function DaySheet({ date, onClose }: DaySheetProps) {
  const data = useLiveQuery(async () => ({
    tasks: await getActiveTasks(),
    completions: await db.completions.where({ date }).toArray(),
    goal: goalFor(date, await db.goals.toArray()),
  }), [date]);
  const label = dayLabel(date);

  return (
    <Sheet title={label.charAt(0).toUpperCase() + label.slice(1)} full onClose={onClose}>
      {data && (
        <>
          <p className="day-points">
            <strong>{sumPoints(data.completions)}</strong> / {data.goal} pkt
          </p>
          <DayTasks date={date} tasks={data.tasks} completions={data.completions} />
          {data.tasks.length === 0 && <p className="hint">Nie masz jeszcze tasków do wyboru.</p>}
        </>
      )}
    </Sheet>
  );
}
