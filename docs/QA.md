# Golden Bones — kontrola jakości

## Automatyczne testy

`npm test` sprawdza zawijanie wszystkich krawędzi, blokadę zawracania, wzrost, punktację, kolizję z opuszczaną końcówką, wolne pola, progi serduszka, rekord, odmianę słowa „punkt”, tempo oraz błędny lub niedostępny zapis przeglądarki.

`npm run build` sprawdza typy TypeScript i tworzy produkcyjną wersję Vite. Oba polecenia są obowiązkowym krokiem workflow GitHub Pages.

## Zweryfikowane w przeglądarce

- ekran startowy i dostępne nazwy elementów,
- start przyciskiem oraz odliczanie,
- brak przechwytywania gestów przez pustą warstwę planszy,
- ręczna pauza i wznowienie z odliczaniem,
- pojedyncze, trwałe przełączenie dźwięku,
- widok laptopowy `1280×720`,
- widok tabletu `768×1024`,
- proporcja Canvas `5:4`,
- brak poziomego przewijania i błędów konsoli.

## Kontrola przed wydaniem

- [ ] krótka runda strzałkami i WASD,
- [ ] krótka runda gestem na fizycznym iPadzie,
- [ ] krótka runda gestem na fizycznym tablecie z Androidem,
- [ ] zebranie serduszka i celowe użycie ochrony,
- [ ] ponowne otwarcie gry bez sieci po pierwszej wizycie,
- [ ] kontrola opublikowanej ścieżki GitHub Pages.

Testy na prawdziwych urządzeniach pozostają końcową kontrolą sprzętową, ponieważ emulator nie odwzorowuje wszystkich gestów Safari i Chrome.
