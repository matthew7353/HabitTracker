import type { AppStatus } from '../useAppStatus';

export function SettingsScreen({ status }: { status: AppStatus }) {
  const rows = [
    ['Uruchomiona z ikony', status.installed],
    ['Gotowa do pracy offline', status.offlineReady],
    ['Trwały zapis danych', status.persisted],
  ] as const;

  return (
    <>
      <h1>Ustawienia</h1>
      <h2>Stan aplikacji</h2>
      <dl className="card">
        {rows.map(([label, value]) => (
          <div key={label} className="row">
            <dt>{label}</dt>
            <dd>{value ? 'Tak' : 'Nie'}</dd>
          </div>
        ))}
        <div className="row">
          <dt>Wersja</dt>
          <dd>{__APP_VERSION__}</dd>
        </div>
      </dl>
    </>
  );
}
