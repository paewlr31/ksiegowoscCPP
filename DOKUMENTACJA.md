# Dokumentacja użytkownika — Biuro & Księgi

Instrukcja „jak dla debila”: co kliknąć, w jakiej kolejności, kto co może.

---

## 0. Co to w ogóle jest?

1. **Strona / biuro rachunkowe** — sprzedajemy księgowość spółek z o.o. (cennik, kalkulator, telefon).
2. **Darmowy system** — faktury, koszty, VAT/JPK (generowanie), magazyn FIFO, role.
3. Korzystanie z darmowego systemu = **na własną odpowiedzialność**.
4. Wysyłka do urzędów (KSeF/JPK) = tylko gdy masz credentials i klikniesz **Wyślij**.

Stack: Next.js + Neon + (opcjonalnie) Resend + Vercel.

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

Opcjonalnie:

```
RESEND_API_KEY=re_...
EMAIL_FROM=Biuro <onboarding@twoja-domena.pl>
LEADS_TO=twoj@mail.pl
KSEF_TOKEN=...
KSEF_API=https://api-test.ksef.mf.gov.pl/api/v2
```

Start:

```bash
npm run dev
```

Otwórz: http://localhost:3000

Przy pierwszym zapytaniu API tworzą się tabele (users, companies, memberships, magazyn, leads…) i konto admina.

---

## 2. Role — kto jest kim (BARDZO WAŻNE)

| Konto | Jak powstaje | Co może |
|---|---|---|
| **Admin platformy** | seed z env / bootstrap | Wszystko w całym systemie, parowanie spółek |
| **Spółka** | encja w bazie (nie login) | Ma `public_id` np. `SP-A1B2C3D4` |
| **Prezes** | automatycznie przy rejestracji spółki | Wszystko **w swojej** spółce; dodaje księgowego i magazyniera |
| **Księgowy** | zaproszenie przez prezesa/admina | Faktury, koszty, VAT/JPK, CIT; bez usuwania spółki |
| **Magazynier** | zaproszenie przez prezesa | Magazyn + faktury; bez CIT/JPK |
| **Freelancer** | rejestracja typu freelancer | Własne faktury / rozliczenia |

**Nie myl:** login prezesa ≠ „konto spółki”. Spółka to firma w systemie; prezes to człowiek z hasłem.

---

## 3. Scenariusz A — klient chce darmowy system

1. Wejdź na `/` — przeczytaj, że jesteście biurem + system free.
2. Kliknij **Załóż konto** → `/rejestracja`.
3. Wybierz **Spółka z o.o.**, wpisz imię, e-mail, hasło, nazwę spółki, ewentualnie NIP.
4. Po rejestracji jesteś **prezesem** → lądujesz na `/panel`.
5. Uzupełnij dane: `/panel/firma`.
6. Wystaw fakturę: `/faktury/nowa`.
7. Dodaj koszt: `/koszty`.
8. Magazyn: `/magazyn` → produkt → PZ → WZ (FIFO policzy KWS).
9. VAT/JPK: `/vat` (generowanie; wysyłka tylko ze skonfigurowanym KSeF/JPK).

---

## 4. Scenariusz B — prezes dodaje zespół

1. Zalogowany jako prezes → `/panel/zespol`.
2. Wpisz e-mail księgowego, rolę `Księgowy`, hasło tymczasowe.
3. Księgowy loguje się na `/logowanie` tym e-mailem.
4. Analogicznie dodaj **magazyniera**.
5. Magazynier w menu widzi głównie Magazyn/Faktury — nie CIT.

---

## 5. Scenariusz C — lead na płatną księgowość

1. `/cennik` — pakiety Uśpiona/Starter/Growth/Scale.
2. `/kalkulator` — suwak dokumentów + liczba pracowników → cena.
3. `/kontakt` — **telefon wymagany** → zapis w tabeli `leads` (+ mail Resend jeśli skonfigurowany).

---

## 6. Scenariusz D — admin platformy

1. Zaloguj: `admin@ksiegowosc.local` / `Admin123!` (lub wartości z env).
2. `/panel/admin` — sparuj księgowego ze spółką po **Public ID** (`SP-…`).
3. Public ID widać w nagłówku aplikacji przy wybranej spółce.

---

## 7. Magazyn FIFO — jak to działa

1. Dodaj produkt (SKU + nazwa).
2. **PZ** — przyjęcie z ceną jednostkową (powstaje warstwa FIFO).
3. Kolejne PZ = kolejne warstwy.
4. **WZ** — zdejmuje najstarsze warstwy; dostajesz **KWS**.
5. Ujemny stan = błąd (zablokowane).

---

## 8. Co jeszcze jest ze starego systemu

Działają (po zalogowaniu + kontekście spółki):

- Faktury (wystawianie, edycja, korekty)
- Koszty
- VAT / JPK / KSeF (konfiguracja w `/klucze`)
- CIT (ekran)
- Obowiązki

Wymagają dopięcia pod `company_id` w razie błędów 401 — zaloguj się i wybierz spółkę.

---

## 9. Vercel — co wkleić w Environment Variables

| Zmienna | Skąd |
|---|---|
| `DATABASE_URL` | Neon → pooled connection string |
| `AUTH_SECRET` | `openssl rand -base64 32` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Twój bootstrap admin |
| `RESEND_API_KEY` / `EMAIL_FROM` | resend.com |
| `KSEF_TOKEN` / `KSEF_API` | MF KSeF test/prod |
| `LEADS_TO` | mail na leady |

Certyfikaty ZUS/JPK per spółka — **nie** jeden globalny klucz (patrz `wymagania.txt` sekcja D1).

---

## 10. Troubleshooting

| Objaw | Co zrobić |
|---|---|
| „Zaloguj się” na API | Wejdź `/logowanie` |
| „Wybierz spółkę” | Zarejestruj spółkę albo przełącz w menu |
| Magazyn: „Wymaga Neon” | Ustaw `DATABASE_URL` |
| Admin nie działa | Sprawdź seed — pierwsze odpalenie API po env |
| Stare faktury zniknęły | Migracja przypisała je do spółki `SP-LEGACY1` — zaloguj admina i przełącz |

---

## 11. AI policy

Przy powstawaniu kodu wolno używać AI (Cursor). Autor odpowiada za poprawność. Naliczenia podatkowe w DEMO traktuj jako pomocnicze — przed produkcją weryfikacja prawna (D5).
