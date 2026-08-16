# Golden Bones 🐾

Mała, kolorowa gra webowa dla dzieci inspirowana mechaniką Snake. Gracz prowadzi sympatycznego golden retrievera, zbiera kości i pomaga mu bezpiecznie przemierzać pastelową planszę.

## Uruchomienie

Wymagany jest Node.js 18+.

```bash
npm install
npm run dev
```

Gra będzie dostępna pod adresem pokazanym przez Vite. Produkcyjną wersję można sprawdzić poleceniem:

```bash
npm run build
npm run preview
```

## Sterowanie

- strzałki lub `WASD` na komputerze,
- przesunięcie palcem po planszy na telefonie i tablecie,
- `Spacja` lub `Enter`, aby rozpocząć grę z ekranu startowego.

Piesek przechodzi przez krawędzie planszy i pojawia się po drugiej stronie. Nie może wejść w swój własny ogonek.

## Zasady

- zwykła kość daje 1 punkt,
- ogonek rośnie o jeden segment po każdych 3 zebranych zwykłych kościach,
- złota kość daje 5 punktów i dwa segmenty,
- piłka tenisowa daje 3 punkty,
- psi przysmak daje 2 punkty,
- po każdych 50 zwykłych kości pojawia się serduszko; po zebraniu chroni przed jednym zaplątaniem,
- najlepszy wynik zapisuje się lokalnie w przeglądarce.
- przyciskiem w prawym dolnym rogu można zmienić pastelowe otoczenie planszy.

Gra pozostaje celowo łagodna: tempo zaczyna się spokojnie, a zwiększa się dopiero wraz z wynikiem.

## Publikacja na GitHub Pages

Projekt zawiera gotowy workflow GitHub Actions w `.github/workflows/deploy-pages.yml`. Po pierwszym wypchnięciu zmian na gałąź `master`:

1. Otwórz w repozytorium **Settings → Pages**.
2. W sekcji **Build and deployment** wybierz **GitHub Actions**.
3. Workflow zbuduje grę i opublikuje ją pod adresem `https://prestarius.github.io/golden-bones/`.

Kolejne wypchnięcia na `master` będą automatycznie aktualizowały stronę.

## Struktura

Wersja prototypowa trzyma logikę gry w `src/main.ts`, a styl wizualny w `src/style.css`. Canvas odpowiada za planszę i postać, natomiast HTML/CSS za interfejs, ekrany i HUD. To celowy, lekki fundament bez frameworka UI.

Szczegółowy opis aktualnego stanu, decyzji projektowych i kolejnych etapów znajduje się w [docs/IMPLEMENTATION.md](docs/IMPLEMENTATION.md).

## Licencja

Projekt rodzinny / edukacyjny. Do dalszego rozwijania według potrzeb.
