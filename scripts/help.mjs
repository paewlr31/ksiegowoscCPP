#!/usr/bin/env node
/**
 * Weryfikowalna „pomoc w aplikacji” (odpowiednik --help z kryteriów kursu).
 * Uruchom: npm run help
 */
const tekst = `
Biuro & Księgi — pomoc (npm run help)

UŻYCIE
  npm run help          ta pomoc
  npm test              testy jednostkowe silnika (VAT/CIT/dekret)
  npm run test:ksef     live: logowanie do api-test.ksef.mf.gov.pl
  npm run dev           lokalny serwer http://localhost:3000
  npm run build         build produkcyjny

HELP W PRZEGLĄDARCE
  /pomoc                skrót dla użytkownika
  DOKUMENTACJA.md       pełna instrukcja
  scenariuszDefault.md  ścieżka demo (VAT 23% / CIT 9%)

BRAMKI TESTOWE MF
  KSeF   https://api-test.ksef.mf.gov.pl
  JPK    https://test-e-dokumenty.mf.gov.pl
  (CIT-8 / KRS — brak sandboxu jak JPK; generujesz dokumenty w /sprawozdania)

REPO
  GitHub publiczne + README + sekcja AI policy

BOOST / ALFA C++ (folder alfa/)
  scripts\\build-alfa.cmd
  alfa\\build\\Release\\ksiegowosc-alfa.exe --help
  alfa\\build\\Release\\ksiegowosc-alfa.exe --demo
  ctest --test-dir alfa\\build -C Release

Boost: Program_options (--help) + Multiprecision (Money)
`;

console.log(tekst.trim());
process.exit(0);
