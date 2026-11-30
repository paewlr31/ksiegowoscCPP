# Biuro & Księgi

Aplikacja webowa: **landing biura rachunkowego** + **pełny system księgowy / magazyn** dla spółek z o.o.

- Instrukcja „dla debila”: **[DOKUMENTACJA.md](./DOKUMENTACJA.md)**
- **Scenariusz default (CIT 9% / VAT 23% / UZ student):** **[scenariuszDefault.md](./scenariuszDefault.md)**
- Specyfikacja: **[wymagania.txt](./wymagania.txt)**
- Plan kursu C++ (osobny tor): **[plan-realizacji.txt](./plan-realizacji.txt)**

## Szybki start

```bash
npm install
cp .env.example .env.local
# wklej DATABASE_URL z Neon + AUTH_SECRET
npm run dev
```

Otwórz http://localhost:3000

### Weryfikacja na prezentację (komendy)

**Web (Node):**
```bat
npm run help
npm test
```

**Alfa C++ + Boost** (folder `alfa/`):
```bat
scripts\build-alfa.cmd
alfa\build\Release\ksiegowosc-alfa.exe --help
alfa\build\Release\ksiegowosc-alfa.exe --demo
ctest --test-dir alfa\build -C Release --output-on-failure
```

Help w przeglądarce: `/pomoc` · pełna instrukcja: `DOKUMENTACJA.md` · szczegóły C++: `alfa/README.md`

**Admin bootstrap:** `admin@ksiegowosc.local` / `Admin123!`

## Moduły (E2E)

Auth/role · Landing/cennik/kalkulator/leady · Faktury/KSeF · Koszty · Księgi/obrotówka · Rozrachunki · Kontrahenci/AML · OCR · Bank MT940 · Kasa · Środki trwałe/amortyzacja · Magazyn PZ/WZ/RW/MM FIFO · Kadry macierz UoP/UZ/UoD · VAT/JPK · CIT + E-CIT/WHT/OSS · Dywidendy · Finansowanie · Inwestycje · Sprawozdania · Raport inwestorski · Kalendarz obowiązków · Freelancer · Panel księgowego · PWA

Dane: Neon **lub** lokalne `.data/` (moduły + magazyn działają offline-DB).

## AI policy

Wolno używać AI. Autor odpowiada za poprawność. Naliczenia podatkowe = DEMO do weryfikacji prawnej.
