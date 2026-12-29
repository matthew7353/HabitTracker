import { useEffect, useState } from 'react';

export interface AppStatus {
  installed: boolean;
  offlineReady: boolean;
  persisted: boolean;
}

export function useAppStatus(): AppStatus {
  const [status, setStatus] = useState<AppStatus>(() => ({
    installed: window.matchMedia('(display-mode: standalone)').matches,
    offlineReady: false,
    persisted: false,
  }));

  useEffect(() => {
    let active = true;
    const update = (change: Partial<AppStatus>) => {
      if (active) setStatus((current) => ({ ...current, ...change }));
    };

    // Aktywny service worker ma już pobrane wszystkie pliki aplikacji.
    navigator.serviceWorker?.ready.then(() => update({ offlineReady: true }), () => {});
    // Prośba o niekasowanie danych; przeglądarka może odmówić.
    navigator.storage?.persist?.().then((persisted) => update({ persisted }), () => {});

    return () => {
      active = false;
    };
  }, []);

  return status;
}
