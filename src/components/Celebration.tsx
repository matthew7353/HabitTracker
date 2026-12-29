import { useEffect, useState, type CSSProperties } from 'react';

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

interface CelebrationProps {
  message: string;
  onEnd: () => void;
}

/** Konfetti z krótkim komunikatem; znika samo i nie blokuje dotyku. */
export function Celebration({ message, onEnd }: CelebrationProps) {
  const [pieces] = useState(createPieces);

  useEffect(() => {
    const timer = window.setTimeout(onEnd, 3000);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="celebration">
      <p role="status">{message}</p>
      {pieces.map((style, index) => (
        <i key={index} style={style} aria-hidden="true" />
      ))}
    </div>
  );
}
