# Biuro & Księgi

Aplikacja webowa: **landing biura rachunkowego** + **pełny system księgowy / magazyn** dla spółek z o.o.  
Alfa C++ (`alfa/`): CLI z **Boost.Program_options** + **Boost.Multiprecision** + **nlohmann/json**.

- **Produkcja (Vercel):** https://ksiegowosc-cpp.vercel.app/
- Instrukcja: **[DOKUMENTACJA.md](./DOKUMENTACJA.md)** · scenariusz: **[scenariuszDefault.md](./scenariuszDefault.md)**
- Prezentacja CMD: **[PREZENTACJA-KOMENDY.txt](./PREZENTACJA-KOMENDY.txt)** · alfa: **[alfa/README.md](./alfa/README.md)**

## Prezentacja — wklej CAŁOŚĆ do CMD (po kolei)

```bat
cd /d C:\Users\pryce\Desktop\studia\CPP\ksiegowosc
git remote -v
alfa\build\Release\ksiegowosc-alfa.exe --help
alfa\build\Release\ksiegowosc-alfa.exe --version
alfa\build\Release\ksiegowosc-alfa.exe --demo
alfa\build\Release\alfa_tests.exe
ctest --test-dir alfa\build -C Release --output-on-failure
npm test
```

Jak nie ma `.exe` — najpierw jedna linia, potem znowu blok powyżej:
```bat
scripts\build-alfa.cmd
```

Potem przeglądarka: https://ksiegowosc-cpp.vercel.app/ → `/faktury` → `/vat` → `/sprawozdania` → `/pomoc`

## Szybki start (dev lokalny)

```bash
npm install
cp .env.example .env.local
npm run dev
```

http://localhost:3000 · Admin: `admin@ksiegowosc.local` / `Admin123!`

## Moduły (E2E)

Auth/role · Landing/cennik/kalkulator/leady · Faktury/KSeF · Koszty · Księgi/obrotówka · Rozrachunki · Kontrahenci/AML · OCR · Bank MT940 · Kasa · Środki trwałe/amortyzacja · Magazyn PZ/WZ/RW/MM FIFO · Kadry macierz UoP/UZ/UoD · VAT/JPK · CIT + E-CIT/WHT/OSS · Dywidendy · Finansowanie · Inwestycje · Sprawozdania · Raport inwestorski · Kalendarz obowiązków · Freelancer · Panel księgowego · PWA

Dane: Neon **lub** lokalne `.data/` (moduły + magazyn działają offline-DB).

## AI policy

Wolno używać AI. Autor odpowiada za poprawność. Naliczenia podatkowe = DEMO do weryfikacji prawnej.
