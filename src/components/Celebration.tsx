import { useEffect } from 'react';
import { Confetti } from './Confetti';

/** Konfetti z komunikatem o osiągniętym celu; znika samo i nie blokuje dotyku. */
export function Celebration({ onEnd }: { onEnd: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onEnd, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="celebration">
      <p role="status">Cel osiągnięty! 🎉</p>
      <Confetti />
    </div>
  );
}
