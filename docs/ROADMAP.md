# Golden Bones — audyt i roadmapa

Dokument zbiera wnioski z przeglądu przeprowadzonego przez sześć niezależnych subagentów: architektura, mechanika gry, UX dziecięcy, grafika Canvas, mobile i dostępność oraz QA. Jest źródłem zadań dla kolejnych iteracji.

## Platformy docelowe

Priorytetem są **komputery, laptopy i tablety**. Klawiatura oraz sterowanie dotykowe na większym ekranie są równorzędnymi sposobami gry. Telefony są platformą dodatkową: strona nie powinna być zepsuta, ale osobny układ dla bardzo małych ekranów, telefoniczny D-pad i optymalizacja krótkiego trybu landscape nie blokują wydania.

## Priorytety

- **P0** — błąd blokujący podstawową rozgrywkę,
- **P1** — istotna regresja lub ryzyko utraty poprawnego stanu,
- **P2** — jakość, wydajność i przypadki brzegowe,
- **P3** — rozwój produktu i oprawy.

## Stabilność i mechanika

### P0

- [x] Wyłączyć przechwytywanie gestów przez pustą warstwę `game-layer` podczas rundy albo przenieść obsługę gestów na wspólny kontener planszy.
- [ ] Sprawdzić swipe na prawdziwym iPadzie oraz tablecie z Androidem.

### P1

- [x] Poprawić złotą kość: dokładnie +5 punktów i +2 segmenty.
- [x] Zezwolić na wejście na pole właśnie opuszczane przez końcówkę ogona, jeżeli w tej turze pies nie rośnie.
- [x] Losować collectible z listy wolnych pól; pełna plansza kończy się ekranem zwycięstwa.
- [x] Bezpiecznie odczytywać i zapisywać `localStorage`: `try/catch`, walidacja liczb i wartości domyślne.
- [x] Zastąpić powiązane flagi `running` i `ending` jednym stanem rundy.
- [x] Anulować opóźnione przejścia ekranów przy rozpoczęciu nowej rundy.
- [x] Dodać pauzę po `visibilitychange`, aby powrót do karty nie powodował niespodziewanego ruchu.

### P2

- [x] Zerować `timer` przy starcie, wznowieniu i ratunku.
- [x] W akumulatorze czasu odejmować długość kroku zamiast zerować całość.
- [x] Zachować wybrany kierunek przy starcie strzałką lub gestem zamiast zawsze ruszać w prawo.
- [x] Uporządkować bufor wejścia: maksymalnie jeden skręt na krok.
- [x] Nie generować kolejnego serduszka, gdy ochrona jest już aktywna; próg zostaje odłożony do czasu wykorzystania ochrony.
- [x] Oddzielić tempo gry od punktów bonusowych; nagroda nie powinna niespodziewanie zwiększać trudności.
- [x] Dodać obsługę `touchcancel`.

## Architektura

Obecny `src/main.ts` odpowiada jednocześnie za stan, zasady, rendering, UI, input, audio i zapis danych. Docelowo należy przejść do małych funkcji i czystego stanu, bez wymuszania rozbudowanej hierarchii klas.

Proponowana struktura:

```text
src/
├── main.ts
├── game/
│   ├── types.ts
│   ├── config.ts
│   ├── createGame.ts
│   ├── updateGame.ts
│   ├── collision.ts
│   ├── collectibles.ts
│   └── difficulty.ts
├── runtime/
│   ├── GameLoop.ts
│   ├── InputController.ts
│   ├── AudioService.ts
│   └── StorageService.ts
├── rendering/
│   ├── CanvasRenderer.ts
│   ├── drawDog.ts
│   ├── drawCollectibles.ts
│   ├── drawDecorations.ts
│   └── drawParticles.ts
└── ui/
    ├── dom.ts
    ├── hud.ts
    └── screens.ts
```

Główna aktualizacja powinna działać jak czysta funkcja `step(state, input, random)` i zwracać nowy stan oraz zdarzenia, np. `COLLECTED`, `HEART_UNLOCKED`, `RESCUED`, `GAME_OVER` i `BOARD_COMPLETE`.

## Testy i QA

### Testy jednostkowe

- [x] zawijanie każdej krawędzi,
- [x] blokada ruchu w przeciwnym kierunku,
- [x] wejście na opuszczaną końcówkę ogona,
- [x] wzrost po każdej trzeciej zwykłej kości,
- [x] złota kość: +5 punktów i dokładnie +2 segmenty,
- [x] serduszko po przekroczeniu kolejnych progów 50 punktów,
- [x] ratunek: zachowanie wyniku, skrócenie psa i zużycie ochrony,
- [x] rekord niższy, równy i wyższy od poprzedniego,
- [x] błędne oraz niedostępne `localStorage`,
- [x] ostatnie wolne pole i całkowicie pełna plansza,
- [x] minimalna prędkość gry.

### Testy przeglądarkowe

- [x] start przyciskiem, Enterem, spacją, strzałką i gestem,
- [x] restart po zakończeniu,
- [x] sterowanie klawiaturą, swipe i ekranowym krzyżakiem,
- [x] trwałość rekordu po przeładowaniu,
- [x] brak błędów konsoli,
- [x] działanie pod ścieżką GitHub Pages,
- [x] widoki laptopowe 1280×720 i 1440×900 oraz tablety 768×1024, 1024×768 i 1366×1024,
- [x] działanie bez Google Fonts oraz z ograniczonym ruchem.

Workflow deploya powinien uruchamiać kompilację i testy przed publikacją.

## Mobile i dostępność

