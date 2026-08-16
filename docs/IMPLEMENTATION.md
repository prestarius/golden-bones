# Golden Bones — dokumentacja implementacji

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
- serduszko ochronne pojawiające się po każdych 50 zwykłych kości; po zebraniu daje „Puppy Save”, który przy zaplątaniu odsyła pieska bezpiecznie na start z zachowaniem punktów.
- kołysanie segmentów, merdający ogonek oraz dekoracje kwiatów i chmurek.
- łagodne zakończenie rundy: serduszka i gwiazdki przed ekranem podsumowania.
- trzy przełączane pastelowe otoczenia planszy zapamiętywane lokalnie.

### Świadomie odłożone

- osobne pliki klas `Game`, `Dog`, `Renderer` itd. — obecny prototyp jest wystarczająco mały, aby jeden moduł pozostał czytelny,
- prawdziwe ilustracje i sprite'y — obecne kształty Canvas są lekkimi placeholderami w stylu rysunkowym,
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

1. Przetestować grę z córką na komputerze i urządzeniu dotykowym.
2. Dobrać tempo początkowe i częstotliwość przedmiotów specjalnych.
3. Dodać prawdziwą ilustrację golden retrievera jako asset Canvas/SVG.
4. Włączyć GitHub Pages w ustawieniach repozytorium i opublikować pierwszą wersję.

## Weryfikacja

Podstawowa kontrola jakości:

```bash
npm run build
```

Powinna zakończyć się bez błędów TypeScript i Vite. Interaktywnie należy sprawdzić start przyciskiem, `Spacją`, klawiaturą, swipe, zawijanie krawędzi, zapis najlepszego wyniku oraz ekran końca gry.
