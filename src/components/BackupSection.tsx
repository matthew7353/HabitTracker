import { useLiveQuery } from 'dexie-react-hooks';
import { useState, type ChangeEvent } from 'react';
import { attempt } from '../attempt';
import { BackupError, createBackup, parseBackup, restoreBackup, type Backup } from '../data/backup';
import { relativeDayLabel, toDateKey } from '../data/dates';
import { useToday } from '../useToday';
import { Sheet } from './Sheet';

function download(file: File) {
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

async function save(backup: Backup) {
  const name = `habit-tracker-${toDateKey(new Date())}.json`;
  const file = new File([JSON.stringify(backup)], name, { type: 'application/json' });
  if (!navigator.canShare?.({ files: [file] })) {
    download(file);
    return;
  }
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    // AbortError oznacza, że użytkownik sam zamknął okno udostępniania.
    if (!(error instanceof DOMException && error.name === 'AbortError')) download(file);
  }
}

export function BackupSection() {
  const today = useToday();
  // Kopia czeka gotowa, bo iOS pozwala otworzyć okno udostępniania tylko zaraz po dotknięciu.
  const current = useLiveQuery(createBackup);
  const [chosen, setChosen] = useState<Backup>();
  const [message, setMessage] = useState('');

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    setMessage('');
    try {
      setChosen(parseBackup(await file.text()));
    } catch (error) {
      setMessage(error instanceof BackupError ? error.message : 'Nie udało się odczytać pliku.');
    }
    // Pozwala wybrać ponownie ten sam plik.
    input.value = '';
  }

  async function restore() {
    if (chosen && (await attempt(restoreBackup(chosen)))) {
      setChosen(undefined);
      setMessage('Dane zostały przywrócone.');
    }
  }

  return (
    <section>
      <h2>Kopia zapasowa</h2>
      <div className="card backup">
        <p>Usunięcie aplikacji z telefonu kasuje dane. Co jakiś czas zapisz kopię, np. w aplikacji Pliki.</p>
        <div className="actions">
          <button
            type="button"
            className="primary"
            disabled={!current}
            onClick={() => current && save({ ...current, exportedAt: new Date().toISOString() })}
          >
            Zapisz kopię
          </button>
          <label className="secondary file-button">
            Przywróć
            <input type="file" accept=".json,application/json" onChange={choose} />
          </label>
        </div>
        <p role="status">{message}</p>
      </div>

      {chosen && (
        <Sheet title="Przywrócić kopię?" onClose={() => setChosen(undefined)}>
          <dl className="card inset">
            <div className="row">
              <dt>Data kopii</dt>
              <dd>{relativeDayLabel(toDateKey(new Date(chosen.exportedAt)), today)}</dd>
            </div>
            <div className="row">
              <dt>Taski na liście</dt>
              <dd>{chosen.tasks.filter((task) => !task.archivedAt).length}</dd>
            </div>
            <div className="row">
              <dt>Zapisane wykonania</dt>
              <dd>{chosen.completions.length}</dd>
            </div>
          </dl>
          <p className="hint">
            Kopia zastąpi wszystkie obecne dane (zapisane wykonania:{' '}
            {current?.completions.length ?? 0}). Tego nie da się cofnąć.
          </p>
          <div className="actions">
            <button type="button" className="secondary" onClick={() => setChosen(undefined)}>Anuluj</button>
            <button type="button" className="danger" onClick={restore}>Zastąp dane</button>
          </div>
        </Sheet>
      )}
    </section>
  );
}
