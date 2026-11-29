# Biuro & Księgi

Aplikacja webowa: **landing biura rachunkowego** + **darmowy system księgowy / magazyn** dla spółek z o.o.

Pełna instrukcja krok po kroku: **[DOKUMENTACJA.md](./DOKUMENTACJA.md)**  
Specyfikacja: **[wymagania.txt](./wymagania.txt)**  
Plan kursu C++ (osobny tor): **[plan-realizacji.txt](./plan-realizacji.txt)**

## Szybki start

```bash
npm install
cp .env.example .env.local
# wklej DATABASE_URL z Neon + AUTH_SECRET
npm run dev
```

Otwórz http://localhost:3000

**Admin bootstrap:** `admin@ksiegowosc.local` / `Admin123!`  
(albo `ADMIN_EMAIL` / `ADMIN_PASSWORD` w env)

## Co działa teraz

- Landing, cennik, kalkulator, kontakt (leady), blog
- Rejestracja spółki → automatyczny **prezes**
- Role: admin / prezes / księgowy / magazynier / freelancer
- Zaproszenia do zespołu, parowanie po Public ID
- Faktury, koszty, VAT/JPK/KSeF (po zalogowaniu, per spółka)
- Magazyn MVP: produkty, PZ/WZ, **FIFO**
- UI: białe tło, niebieskie przyciski, czarny tekst

## AI policy

Wolno używać AI przy kodzie i dokumentacji. Autor odpowiada za poprawność.
Naliczenia podatkowe traktuj jako DEMO — przed produkcją weryfikacja prawna.

Inspiracja: https://github.com/lexbor/lexbor#ai-policy
