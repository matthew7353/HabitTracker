import { useState } from 'react';
import { attempt } from '../attempt';
import { setGoal } from '../data/store';
import { Sheet } from './Sheet';
import { Stepper } from './Stepper';

interface GoalSheetProps {
  goal: number;
  onClose: () => void;
}

export function GoalSheet({ goal, onClose }: GoalSheetProps) {
  const [points, setPoints] = useState(goal);

  async function save() {
    if (await attempt(setGoal(points))) onClose();
  }

  return (
    <Sheet title="Cel dzienny" onClose={onClose}>
      <Stepper label="Punkty dziennie" value={points} min={1} max={100} onChange={setPoints} />
      <p className="hint">Nowy cel działa od dziś. Wcześniejsze dni się nie zmienią.</p>
      <div className="actions">
        <button type="button" className="secondary" onClick={onClose}>Anuluj</button>
        <button type="button" className="primary" onClick={save}>Zapisz</button>
      </div>
    </Sheet>
  );
}
