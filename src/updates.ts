/** Panele z wpisywanymi danymi i trwające konfetti, których nie wolno przerwać odświeżeniem. */
const BUSY = 'dialog[open], .celebration';

export type UpdateCheck = 'latest' | 'updating' | 'failed';

let registration: Promise<ServiceWorkerRegistration> | undefined;

/** Odświeża stronę od razu albo gdy tylko użytkownik zamknie otwarty panel. */
function reloadWhenIdle() {
  if (!document.querySelector(BUSY)) {
    window.location.reload();
    return;
  }
  const observer = new MutationObserver(() => {
    if (document.querySelector(BUSY)) return;
    observer.disconnect();
    window.location.reload();
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

/** Włącza tryb offline oraz samoczynne przechodzenie na nową wersję aplikacji. */
export function startUpdates() {
  if (!('serviceWorker' in navigator)) return;

  // Przy pierwszej instalacji strona jest już aktualna, więc nie trzeba jej odświeżać.
  let installed = navigator.serviceWorker.controller !== null;
  let updated = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (installed && !updated) {
      updated = true;
      reloadWhenIdle();
    }
    installed = true;
  });

  const base = import.meta.env.BASE_URL;
  registration = navigator.serviceWorker.register(`${base}sw.js`, {
    scope: base,
    updateViaCache: 'none',
  });
  registration.catch(console.error);

  // iPhone zwykle przywraca aplikację z tła, zamiast uruchamiać ją od nowa.
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') void checkForUpdate();
  });
}

/** Czeka, aż pobieranie nowej wersji się skończy. Zwraca, czy się udało. */
function installs(worker: ServiceWorker): Promise<boolean> {
  return new Promise((resolve) => {
    const settle = () => {
      if (worker.state === 'activated') resolve(true);
      if (worker.state === 'redundant') resolve(false);
    };
    worker.addEventListener('statechange', settle);
    settle();
  });
}

/**
 * Sprawdza, czy jest nowa wersja. Jeśli tak, pobierze się i włączy sama,
 * a `onDownload` zostanie wywołane na początku pobierania.
 */
export async function checkForUpdate(onDownload?: () => void): Promise<UpdateCheck> {
  try {
    const current = await registration;
    if (!current) return 'failed';
    await current.update();
    const next = current.installing ?? current.waiting;
    if (!next) return 'latest';
    onDownload?.();
    return (await installs(next)) ? 'updating' : 'failed';
  } catch {
    return 'failed';
  }
}
