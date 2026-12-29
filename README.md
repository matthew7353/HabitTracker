# HabitTracker

Aplikacja na telefon (PWA), która daje punkty za codzienne czynności. Dane zostają na urządzeniu.

Opis funkcji i ustalenia: [docs/SPECYFIKACJA.md](docs/SPECYFIKACJA.md).

## Praca lokalna

Wymaga Node.js 22.12 lub nowszego.

```powershell
npm install
npm run dev       # wersja deweloperska
npm test          # testy zasad punktów i zapisu danych
npm run build     # sprawdzenie typów i wersja produkcyjna w dist/
npm run preview   # podgląd wersji produkcyjnej, z trybem offline
```

## Instalacja na iPhonie

1. Otwórz opublikowany adres w Safari.
2. Wybierz **Udostępnij → Do ekranu początkowego**.

Każdy push do `main` publikuje nową wersję na GitHub Pages. Aplikacja sprawdza aktualizacje przy każdym otwarciu i sama przechodzi na nową wersję.