- [x] Użyć proporcji planszy `20 / 16` i dopracować wykorzystanie miejsca na laptopach oraz tabletach.
- [x] Zapewnić podstawowy fallback dla mniejszych ekranów bez traktowania telefonu jako platformy priorytetowej.
- [x] Ignorować globalne skróty startu, gdy fokus znajduje się na przycisku lub linku.
- [x] Zapewnić wygodne cele dotykowe na tabletach; ekranowy D-pad pozostaje opcjonalnym usprawnieniem dostępności.
- [x] Powiększyć przyciski dźwięku i GitHuba do wygodnego rozmiaru dotykowego.
- [x] Dodać `role="dialog"`, `aria-modal`, etykiety i zarządzanie fokusem.
- [x] Dodać `aria-live` dla punktów, ratunku, rekordu i zakończenia rundy.
- [x] Ustawić `aria-pressed` oraz dynamiczną nazwę przycisku dźwięku.
- [x] Dodać wyraźne style `:focus-visible`.
- [x] Przyciemnić drobny tekst, instrukcje i przycisk główny do kontrastu minimum 4.5:1.
- [x] Obsłużyć `prefers-reduced-motion`.
- [ ] Zweryfikować układ w Safari na iPadzie i Chrome na tablecie z Androidem.

## HUD i onboarding

- [x] Zmienić etykietę `KOŚCI` na `PUNKTY`.
- [x] Rozdzielić wynik, rekord i ochronę na czytelne elementy.
- [x] Pokazać progres do serduszka jako pasek `32/50`.
- [x] Poprawić odmianę `punkt`, `punkty`, `punktów`.
- [x] Dodać opcjonalny samouczek pokazujący ruch, zawijanie krawędzi, punktację i serduszko.
- [x] Dodać odliczanie `3–2–1–Start` po starcie, wznowieniu i ratunku.
- [x] Pokazywać krótkie komunikaty progowe, np. „Jeszcze 5 punktów do serduszka!”.

## Oprawa wizualna

- [x] Dopasować Canvas do proporcji siatki 5:4 i ograniczyć puste pasy.
- [x] Osłabić siatkę oraz dodać bardzo subtelną teksturę papieru lub trawy.
- [x] Powiększyć głowę Goldenka i obracać ją zgodnie z kierunkiem ruchu.
- [x] Dodać pyszczek, uśmiech, język i refleksy w oczach.
- [x] Zastąpić białe koła na ciele nieregularnymi refleksami futra.
- [x] Nakładać segmenty lekko na siebie i dodać naprzemienne łapki.
- [x] Narysować ogon zwężającymi się krzywymi zaczepionymi przy krawędzi ostatniego segmentu.
- [x] Powiększyć collectible, dodać miękki cień i spokojne pulsowanie.
- [x] Złotej kości dodać iskierki, serduszku bicie, a piłce żółtozielony tenisowy wygląd.
- [x] Interpolować ruch pomiędzy polami oraz obsłużyć płynne przejście przez krawędzie.
- [x] Aktualizować cząsteczki według `deltaTime`.
- [x] Rozszerzyć motywy o kolory całego interfejsu przez zmienne CSS.
- [x] Zamienić cykliczny wybór motywu na trzy widoczne próbki kolorów.

## Wydajność i platforma

- [x] Utrzymywać jeden współdzielony `AudioContext` tworzony po pierwszej interakcji.
- [x] Zapamiętać rozmiar Canvas przez `ResizeObserver`.
- [x] Zaokrąglać bitmapę Canvas przez `Math.round(width * dpr)`.
- [x] Buforować statyczne tło, siatkę i dekoracje.
- [x] Przekazywać jeden znacznik czasu do całego renderera.
- [x] Unikać `slice().reverse()` i tworzenia tablic w każdej klatce.
- [x] Zapisać preferencję dźwięku i trybu ruchu.
- [x] Zapewnić lokalny fallback fontów i poprawne działanie offline.
- [x] Aktualizować zależności i akcje GitHub Pages przez miesięczne aktualizacje Dependabot.

## Nowe funkcjonalności

### Najbliższe

- [x] Tryby tempa: Spokojny, Normalny i Szybki.
- [x] Pauza ręczna oraz automatyczna.
- [x] Tryb „Spokojny spacer” ze stałym tempem.
- [x] Tryb bez końca, w którym zaplątanie zawsze przenosi psa na start.
- [x] Krótkie misje: wynik, liczba piłek, przejścia przez krawędź i złote kości.

### Dalszy rozwój

- [x] Album naklejek i odznak.
- [x] Garderoba Goldenka: obroże, kokardki i czapki.
- [x] Strefy przygody: park, plaża, jesienny las i śnieżny ogród.
- [x] Ustawienia rodzica: tempo, przyspieszanie, sterowanie i łagodność kolizji realizowane przez tryby gry.
- [x] Nowe kosmetyczne nagrody za ukończone misje.

## Kolejność realizacji

### Etap 1 — stabilizacja

Mechanika wzrostu, kolizje, swipe, timer, pełna plansza, bezpieczny storage, stan rundy, pauza i audio.

### Etap 2 — testowalny fundament

Wydzielenie czystej logiki, Vitest, testy przeglądarkowe i bramka jakości w deployu.

### Etap 3 — UX, desktop i tablety

Nowy HUD, pasek serduszka, odliczanie, układ dla laptopów i tabletów, kontrast oraz dostępność.

### Etap 4 — visual polish

Proporcje planszy, nowy Goldenek, większe collectible, płynny ruch, efekty oraz spójne motywy.

### Etap 5 — regrywalność

Tryby tempa, samouczek, misje, album, garderoba i kolejne światy.
