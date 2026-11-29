# Dokumentacja użytkownika — Biuro & Księgi

Instrukcja „jak dla debila”: co kliknąć, w jakiej kolejności, kto co może.

---

## 0. Co to w ogóle jest?

1. **Strona / biuro rachunkowe** — sprzedajemy księgowość spółek z o.o. (cennik, kalkulator, telefon).
2. **Darmowy system** — pełny zestaw modułów księgowych + magazyn (patrz mapa poniżej).
3. Korzystanie z darmowego systemu = **na własną odpowiedzialność**.
4. Wysyłka do urzędów (KSeF/JPK) = tylko gdy masz credentials i klikniesz **Wyślij** (decyzja D2).
5. Integracje live (Enable Banking, GUS, ZUS API…) = **następny etap** — silniki i UI są już w systemie.

Stack: Next.js + Neon (opcjonalnie lokalny plik `.data`) + Resend + Vercel + PWA.

---

## 1. Uruchomienie lokalne

```bash
cd ksiegowosc
npm install
```

W pliku `.env.local` ustaw:

```
DATABASE_URL=postgresql://...@...-pooler.../neondb?sslmode=require
AUTH_SECRET=dlugi-losowy-sekret-min-32-znaki
ADMIN_EMAIL=admin@ksiegowosc.local
ADMIN_PASSWORD=Admin123!
```

Jeśli Neon SSL pada lokalnie — system **i tak działa** na plikach w `.data/` (auth, moduły, magazyn).

Start:

```bash
npm run dev
```

Otwórz: http://localhost:3000

---

## 2. Role — kto jest kim (BARDZO WAŻNE)

| Konto | Jak powstaje | Co może |
|---|---|---|
| **Admin platformy** | seed z env | Wszystko w całym systemie |
| **Spółka** | encja (nie login) | Ma `public_id` np. `SP-A1B2C3D4` |
| **Prezes** | automatycznie przy rejestracji spółki | Wszystko **w swojej** spółce |
| **Księgowy** | zaproszenie | Księgi, VAT/JPK, CIT, płace, panel księgowego |
| **Magazynier** | zaproszenie | Magazyn + faktury |
| **Freelancer** | rejestracja / flow | Proforma → wypłata |

**Nie myl:** login prezesa ≠ „konto spółki”.

---

## 3. Mapa modułów (co gdzie klikać)

| Moduł | Adres | Po co |
|---|---|---|
| Pulpit | `/panel` | Siatka wszystkich funkcji |
| Dane spółki | `/panel/firma` | NIP, rachunki, flaga CIT |
| Faktury | `/faktury` | Sprzedaż, korekty, KSeF |
| Koszty | `/koszty` | Zakupy |
| Księgi | `/ksiegi` | Dekret Wn/Ma, obrotówka, zamknięcie miesiąca |
| Rozrachunki | `/rozrachunki` | Wiekowanie 200/210 |
| Kontrahenci/AML | `/kontrahenci` | Kartoteka + 5 kroków KYC |
| OCR | `/ocr` | Upload tekstu/PDF → kolejka |
| Bank | `/bank` | Import MT940 / CSV |
| Kasa | `/kasa` | KP/KW + dekret 100 |
| Środki trwałe | `/srodki-trwale` | Amortyzacja, limity aut, 75/25, PK |
| Magazyn | `/magazyn` | PZ/WZ/RW/MM, FIFO |
| Kadry/płace | `/kadry` | Macierz UoP/UZ/UoD, listy, dekret |
| VAT/JPK | `/vat` | Generowanie (wysyłka z credentials) |
| CIT | `/cit` | Klasyczny |
| E-CIT/WHT/OSS | `/podatki` | Ukryte zyski, WHT, OSS |
| Dywidendy | `/dywidendy` | Wypłaty + podatek |
| Finansowanie | `/finansowanie` | Pożyczki (+PCC), leasing… |
| Inwestycje | `/inwestycje` | Portfel |
| Sprawozdania | `/sprawozdania` | Bilans / RZiS z KG |
| Raport | `/raport` | Snapshot inwestorski |
| Kalendarz | `/kalendarz` | Terminy gdzie/jak/do kiedy |
| Freelancer | `/freelancer` | 2% min 10 zł + PIT |
| Panel księgowego | `/ksiegowy` | To-Do, OCR, prowizje 3,50 |
| Zespół | `/panel/zespol` | Zaproszenia ról |
| Pomoc | `/pomoc` | Ta instrukcja w skrócie |

API wspólne modułów: `GET/POST /api/modules` (akcje: `dekret`, `bank_import`, `lista_plac`, …).

---

## 4. Happy path prezesa (darmowy system)

