import { useEffect, useId, useRef, type ReactNode } from 'react';

interface SheetProps {
  title: string;
  onClose: () => void;
  /** Panel na prawie cały ekran, z przyciskiem zamykania u góry. */
  full?: boolean;
  children: ReactNode;
}

/** Panel wysuwany od dołu ekranu. */
export function Sheet({ title, onClose, full = false, children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      className={full ? 'sheet full' : 'sheet'}
      aria-labelledby={titleId}
      onClose={(event) => {
        // Zamknięcie panelu otwartego wewnątrz nie zamyka tego.
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <header className="sheet-header">
        <h2 id={titleId} className="sheet-title" tabIndex={-1} autoFocus>{title}</h2>
        {full && (
          <button type="button" className="round" aria-label="Zamknij" onClick={onClose}>✕</button>
        )}
      </header>
      {children}
    </dialog>
  );
}
