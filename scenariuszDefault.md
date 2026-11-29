# Scenariusz default — Twoja spółka (test ręczny)

Dla debila: **co założyć, gdzie kliknąć, co ma wyjść**.  
Firma: usługi WWW / sklepy (VAT **23%**, CIT **9%**) + kolega student na **UZ** (korepetycje bez VAT sprzedaży przez spółkę).

Adres produkcji: https://ksiegowosc-cpp.vercel.app/

---

## 0. Co sprawdzamy (scenariusze akceptacyjne)

| ID | Scenariusz | Oczekiwany wynik |
|---|---|---|
| S1 | Rejestracja spółki + prezes | Konto działa, widać Public ID `SP-…` |
| S2 | Dane firmy: CIT 9%, płatnik VAT | Zapisane w `/panel/firma` |
| S3 | 3 faktury sprzedaży stron/sklepów VAT 23% | Lista FV, sumy netto+VAT |
| S4 | 2–3 koszty (hosting, domena, podwykonawca) | Koszty w `/koszty`, VAT naliczony |
| S5 | Wygeneruj JPK / podejrzyj KSeF | Plik/XML lub status testowy |
| S6 | Wyślij FV na **KSeF test** (gdy jest token) | Status wysyłki / ID KSeF albo jasny błąd braku credentials |
| S7 | Dodaj kolegę jako UZ + student | Macierz: ZUS 0, zdrowotne 0, PIT ulga |
| S8 | Lista płac + dekret | Netto na liście, dekret w `/ksiegi` |
| S9 | Korepetycje bez VAT | Nie mylić z FV 23% — patrz §5 |
| S10 | Kalendarz obowiązków miesiąca | Terminy VAT/ZUS/PIT |

---

## 1. Jakie konta założyć

### A) Ty = **Prezes spółki** (główne konto)

1. Wejdź: `/rejestracja`
2. Typ: **Spółka z o.o.**
3. Przykład:
   - Imię: `Jan Prezes`
   - E-mail: `prezes@test-web.pl`
   - Hasło: `Test1234!`
   - Nazwa spółki: `WebShop Sp. z o.o.`
   - NIP: Twój testowy / dowolny 10 cyfr (np. `5252445767` tylko do testów UI)
4. Po rejestracji → `/panel` — jesteś **prezesem**.

### B) Admin platformy (opcjonalnie)

- E-mail/hasło z env Vercel: zwykle `admin@ksiegowosc.local` / `Admin123!`  
  (albo wartości `ADMIN_EMAIL` / `ADMIN_PASSWORD`)
- Potrzebny tylko do parowania księgowego po Public ID.

### C) Księgowy (opcjonalnie, drugi login)

1. Zalogowany jako prezes → `/panel/zespol`
2. E-mail: `ksiegowy@test-web.pl`, rola **Księgowy**, hasło tymczasowe
3. Wyloguj → zaloguj księgowym

### D) Kolega student — **NIE osobne konto freelancera**

Kolega to **pracownik na UZ** w kartotece kadr spółki (nie rejestracja „freelancer”).  
Freelancer w systemie = rozliczenie z biurem (proforma 2%) — to inna ścieżka.

---

## 2. Ustawienia spółki (CIT 9% + VAT)

1. `/panel/firma`
2. Forma: **Spółka z o.o.**
3. CIT: **Mała spółka, 9%**
4. Zaznacz płatnika VAT (albo „VAT ręcznie”), jeśli jeszcze nie
5. Uzupełnij: ulica, kod, miasto, NIP, rachunek, mikrorachunek (może być fikcyjny na test)
6. **Zapisz**

Sprawdzenie: odśwież stronę — CIT nadal „9%”, VAT włączony.

---

## 3. Faktury zysku — strony i sklepy (VAT 23%)

Idź: `/faktury/nowa`

Wystaw **minimum 3**:

| # | Nabywca (przykład) | Opis pozycji | Netto | Stawka |
|---|---|---|---|---|
| 1 | Sklep ABC sp. z o.o. | Projekt sklepu internetowego | 8000 | **23%** |
| 2 | Firma XYZ | Strona firmowa + hosting wdrożenie | 4500 | **23%** |
| 3 | Jan Kowalski / B2B | Opieka sklepu — abonament miesiąc | 1200 | **23%** |

Po każdej: zapisz → lista `/faktury` → otwórz podgląd (brutto = netto × 1,23).

**KSeF test / bramka:**

