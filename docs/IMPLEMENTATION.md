# Golden Bones — dokumentacja implementacji

Główne platformy docelowe to komputery, laptopy i tablety. Telefony są obsługiwane jedynie w trybie best effort i nie wyznaczają głównego kierunku interfejsu.

## Stan projektu

### Zaimplementowane

- Vite + TypeScript + Canvas 2D,
- responsywna plansza w pastelowym, ręcznie rysowanym stylu,
- ciągły ruch psa,
- strzałki, WASD oraz gesty swipe,
- blokada natychmiastowego zawracania,
- przechodzenie przez krawędzie planszy,
- zwykłe kości, wynik i wzrost ogonka co 3 kości,
- złote kości, piłki tenisowe i psie przysmaki,
- ekran startu i przyjazny ekran zakończenia,
- najlepszy wynik w `localStorage`,
- komunikaty i opisy po polsku,
- proste dźwięki z Web Audio API,
- animowane iskierki po zebraniu przedmiotu,
- łagodne zwiększanie tempa wraz z wynikiem,
- serduszko ochronne pojawiające się po każdych 50 punktach; po zebraniu daje „Puppy Save”, który przy zaplątaniu odsyła pieska bezpiecznie na start z zachowaniem punktów.
- kołysanie segmentów, merdający ogonek oraz dekoracje kwiatów i chmurek.
- łagodne zakończenie rundy: serduszka i gwiazdki przed ekranem podsumowania.
- trzy przełączane pastelowe otoczenia planszy zapamiętywane lokalnie.
- bezpieczny zapis ustawień i rekordu z walidacją,
- automatyczna pauza po schowaniu karty,
- ekran zwycięstwa po zapełnieniu całej planszy,
- poprawna obsługa zwalnianej końcówki ogona oraz złotej kości,
- współdzielony kontekst audio i odblokowane gesty swipe podczas rundy.
- jawny stan rundy, anulowanie opóźnionych ekranów oraz odliczanie `3–2–1–START`,
- ręczna pauza i bezpieczna pauza po ukryciu karty,
- HUD z punktami, rekordem, ochroną i paskiem postępu do serduszka,
- trzy tryby gry i trzy ustawienia tempa,
- tryb „Spokojny spacer” ze stałą prędkością oraz „Zabawa bez końca” z łagodnym ratunkiem,
- losowane misje, cztery naklejki i garderoba odblokowywana osiągnięciami,
- cztery krainy zmieniające planszę i kolor interfejsu,
- udoskonalony Goldenek z mimiką, łapkami, dodatkami i ogonem,
- większe, pulsujące przedmioty, płynny ruch oraz animowane przejścia przez krawędzie,
- dostępne dialogi, komunikaty `aria-live`, wyraźny fokus i przyciski tabletowe,
- zapamiętywanie dźwięku, krainy, ograniczenia animacji, rekordu, garderoby i albumu,
- manifest aplikacji i service worker umożliwiający działanie offline,
- 19 testów jednostkowych uruchamianych również przed publikacją.

### Poza zakresem bieżącej wersji

- zewnętrzne sprite'y — oprawa jest celowo rysowana proceduralnie w Canvas,
- muzyka w tle i pliki audio,
- przeszkody środowiskowe,
- osobne poziomy i ekran ukończenia poziomu.

## Decyzje projektowe

### Wzrost ogonka

Na prośbę rodzica ogonek rośnie co trzy zwykłe kości, a nie po każdej kości. Specjalne przedmioty mogą dać dodatkowe segmenty. Dzięki temu plansza nie robi się zbyt szybko trudna dla dziecka.

### Krawędzie

Krawędzie zawijają się. To zastępuje surową kolizję ze ścianą i pozwala skupić uwagę na sterowaniu pieskiem oraz jego ogonkiem.

### Specjalne przedmioty

Jeden przedmiot leży na planszy naraz. Po zebraniu losowany jest następny. Złota kość pojawia się rzadko, a piłka i przysmak trochę częściej. Ich działanie jest proste i przewidywalne.

## Plan kolejnych iteracji

Pełny audyt, zrealizowany backlog i dalsze pomysły znajdują się w [ROADMAP.md](ROADMAP.md). Wyniki kontroli przeglądarkowej opisuje [QA.md](QA.md).

## Weryfikacja

Automatyczna kontrola jakości:

```bash
npm test
npm run build
```

Oba polecenia są wykonywane w GitHub Actions przed publikacją. Interaktywną checklistę zawiera [QA.md](QA.md).
