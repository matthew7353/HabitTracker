import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { LevelUpResult } from '../data/store';
import { Confetti } from './Confetti';

/** Czas wypełniania pierścienia, taki sam jak animacji level-fill w styles.css. */
const FILL_MS = 1100;
const CLOSE_MS = 5000;

interface LevelUpProps {
  levelUp: LevelUpResult;
  goalReached: boolean;
  onEnd: () => void;
}

/** Pierścień dopełnia się do końca, po czym stary numer poziomu zmienia się w nowy. */
export function LevelUp({ levelUp, goalReached, onEnd }: LevelUpProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
    const fill = window.setTimeout(() => setFilled(true), FILL_MS);
    const close = window.setTimeout(onEnd, CLOSE_MS);
    return () => {
      window.clearTimeout(fill);
      window.clearTimeout(close);
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={filled ? 'level-up filled' : 'level-up'}
      aria-label="Nowy poziom"
      onClose={onEnd}
      // Dotknięcia w trakcie wypełniania są pomijane, żeby szybkie klikanie tasków nie ukryło animacji.
      onClick={() => filled && onEnd()}
    >
      <div className="level-ring">
        <svg viewBox="0 0 120 120" aria-hidden="true">
          <circle cx="60" cy="60" r="52" />
          <circle
            cx="60"
            cy="60"
            r="52"
            pathLength={1}
            className="level-ring-fill"
            style={{ '--from': 1 - levelUp.progressBefore } as CSSProperties}
          />
        </svg>
        <strong key={String(filled)}>{filled ? levelUp.level : levelUp.level - 1}</strong>
      </div>
      <div className="level-up-text" role="status">
        {filled && (
          <>
            <h2>Nowy poziom: {levelUp.level} ⭐</h2>
            {goalReached && <p>Cel osiągnięty! 🎉</p>}
          </>
        )}
      </div>
      <button type="button" className="primary" disabled={!filled} onClick={onEnd}>Dalej</button>
      {filled && <Confetti />}
    </dialog>
  );
}
