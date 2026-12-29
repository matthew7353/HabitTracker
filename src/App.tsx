import { useState } from 'react';
import { HistoryScreen } from './screens/HistoryScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TodayScreen } from './screens/TodayScreen';
import { useAppStatus } from './useAppStatus';

const tabs = [
  { id: 'today', label: 'Dziś', icon: '✅', Screen: TodayScreen },
  { id: 'history', label: 'Historia', icon: '📅', Screen: HistoryScreen },
  { id: 'settings', label: 'Ustawienia', icon: '⚙️', Screen: SettingsScreen },
] as const;

type TabId = (typeof tabs)[number]['id'];

export function App() {
  const [activeId, setActiveId] = useState<TabId>('today');
  const status = useAppStatus();

  return (
    <div className="app">
      {tabs.map(({ id, Screen }) => id === activeId && (
        <main key={id} className="screen">
          <Screen status={status} />
        </main>
      ))}
      <nav className="tabs" aria-label="Główna nawigacja">
        {tabs.map(({ id, label, icon }) => (
          <button
            key={id}
            type="button"
            className="tab"
            aria-current={id === activeId ? 'page' : undefined}
            onClick={() => setActiveId(id)}
          >
            <span aria-hidden="true">{icon}</span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
