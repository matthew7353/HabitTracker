# HabitTracker: specyfikacja

Status: **wersja 3, zaakceptowana** (2026-12-29). Gotowe kroki 1–4 (całe MVP) z [planu prac](#8-plan-prac).
Podsumowanie ustaleń jest w [sekcji 9](#9-decyzje).

## 1. Cel

Osobista aplikacja na iPhone'a, która zamienia codzienne obowiązki w grę. Masz listę tasków o różnej wartości, zaznaczasz to, co dziś zrobiłeś, i zbierasz punkty na poczet **dziennego celu, który sam ustalasz**.

Założenia:

- **Tylko pozytywne wzmocnienie:** aplikacja nagradza za to, co zrobione, i nie wytyka tego, co niezrobione. Nie ma serii, kar ani odejmowania punktów za słabszy dzień.
- **Lista to menu, a nie plan dnia:** żaden task nie jest zaplanowany, zaległy ani obowiązkowy.
- Jeden użytkownik, bez kont i logowania.
- Dane tylko na telefonie, bez synchronizacji z chmurą.
- Działa offline.
- Dodanie wykonania taska to jedno dotknięcie.

## 2. Inspiracja: Grit

Aplikacja z podanej rolki to [Grit](https://apps.apple.com/us/app/grit-daily-habit-tracker/id6446997766). Hasło filmu to „Win 10x a day”.

| W Grit | U nas |
|---|---|
| Ciemny motyw, kolorowe karty z ikoną, nazwą i kółkiem do odhaczenia | Tak |
| Konfetti po wykonaniu | Tak |
| Kalendarz i statystyki | Tak, także osobno dla każdego taska |
| Nawyki z harmonogramem, np. „codziennie” | **Różnica:** lista do wyboru, bez harmonogramu |
| Opis w App Store nie wspomina o punktach, nawyki są po prostu wykonane lub nie | **Różnica:** taski mają różne wartości, liczy się suma punktów |
| Serie i skuteczność w procentach | **Różnica:** brak, bo pokazują też porażki |
| Do 3 nawyków za darmo | Bez limitu |
| Widżety, Apple Health, iCloud, blokowanie aplikacji | Poza zakresem |

## 3. Funkcje

### Etap 1: MVP

**Dzienny cel**
- Sam ustalasz, ile punktów chcesz zdobywać każdego dnia. Wartość początkowa to 10.
- Cel można zmienić w każdej chwili, np. z 5 na 7, gdy dobrze Ci idzie. Wystarczy dotknąć go na ekranie głównym.

**Taski**
- Dodawanie, edycja, usuwanie i zmiana kolejności.
- Pola: nazwa, ikona (emoji), kolor, punkty za jedno wykonanie (liczba całkowita 1–10), **limit wykonań dziennie** (1–20, domyślnie 1).
- Kolor można wybrać z gotowych albo ustawić suwakami RGB. Formularz pokazuje podgląd karty przed wykonaniem (ciemniejsza) i po nim (pełny kolor), a kolor tekstu dobiera się sam, żeby był czytelny.
- Przykład: „Umyć zęby”, 1 pkt, limit 2 razy dziennie, czyli maksymalnie 2 pkt na dzień.
- Usunięcie wymaga potwierdzenia. Task znika z listy, ale zdobyte za niego punkty zostają w historii.

**Zaliczanie**
- Ekran główny pokazuje wszystkie taski jako listę „co dziś zrobiłeś?” oraz postęp, np. `7 / 10 pkt`.
- Dotknięcie taska dodaje jedno wykonanie i pełną liczbę punktów. Licznik na karcie pokazuje np. `1/2`.
- Pierwsze wykonanie wypełnia całą kartę pełnym kolorem, drugie dodaje obramówkę w odcieniu taska, a trzecie i kolejne dają tylko efekt kliknięcia i zmieniają licznik.
- Po osiągnięciu limitu karta jest oznaczona jako ukończona i kolejne dotknięcia nic nie dodają.
- Przycisk `−`, widoczny po pierwszym wykonaniu, cofa ostatnie wykonanie z tego dnia.
- Punkty ponad cel liczą się normalnie, np. `13 / 10`.
- W kalendarzu można wejść w **dowolny miniony dzień** i dodać lub cofnąć wykonanie.

**Statystyki taska**
- Przycisk `›` na karcie taska otwiera jego ekran.
- Liczba wykonań: łącznie i w wybranym miesiącu. Dwa wykonania jednego dnia liczą się jako dwa.
- Suma punktów zdobytych za ten task i data ostatniego wykonania.
- Kalendarz miesiąca z zaznaczonymi dniami, w których task został wykonany, i liczbą wykonań, jeśli było ich więcej niż jedno, z przechodzeniem między miesiącami.

**Nagrody**
- Drobna animacja po każdym wykonaniu, konfetti po osiągnięciu celu dnia.
- **Punkty zdobyte w miesiącu**, widoczne na ekranie głównym i w historii.
- Poziom rosnący wraz z sumą wszystkich punktów, widoczny na ekranie głównym. Dotknięcie go pokazuje postęp do następnego.
- Awans na nowy poziom ma własną animację: pierścień dopełnia się do końca, a stary numer zmienia się w nowy.

**Historia i dane**
- Kalendarz miesiąca z liczbą punktów każdego dnia i wyróżnieniem dni z osiągniętym celem.
- Trwały zapis między sesjami.
- Eksport i import kopii zapasowej do pliku.

### Etap 2: sklep z nagrodami

Definiujesz własne nagrody z ceną, np. „odcinek serialu, 15 pkt” albo „nowa gra, 300 pkt”, i kupujesz je za zebrane punkty. Punkty zebrane w etapie 1 będą do wydania. Wydawanie zmniejszy tylko **saldo**, a nie historię, wynik miesiąca czy postęp dnia.

### Etap 3: pomysły na później

Odznaki, kategorie tasków, porównanie miesięcy na wykresie, propozycja podniesienia celu, gdy regularnie go przekraczasz.

### Poza zakresem

Serie i kary, planowanie tasków na dni, konta, synchronizacja, funkcje społecznościowe, publikacja w App Store, widżety, integracja z Apple Health.

## 4. Zasady gry

| Zagadnienie | Zasada |
|---|---|
| Granica dnia | Północ czasu lokalnego telefonu |
| Cel osiągnięty | Suma punktów dnia ≥ cel obowiązujący w tym dniu |
| Zmiana celu | Działa od dziś, nie zmienia oceny przeszłych dni |
| Dzień bez osiągniętego celu | Wygląda neutralnie: widać zdobyte punkty, bez czerwieni i komunikatów o porażce |
| Kilka wykonań tego samego dnia | Każde daje pełną liczbę punktów, aż do limitu taska |
| Zmiana limitu wykonań | Nie usuwa zapisanych wykonań. Jeśli dzień ma ich więcej niż nowy limit, nie można tylko dodać kolejnych |
| Zmiana punktów taska | Dotyczy nowych zaliczeń, stare zachowują wartość z chwili zaliczenia |
| Uzupełnianie minionego dnia | Dostępne są obecne taski z ich obecną wartością i limitem; punkty trafiają do tamtego dnia i miesiąca |
| Dni przyszłe | Nie można w nich nic zaliczyć |
| Dzień sprzed pierwszego ustawienia celu | Obowiązuje najwcześniejszy ustawiony cel |
| Cofnięcie zaliczenia | Służy do poprawiania pomyłek; usuwa punkty tylko za ten wpis |

**Poziomy:** poziom `L` wymaga łącznie `25 × L × (L − 1)` punktów, czyli kolejno 50, 150, 300, 500. Słabszy okres nigdy nie obniża poziomu.

**Przykładowe taski na start:**

| Task | Punkty za wykonanie | Limit dziennie |
|---|---|---|
| 🛏️ Pościelić łóżko | 1 | 1 |
| 🪥 Umyć zęby | 1 | 2 |
| 💧 Wypić 2 l wody | 1 | 1 |
| 🚶 Spacer | 2 | 2 |
| 📖 Czytanie 20 min | 2 | 3 |
| 🧹 Sprzątanie 15 min | 3 | 2 |
| 🏋️ Trening | 6 | 1 |

## 5. Ekrany

Styl: ciemne tło, kolorowe karty, duże pola dotyku, język polski. Na dole trzy zakładki. W etapie 2 dojdzie czwarta, „Nagrody”.

```text
   DZIŚ                        TASK                        HISTORIA
┌────────────────────────┐  ┌────────────────────────┐  ┌────────────────────────┐
│ Dziś             Lv 3  │  │ ‹ Wróć         Edytuj  │  │ ‹   Grudzień 2026    › │
│                        │  │ 🏋️ Trening      6 pkt  │  │ Pn Wt Śr Cz Pt So Nd   │
│      7 / 10 pkt ✎      │  │                        │  │     1  2  3  4  5  6   │
│ ██████████████░░░░░░   │  │ Łącznie       23 razy  │  │    10  4 12  – 11  7   │
│ W grudniu: 184 pkt     │  │ W grudniu      8 razy  │  │  7  8  9 10 11 12 13   │
│                        │  │ Punkty        138 pkt  │  │ 10 13  6 10  –  9 10   │
│ Co dziś zrobiłeś?      │  │ Ostatnio       wczoraj │  │ ...                    │
│ ┌────────────────────┐ │  │                        │  │                        │
│ │ 🏋️ Trening +6 1/1−›│ │  │ ‹   Grudzień 2026    › │  │ W grudniu    184 pkt   │
│ ├────────────────────┤ │  │ Pn Wt Śr Cz Pt So Nd   │  │ Dni z celem       14   │
│ │ 🪥 Zęby    +1 1/2−›│ │  │     1  2 (3) 4  5  6   │  │ Łącznie      214 pkt   │
│ ├────────────────────┤ │  │  7 (8) 9 10 11 12 13   │  │                        │
│ │ 📖 Czytanie+2 0/3 ›│ │  │ ...                    │  │                        │
│ └────────────────────┘ │  │                        │  │                        │
│      [ + Dodaj ]       │  │ (n) = dzień wykonania  │  │                        │
│ Dziś  Historia  Ustaw. │  │ Dziś  Historia  Ustaw. │  │ Dziś  Historia  Ustaw. │
└────────────────────────┘  └────────────────────────┘  └────────────────────────┘
```

- **Dziś:** dotknięcie karty dodaje wykonanie, `−` cofa ostatnie, `›` otwiera ekran taska, a dotknięcie celu pozwala go zmienić.
- **Task:** statystyki, kalendarz wykonań i przejście do edycji.
- **Formularz taska:** wysuwany od dołu, używany do dodawania i edycji; w trybie edycji zawiera usuwanie.
- **Historia:** dotknięcie dnia otwiera **widok dnia** z tą samą listą tasków co „Dziś”, gdzie można dodać lub cofnąć wykonanie. Widać tam też zaliczone wtedy taski, które później usunięto.
- **Ustawienia:** cel dzienny, taski (edycja, usuwanie, kolejność), eksport i import danych.

## 6. Stack i sposób wdrożenia

### Wybór: PWA

PWA to strona internetowa, którą dodajesz do ekranu początkowego iPhone'a. Ma własną ikonę, otwiera się na pełnym ekranie i działa offline.

Powód wyboru: pracujesz na Windowsie, a zwykłą aplikację na iPhone'a podpisuje się narzędziami Apple.

| Opcja | Koszt | Z Windowsa | Działa samodzielnie na telefonie | Ocena |
|---|---|---|---|---|
| **PWA** | 0 zł | Tak | Tak | **Wybrana** |
| React Native + Expo Go | 0 zł | Tak | Nie, to narzędzie do podglądu podczas programowania | Nie do codziennego użytku |
| React Native + Expo, własny build | [99 USD rocznie](https://expo.dev/blog/apple-developer-program-explained-free-vs-paid) | Tak, budowanie w chmurze | Tak | Gdy potrzebne będą funkcje natywne |
| Swift / SwiftUI | 0 lub 99 USD rocznie | Nie, wymaga Maca | Tak, za darmo tylko na 7 dni od podpisania | Odpada bez Maca |

### Technologie

| Element | Wybór | Po co |
|---|---|---|
| Język | TypeScript | Wyłapuje błędy przed uruchomieniem |
| Interfejs | React + Vite | Popularne, dużo materiałów do nauki |
| Dane | IndexedDB przez Dexie | Baza danych w telefonie |
| Tryb offline | vite-plugin-pwa | Instalacja i działanie bez sieci |
| Testy | Vitest | Sprawdzanie punktów, celów i dat |
| Hosting | GitHub Pages | Darmowy adres HTTPS |

Przejście później na React Native pozwoli zachować logikę i model danych, ale interfejs i zapis trzeba będzie napisać od nowa.

### Jak trafi na telefon

1. Kod trafia na GitHub, a GitHub Actions buduje i publikuje aplikację.
2. Na iPhonie otwierasz jej adres w Safari.
3. Wybierasz **Udostępnij → Do ekranu początkowego**.
4. Uruchamiasz ją z ikony. Kolejne wersje pobierają się i włączają same, gdy jest internet. Jeśli otwarty jest formularz lub inny panel, aplikacja czeka z odświeżeniem na jego zamknięcie.

Hosting udostępnia **tylko kod aplikacji**. Taski, punkty i historia nie opuszczają telefonu, chyba że sam wyeksportujesz kopię.

GitHub Pages na darmowym planie [wymaga publicznego repozytorium](https://docs.github.com/en/get-started/learning-about-github/githubs-plans). Repozytorium będzie więc publiczne; nie będzie w nim Twoich danych.

### Ograniczenia PWA

- **Przypomnienia:** powiadomienia o ustalonej godzinie przy zamkniętej aplikacji wymagałyby serwera. Zastępczo można ustawić powtarzalne przypomnienie w systemowej aplikacji Przypomnienia.
- **Brak widżetów** na ekranie początkowym.
- **Dane są przypisane do ikony i adresu.** Usunięcie aplikacji usuwa dane, a zmiana adresu oznacza start z pustą bazą. Dlatego eksport jest już w MVP.
- **Trwałość:** Safari kasuje dane stron po 7 dniach używania przeglądarki bez wizyty na stronie. Według [WebKit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/) aplikacje z ekranu początkowego mają osobny licznik i nie powinno ich to dotyczyć. Aplikacja dodatkowo poprosi o [trwały zapis](https://webkit.org/blog/14403/updates-to-storage-policy/), ale nie jest to absolutna gwarancja.

## 7. Model danych

```ts
interface Task {
  id: string;
  name: string;
  icon: string;            // emoji
  color: string;
  points: number;          // za jedno wykonanie, 1–10
  dailyLimit: number;      // maks. wykonań dziennie, 1–20
  order: number;
  archivedAt?: string;     // ustawiane przy usunięciu
}

interface Completion {     // jeden wpis = jedno wykonanie
  id: string;
  taskId: string;
  date: string;            // dzień, którego dotyczy: lokalna data RRRR-MM-DD
  taskName: string;        // kopia z chwili zaliczenia
  taskIcon: string;
  points: number;          // kopia z chwili zaliczenia
  createdAt: string;       // chwila dodania, do cofania ostatniego wpisu
}

interface GoalChange {
  effectiveFrom: string;   // lokalna data RRRR-MM-DD
  points: number;
}
```

- Liczba wpisów dla pary `taskId + date` nie może przekroczyć limitu w chwili dodawania. Sprawdzenie i zapis odbywają się w jednej transakcji, więc szybkie dotknięcia nie ominą limitu.
- Cel dnia to ostatni wpis `GoalChange` z datą nie późniejszą niż ten dzień, a jeśli takiego nie ma, wpis najwcześniejszy.
- Sumy, wynik miesiąca, poziom i statystyki tasków są zawsze **wyliczane** z zaliczeń, a nie zapisywane osobno. Dzięki temu uzupełnienie minionego dnia od razu poprawia wszystkie liczby.
- Kopia zapasowa to plik JSON z numerem wersji formatu. Import po potwierdzeniu zastępuje wszystkie dane.
- Etap 2 doda tabele `Reward` i `Purchase`.

## 8. Plan prac

| Krok | Rezultat |
|---|---|
| 1. Szkielet | Pusta aplikacja zainstalowana na iPhonie i działająca offline |
| 2. Taski i dzień | Lista tasków, dodawanie i cofanie wykonań, limity, zmienny cel dzienny, trwały zapis |
| 3. Historia i statystyki | Kalendarz, uzupełnianie minionych dni, ekran taska, wynik miesiąca |
| 4. Nagrody i kopia zapasowa | Animacje, konfetti, poziomy, eksport i import; koniec MVP |
| 5. Sklep z nagrodami | Etap 2, po okresie używania MVP |

Instalacja na telefonie jest pierwsza, bo to najbardziej niepewny element.

**MVP jest gotowe, gdy na iPhonie:**

- [ ] aplikacja uruchamia się z ikony w trybie samolotowym,
- [ ] taski i punkty są na miejscu po zamknięciu aplikacji i restarcie telefonu,
- [ ] osiągnięcie dziennego celu uruchamia konfetti,
- [ ] zmiana celu z 5 na 7 działa od dziś i nie zmienia oceny minionych dni,
- [ ] task z limitem 2 można wykonać dwa razy dziennie, trzecie dotknięcie nic nie dodaje, a `−` cofa jedno wykonanie,
- [ ] zaliczenie taska w minionym dniu zmienia punkty tego dnia, jego miesiąca i statystyki taska,
- [ ] ekran taska pokazuje poprawną liczbę wykonań i właściwe dni w kalendarzu,
- [ ] zmiana punktów lub usunięcie taska nie zmienia historii,
- [ ] po północy zaczyna się nowy dzień, a poprzedni zostaje w historii,
- [ ] eksport i import odtwarzają wszystkie dane.

## 9. Decyzje

| Temat | Decyzja |
|---|---|
| Technologia | PWA, bez własnych przypomnień i widżetów |
| Repozytorium | Publiczne |
| Cel dzienny | Ustalany i zmieniany przez użytkownika |
| Taski | Lista do wyboru, bez planowania na dni |
| Wykonania w ciągu dnia | Wiele, do limitu ustawianego osobno dla każdego taska; dotknięcie dodaje jedno |
| Poziom | Widoczny, tylko rośnie wraz z punktami |
| Sklep z nagrodami | Później; na razie punkty się zbierają i widać wynik miesiąca |
| Kary i serie | Brak, tylko pozytywne wzmocnienie |
| Minione dni | Można edytować dowolny dzień z kalendarza |
