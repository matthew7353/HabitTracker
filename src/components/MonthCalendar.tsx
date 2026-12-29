import type { CSSProperties } from 'react';
import { dayLabel, monthGrid, monthLabel, monthOf, shiftMonth } from '../data/dates';

const weekdays = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd'];

export interface DayMark {
  /** Tekst pod numerem dnia. */
  text?: string;
  /** Opis dla czytnika ekranu. */
  description: string;
  style: CSSProperties;
}

interface MonthCalendarProps {
  month: string;
  today: string;
  marks: Map<string, DayMark>;
  onMonthChange: (month: string) => void;
  /** Bez tej funkcji dni są tylko do odczytu. */
  onSelectDay?: (date: string) => void;
}

export function MonthCalendar({ month, today, marks, onMonthChange, onSelectDay }: MonthCalendarProps) {
  const { leading, days } = monthGrid(month);

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button
          type="button"
          className="round"
          aria-label="Poprzedni miesiąc"
          onClick={() => onMonthChange(shiftMonth(month, -1))}
        >
          ‹
        </button>
        <strong aria-live="polite">{monthLabel(month)}</strong>
        <button
          type="button"
          className="round"
          aria-label="Następny miesiąc"
          disabled={month >= monthOf(today)}
          onClick={() => onMonthChange(shiftMonth(month, 1))}
        >
          ›
        </button>
      </div>
      <div className="calendar-grid">
        {weekdays.map((name) => (
          <span key={name} className="weekday" aria-hidden="true">{name}</span>
        ))}
        {days.map((date, index) => {
          const mark = marks.get(date);
          const props = {
            className: 'day',
            style: { ...mark?.style, gridColumnStart: index === 0 ? leading + 1 : undefined },
            'aria-current': date === today ? ('date' as const) : undefined,
            'aria-label': [dayLabel(date), mark?.description].filter(Boolean).join(', '),
          };
          const content = (
            <>
              <span>{index + 1}</span>
              <small>{mark?.text}</small>
            </>
          );
          return onSelectDay ? (
            <button
              key={date}
              type="button"
              {...props}
              disabled={date > today}
              onClick={() => onSelectDay(date)}
            >
              {content}
            </button>
          ) : (
            <div key={date} role="img" {...props}>{content}</div>
          );
        })}
      </div>
    </div>
  );
}