1. `/rejestracja` → Spółka z o.o. → jesteś prezesem.
2. `/panel/firma` — uzupełnij NIP i rachunki.
3. `/faktury/nowa` — wystaw FV.
4. `/koszty` — dodaj zakup.
5. `/bank` — wklej MT940 (jest przykładowy) → Importuj.
6. `/ocr` — wklej tekst faktury → zatwierdź w kolejce.
7. `/ksiegi` — zobacz obrotówkę / dodaj dekret.
8. `/magazyn` — produkt → PZ → WZ.
9. `/kalendarz` → Generuj obowiązki miesiąca.
10. `/vat` — wygeneruj JPK (wyślij dopiero z kluczami).

---

## 5. Happy path księgowego

1. Prezes zaprasza Cię w `/panel/zespol` (lub admin paruje po Public ID).
2. Logujesz się → `/ksiegowy` — widzisz kolejkę OCR i To-Do.
3. Domknij: OCR → księgi → VAT → kadry → raport.

---

## 6. Kadry — jak policzyć pensję

1. `/kadry` → imię, umowa (UoP/UZ/UoD), brutto, data urodzenia, student?, PPK?, PIT-2.
2. **Dodaj** — dostajesz podgląd składek (macierz M15).
3. Wybierz okres + pracownika → **Wylicz i zaksięguj** (powstaje lista + dekret 404/405/230/220).

---

## 7. Magazyn FIFO

1. Dodaj produkt (SKU + nazwa).
2. **PZ** — przyjęcie z ceną (warstwa FIFO).
3. **WZ** — sprzedaż (KWS z najstarszych warstw).
4. **RW** — rozchód wewnętrzny (też FIFO).
5. **MM** — przesunięcie (dokument bez zmiany wartości w MVP).
6. Ujemny stan = błąd.

Działa na Neon **albo** lokalnie w `.data/warehouse/`.

---

## 8. CIT estoński / WHT / OSS

1. `/podatki` → włącz flagę CIT estoński / OSS.
2. Ukryty zysk auta: wpisz koszty netto + VAT nieodliczony → Policz.
3. WHT: netto usługi zagranicznej → kalkulacja + termin.
4. OSS: netto B2C + kraj UE.

---

## 9. Freelancer

1. `/freelancer` → kwota, kraj (PL/UE/poza), typ klienta.
2. System liczy prowizję **max(10 zł, 2%)** + zaliczkę PIT → do wypłaty.
3. Statusy: proforma → opłacona → fv_vat → wypłacona.
4. Księgowy zbiera 3,50 zł netto/szt. (widać w `/ksiegowy`).

---

## 10. PWA

- Manifest: `/manifest.webmanifest`
- Service worker: `/sw.js` (cache odczytów; pełne księgowanie offline = NIE)
- Po wejściu na stronę SW rejestruje się sam; w Chrome: Zainstaluj aplikację.

---

## 11. Vercel — Environment Variables

| Zmienna | Skąd |
|---|---|
| `DATABASE_URL` | Neon pooled |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | bootstrap |
| `RESEND_API_KEY` / `EMAIL_FROM` | resend.com |
| `KSEF_TOKEN` / `KSEF_API` | MF |
| `LEADS_TO` | mail na leady |
| `VAPID_*` | później — Web Push |

Certyfikaty ZUS/JPK **per spółka** w DB — nie jeden globalny klucz (D1).

---

## 12. Troubleshooting

| Objaw | Co zrobić |
|---|---|
| „Zaloguj się” | `/logowanie` |
| „Wybierz spółkę” | Zarejestruj spółkę / przełącz w menu |
| Neon SSL error lokalnie | Ignoruj — działa `.data/`; ewentualnie `NODE_TLS_REJECT_UNAUTHORIZED=0` tylko lokalnie |
| Magazyn pusty | Dodaj produkt; działa bez Neon (plik) |
| Dekret „niezbilansowany” | Wn musi = Ma |
| Okres zamknięty | W księgach: zamknięcie blokuje nowe dekrety w tym YYYY-MM |

---

## 13. Co jest „na później” (świadomie)

- Live Enable Banking / GUS BIR1 / listy sankcyjne API
- Prawdziwy Tesseract worker (teraz: tekst z PDF / wklejka)
- Wysyłka ZUS/PPK/PFRON z credentials per spółka
- Testy integracyjne CI (M27) — **następny etap po Twojej decyzji**
- Llama tylko do komunikatów UX (M24), nie do liczenia

---

## 14. AI policy

Wolno używać AI przy kodzie. Autor odpowiada za poprawność. Naliczenia = baseline DEMO — przed produkcją weryfikacja prawna (D5).