1. `/klucze` — sprawdź czy widać konfigurację KSeF  
2. Na Vercel muszą być: `KSEF_TOKEN`, `KSEF_API` (np. `https://api-test.ksef.mf.gov.pl/...`)  
3. Na fakturze / module KSeF kliknij **Wyślij** (nie generuje się samo w tle — decyzja D2)  
4. Sukces = ID/status; brak tokena = komunikat błędu (to też OK na razie)

**JPK:** `/vat` → wygeneruj za bieżący miesiąc (nawet bez wysyłki).

---

## 4. Koszty (żeby był „ruch” i VAT do odliczenia)

Idź: `/koszty` — dodaj **2–3**:

| Opis | Rodzaj | Netto | VAT na FV |
|---|---|---|---|
| Hosting VPS | kraj | 200 | 46 |
| Domena .pl | kraj | 80 | 18.40 |
| Canva / narzędzie (jeśli FV PL) | kraj | 50 | 11.50 |

Sprawdzenie: koszty na liście; w `/raport` widać przychód vs koszty.

---

## 5. Korepetycje kolegi — **bez VAT przez spółkę**

To **nie** jest faktura VAT 23% jak za stronę.

Są dwie sensowne ścieżki testowe (wybierz A):

### Ścieżka A (zalecana do Twojego opisu) — wypłata UZ

1. `/kadry` → dodaj osobę:
   - Imię/nazwisko: kolega
   - Data urodzenia: np. `2003-04-01` (wiek &lt; 26)
   - ☑ **Student**
   - Umowa: **UZ**
   - Brutto: np. `2500` (za korepetycje w miesiącu)
   - PPK: wyłącz na test
2. **Dodaj** → w podglądzie powinno być w stylu: *UZ student &lt;26 — ZUS-0, NFZ-0*, PIT 0 (ulga)
3. Okres `YYYY-MM` → **Wylicz i zaksięguj**
4. `/ksiegi` → w dzienniku widać dekret płacowy

Powtórz **2 miesiące** albo 2 listy z różnym brutto (np. 1800 i 3200).

### Ścieżka B — FV zwolniona (jeśli kiedyś spółka „sprzedaje” korepetycje klientowi końcowemu bez VAT)

`/faktury/nowa` → stawka **`zw`** (zwolnienie), opis „Korepetycje matematyka — zwolnione”.  
**Nie mieszaj** z usługami WWW 23% na jednej fakturze bez świadomości.

---

## 6. Bank / kasa (opcjonalnie, 5 minut)

1. `/bank` → zostaw przykładowy MT940 → **Importuj** → powiąż wpływ z FV (ID z listy faktur)
2. `/kasa` → KP 500 zł „zaliczka gotówka” → saldo kasowe rośnie, dekret na 100

---

## 7. Kalendarz i pulpit księgowego

1. `/kalendarz` → rok/miesiąc bieżący → **Generuj**
2. Powinny być: JPK_V7, zaliczka PIT, ZUS, ewentualnie CIT 9%
3. Jeśli masz rolę księgowego: `/ksiegowy` — To-Do + ewentualna kolejka OCR

---

## 8. Checklist „działa / nie działa”

Odznacz na kartce:

- [ ] Logowanie prezesa &lt; 3 s (nie wisi wiecznie na „Logowanie…”)
- [ ] Firma: CIT 9% + VAT
- [ ] ≥3 FV 23% za WWW/sklepy
- [ ] ≥2 koszty
- [ ] JPK wygenerowany
- [ ] KSeF test: wysyłka **albo** jasny komunikat o braku `KSEF_TOKEN`
- [ ] Kolega UZ student: lista płac + dekret
- [ ] Raport `/raport` pokazuje przychód / koszty / VAT

---

## 9. Hasła testowe — zapisz u siebie

| Rola | E-mail | Hasło |
|---|---|---|
| Prezes | `prezes@test-web.pl` | `Test1234!` |
| Księgowy | `ksiegowy@test-web.pl` | (ustawisz w zespole) |
| Admin | z Vercel env | z Vercel env |

Nie commitaj prawdziwych haseł produkcyjnych do gita.

---

## 10. Gdy coś nie działa na Vercel

1. Hard refresh: Ctrl+Shift+R  
2. Vercel → Project → Deployments → najnowszy commit z `main` musi być **Ready**  
3. Env: `DATABASE_URL`, `AUTH_SECRET`, opcjonalnie `KSEF_*`  
4. Cold start Neon: pierwsze zapytanie po deployu bywa wolniejsze; kolejne już z `app_meta.schema_version` = szybkie  
5. Pełna mapa modułów: `DOKUMENTACJA.md`
