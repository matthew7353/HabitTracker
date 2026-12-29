import { useState, type CSSProperties } from 'react';

const colors = ['#a08bff', '#4ade80', '#facc15', '#fb7185', '#38bdf8', '#fb923c'];

function createPieces() {
  return Array.from({ length: 70 }, (_, index) => ({
    '--x': `${(Math.random() - 0.5) * 110}vw`,
    '--rise': `${-25 - Math.random() * 45}vh`,
    '--turn': `${(Math.random() - 0.5) * 1440}deg`,
    animationDelay: `${Math.random() * 0.15}s`,
    background: colors[index % colors.length],
  }) as CSSProperties);
}

/** Jednorazowy wybuch konfetti na cały ekran; nie blokuje dotyku. */
export function Confetti() {
  const [pieces] = useState(createPieces);

  return (
    <div className="confetti" aria-hidden="true">
      {pieces.map((style, index) => <i key={index} style={style} />)}
    </div>
  );
}
