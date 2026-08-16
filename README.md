# Golden Bones 🐾

[![Opublikuj Golden Bones](https://github.com/prestarius/golden-bones/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/prestarius/golden-bones/actions/workflows/deploy-pages.yml)

Kolorowa gra przeglądarkowa dla dzieci inspirowana klasycznym Snake. Zamiast węża gracz prowadzi sympatycznego golden retrievera, który zbiera kości, piłeczki i przysmaki, rośnie oraz próbuje nie zaplątać się we własny puszysty ogonek.

**[Zagraj w Golden Bones](https://prestarius.github.io/golden-bones/)**

Gra została stworzona dla Oli 💛

## O grze

Golden Bones jest niewielką, przyjazną grą bez przemocy i agresywnych komunikatów. Ma pastelowy, ręcznie rysowany klimat dziecięcej książeczki, spokojne tempo oraz łagodną mechanikę ratunku.

Najważniejsze cechy:

- golden retriever z animowanym ciałem i merdającym ogonkiem,
- sterowanie klawiaturą i gestami na ekranach dotykowych,
- przechodzenie przez krawędzie planszy,
- zwykłe i specjalne przedmioty do zebrania,
- serduszko chroniące przed jednym zaplątaniem,
- lokalny rekord zapamiętywany przez przeglądarkę,
- cztery pastelowe krainy: Łąka, Plaża, Jesienny las i Śnieżny ogród,
- tryb klasyczny, spokojny spacer oraz zabawa bez końca,
- trzy ustawienia tempa i opcja ograniczenia ruchomych efektów,
- krótkie misje, album naklejek i garderoba z odblokowywanymi dodatkami,
- ręczna i automatyczna pauza z bezpiecznym odliczaniem,
- możliwość działania offline po pierwszym uruchomieniu,
- polski interfejs i przyjazny ekran zakończenia rundy,
- interfejs projektowany przede wszystkim dla komputerów, laptopów i tabletów.

## Zasady i punktacja

| Przedmiot | Nagroda | Działanie |
| --- | ---: | --- |
| Zwykła kość | +1 punkt | Ogonek rośnie po każdych 3 zwykłych kościach |
| Psi przysmak | +2 punkty | Dodatkowa nagroda punktowa |
| Piłka tenisowa | +3 punkty | Dodatkowa nagroda punktowa |
| Złota kość | +5 punktów | Specjalny wzrost ogonka |
| Serduszko | ochrona | Pojawia się co 50 punktów i ratuje przed jednym zaplątaniem |

Tempo zaczyna się spokojnie i delikatnie rośnie wraz z postępem. Po wykorzystaniu serduszka piesek wraca na bezpieczny start, zachowując zdobyte punkty.

## Sterowanie

- komputer: strzałki lub `WASD`,
- tablet: przesunięcie palcem po planszy lub ekranowy krzyżak,
- rozpoczęcie rundy: przycisk, `Spacja` lub `Enter`.

Piesek nie może natychmiast zawrócić w przeciwnym kierunku.

## Technologie

- Vite,
- TypeScript,
- HTML Canvas 2D,
- CSS,
- Web Audio API,
- GitHub Actions i GitHub Pages.

Projekt nie używa frameworka UI ani backendu.

## Uruchomienie lokalne

Wymagany jest Node.js i npm.

```bash
npm install
npm run dev
```

Kompilacja wersji produkcyjnej:

```bash
npm run build
npm run preview
```

Testy reguł gry:

```bash
npm test
```

## Dokumentacja i rozwój

- [Stan implementacji](docs/IMPLEMENTATION.md)
- [Audyt i roadmapa](docs/ROADMAP.md)

Roadmapa funkcjonalna została wdrożona. Dokumenty opisują decyzje, pokrycie testami i checklistę kontroli jakości. Telefony pozostają platformą dodatkową i nie są głównym celem projektu.

## Struktura projektu

```text
src/
├── game/         # czyste reguły, punktacja, tempo i testy
├── runtime/      # bezpieczny zapis ustawień oraz audio
├── main.ts       # stan rundy, interfejs i rendering Canvas
├── style.css     # wygląd strony, HUD-u i ekranów gry
└── vite-env.d.ts # typy środowiska Vite
public/
├── manifest.webmanifest
└── sw.js         # obsługa działania offline
```

## Licencja

Rodzinny projekt edukacyjny rozwijany jako mała gra webowa.
