import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { DaySheet } from '../components/DaySheet';
import { MonthCalendar, type DayMark } from '../components/MonthCalendar';
import { inMonthLabel, monthOf } from '../data/dates';
import { db } from '../data/db';
import { countGoalDays, goalFor, levelFor, pointsByDate, sumPoints } from '../data/rules';
import { getMonthCompletions, getTotalPoints } from '../data/store';
import { useToday } from '../useToday';

export function HistoryScreen() {
  const today = useToday();
  const [month, setMonth] = useState(monthOf(today));
  const [openDate, setOpenDate] = useState<string>();
  const data = useLiveQuery(async () => ({
    month,
    completions: await getMonthCompletions(month),
    goals: await db.goals.toArray(),
    total: await getTotalPoints(),
  }), [month]);

  // Do czasu wczytania nowego miesiąca nie pokazujemy liczb z poprzedniego.
  const ready = data?.month === month ? data : undefined;
  const marks = new Map<string, DayMark>();
  if (ready) {
    for (const [date, points] of pointsByDate(ready.completions)) {
      const reached = points >= goalFor(date, ready.goals);
      marks.set(date, {
        text: String(points),
        description: `${points} pkt${reached ? ', cel osiągnięty' : ''}`,
        style: reached ? { background: '#166534', color: '#fff' } : { background: '#2a2f42' },
      });
    }
  }

  const level = ready && levelFor(ready.total);

  return (
    <>
      <h1>Historia</h1>
      <section>
        <MonthCalendar
          month={month}
          today={today}
          marks={marks}
          onMonthChange={setMonth}
          onSelectDay={setOpenDate}
        />
        <p className="hint">Dotknij dnia, żeby zobaczyć lub uzupełnić wykonane taski.</p>
      </section>

      {ready && (
        <dl className="card">
          <div className="row">
            <dt>{inMonthLabel(month)}</dt>
            <dd>{sumPoints(ready.completions)} pkt</dd>
          </div>
          <div className="row">
            <dt>Dni z osiągniętym celem</dt>
            <dd>{countGoalDays(ready.completions, ready.goals)}</dd>
          </div>
          <div className="row">
            <dt>Łącznie</dt>
            <dd>{ready.total} pkt</dd>
          </div>
        </dl>
      )}

      {ready && level && (
        <section className="card level">
          <div className="level-row">
            <strong>⭐ Poziom {level.level}</strong>
            <span>{ready.total} / {level.next} pkt</span>
          </div>
          <progress
            value={ready.total - level.from}
            max={level.next - level.from}
            aria-label={`Postęp do poziomu ${level.level + 1}`}
          />
        </section>
      )}

      {openDate && <DaySheet date={openDate} onClose={() => setOpenDate(undefined)} />}
    </>
  );
}
