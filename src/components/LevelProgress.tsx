import { levelFor } from '../data/rules';

/** Obecny poziom, pasek postępu i liczba punktów brakujących do następnego. */
export function LevelProgress({ total }: { total: number }) {
  const { level, from, next } = levelFor(total);

  return (
    <>
      <div className="level-row">
        <strong>⭐ Poziom {level}</strong>
        <span>{total} / {next} pkt</span>
      </div>
      <progress
        value={total - from}
        max={next - from}
        aria-label={`Postęp do poziomu ${level + 1}`}
      />
      <p className="hint">Do poziomu {level + 1} brakuje {next - total} pkt.</p>
    </>
  );
}
