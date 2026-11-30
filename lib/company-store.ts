/**
 * Uniwersalny magazyn danych per spółka (plik + opcjonalnie Neon jsonb).
 * Dzięki temu wszystkie nowe moduły działają end-to-end nawet gdy Neon SSL pada lokalnie.
 */
import { promises as fs } from "fs";
import path from "path";
import { sqlKlient } from "./db";

export type Dekret = {
  id: string;
  data: string;
  opis: string;
  dokumentId?: string;
  dokumentTyp?: string;
  wn: { konto: string; kwota: number }[];
  ma: { konto: string; kwota: number }[];
  utworzono: string;
};

export type Kontrahent = {
  id: string;
  nazwa: string;
  nip: string;
  kraj: string;
  email: string;
  telefon: string;
  rachunek: string;
  uwagi: string;
};

export type SrodekTrwaly = {
  id: string;
  nazwa: string;
  kst: string;
  wartoscPoczatkowa: number;
  dataPrzyjecia: string;
  metoda: "liniowa" | "degresywna" | "jednorazowa" | "deminimis" | "indywidualna";
  stawkaRoczna: number;
  napęd?: "spalinowy" | "hybryda" | "elektryczny" | "wodorowy" | "";
  emisjaCo2?: number;
  uzytekMieszany: boolean;
  vat26: boolean;
  umorzenieDotychczas: number;
};

export type BankTx = {
  id: string;
  data: string;
  opis: string;
  kwota: number;
  saldo?: number;
  kontrahent?: string;
  fakturaId?: string;
  raw?: string;
};

export type KasaDok = {
  id: string;
  typ: "KP" | "KW";
  data: string;
  kwota: number;
  opis: string;
  kontrahent?: string;
};

export type Pracownik = {
  id: string;
  imie: string;
  nazwisko: string;
  pesel?: string;
  dataUrodzenia: string;
  student: boolean;
  umowa: "UoP" | "UZ" | "UoD";
  brutto: number;
  pit2: 0 | 100 | 150 | 300;
  ppk: boolean;
  choroboweDobrowolne: boolean;
  ulgaMlodych: boolean;
};

export type ListaPlac = {
  id: string;
  okres: string; // YYYY-MM
  pracownikId: string;
  wyliczenie: Record<string, number | string | boolean>;
  utworzono: string;
};

export type PozycjaFinansowania = {
  id: string;
  typ: "pozyczka" | "kredyt" | "leasing" | "doplata" | "kapital" | "dotacja" | "darowizna";
  nazwa: string;
  kwota: number;
  oprocentowanie?: number;
  data: string;
  uwagi: string;
};

export type Inwestycja = {
  id: string;
  typ: string;
  nazwa: string;
  ilosc: number;
  cenaZakupu: number;
  dataZakupu: string;
  waluta: string;
  uwagi: string;
};

export type Dywidenda = {
  id: string;
  rok: number;
  wspolnik: string;
  kwotaBrutto: number;
  podatek: number;
  kwotaNetto: number;
  data: string;
};

export type OcrDokument = {
  id: string;
  nazwaPliku: string;
  typ: "faktura" | "wyciag" | "inny";
  status: "do_weryfikacji" | "zatwierdzony" | "odrzucony";
  odczyt: Record<string, string | number>;
  score: number;
  utworzono: string;
};

export type FreelancerJob = {
  id: string;
  status: "proforma" | "oplacona" | "fv_vat" | "wyplacona";
  klientTyp: "firma" | "osoba";
  kraj: "PL" | "UE" | "poza";
  kwotaBrutto: number;
  prowizja: number;
  zaliczkaPit: number;
  doWyplaty: number;
  opis: string;
  utworzono: string;
  ksiegowyId?: string;
};

export type Obowiazek = {
  id: string;
  tytul: string;
  gdzie: string;
  doKiedy: string;
  jak: string;
  modul: string;
  status: "otwarte" | "zrobione" | "po_terminie";
};

export type AmlZapis = {
  id: string;
  nip: string;
  nazwa: string;
  utworzono: string;
  ryzyko: "niskie" | "srednie" | "wysokie";
  kroki: { krok: number; nazwa: string; status: string; szczegoly: string }[];
};

export type AuditEntry = {
  id: string;
  kiedy: string;
  kto: string;
  akcja: string;
  szczegoly: string;
};

export type CompanyModules = {
  dekrety: Dekret[];
  kontrahenci: Kontrahent[];
  srodkiTrwale: SrodekTrwaly[];
  bank: { rachunek: string; transakcje: BankTx[] };
  kasa: KasaDok[];
  pracownicy: Pracownik[];
  listyPlac: ListaPlac[];
  finansowanie: PozycjaFinansowania[];
  inwestycje: Inwestycja[];
  dywidendy: Dywidenda[];
  ocr: OcrDokument[];
  freelancerJobs: FreelancerJob[];
  obowiazki: Obowiazek[];
  aml: AmlZapis[];
  audit: AuditEntry[];
  zamknieteOkresy: string[]; // YYYY-MM
  ustawieniaPodatkowe: {
    citEstonski: boolean;
    oss: boolean;
    whtDomyslne: number;
  };
  planKont: { numer: string; nazwa: string }[];
};

const DOMYSLNY_PLAN: CompanyModules["planKont"] = [
  { numer: "010", nazwa: "Środki trwałe" },
  { numer: "020", nazwa: "WNiP" },
  { numer: "130", nazwa: "Rachunek bankowy" },
  { numer: "100", nazwa: "Kasa" },
  { numer: "200", nazwa: "Rozrachunki z odbiorcami" },
  { numer: "210", nazwa: "Rozrachunki z dostawcami" },
  { numer: "220", nazwa: "Rozrachunki publicznoprawne" },
  { numer: "230", nazwa: "Rozrachunki z pracownikami" },
  { numer: "310", nazwa: "Materiały" },
  { numer: "330", nazwa: "Towary" },
  { numer: "400", nazwa: "Koszty według rodzaju" },
  { numer: "402", nazwa: "Amortyzacja" },
  { numer: "404", nazwa: "Wynagrodzenia" },
  { numer: "405", nazwa: "Ubezpieczenia społeczne" },
  { numer: "700", nazwa: "Sprzedaż produktów/usług" },
  { numer: "730", nazwa: "Koszt własny sprzedaży" },
  { numer: "750", nazwa: "Przychody finansowe" },
  { numer: "751", nazwa: "Koszty finansowe" },
  { numer: "860", nazwa: "Wynik finansowy" },
];

function puste(): CompanyModules {
  return {
    dekrety: [],
    kontrahenci: [],
    srodkiTrwale: [],
    bank: { rachunek: "", transakcje: [] },
    kasa: [],
    pracownicy: [],
    listyPlac: [],
    finansowanie: [],
    inwestycje: [],
    dywidendy: [],
    ocr: [],
    freelancerJobs: [],
    obowiazki: [],
    aml: [],
    audit: [],
    zamknieteOkresy: [],
    ustawieniaPodatkowe: { citEstonski: false, oss: false, whtDomyslne: 20 },
    planKont: DOMYSLNY_PLAN,
  };
}

function plik(companyId: string) {
  return path.join(process.cwd(), ".data", "modules", `${companyId}.json`);
}

function zParsowanych(dane: unknown): CompanyModules {
  const raw = typeof dane === "string" ? JSON.parse(dane) : dane;
  return { ...puste(), ...(raw as CompanyModules) };
}

export async function wczytajModuly(companyId: string): Promise<CompanyModules> {
  // Neon najpierw (Vercel nie ma trwałego dysku) — bez tego księgi zawsze = 0
  try {
    const sql = sqlKlient();
    if (sql) {
      const rows = await sql`
        select dane from company_modules where company_id = ${companyId} limit 1
      `;
      if (rows[0]?.dane != null) {
        const out = zParsowanych(rows[0].dane);
        try {
          await fs.mkdir(path.dirname(plik(companyId)), { recursive: true });
          await fs.writeFile(plik(companyId), JSON.stringify(out, null, 2), "utf8");
        } catch {
          /* cache lokalny opcjonalny */
        }
        return out;
      }
    }
  } catch {
    /* fallback do pliku */
  }
  try {
    const raw = await fs.readFile(plik(companyId), "utf8");
    return zParsowanych(raw);
  } catch {
    return puste();
  }
}

export async function zapiszModuly(companyId: string, data: CompanyModules): Promise<void> {
  const json = JSON.stringify(data, null, 2);
  // lokalny cache (dev)
  try {
    await fs.mkdir(path.dirname(plik(companyId)), { recursive: true });
    await fs.writeFile(plik(companyId), json, "utf8");
  } catch {
    /* Vercel RO filesystem — OK, Neon jest źródłem prawdy */
  }
  // Neon = źródło prawdy w produkcji
  try {
    const sql = sqlKlient();
    if (!sql) return;
    await sql`
      create table if not exists company_modules (
        company_id text primary key,
        dane jsonb not null,
        updated_at timestamptz not null default now()
      )
    `;
    const payload = JSON.stringify(data);
    await sql`
      insert into company_modules (company_id, dane)
      values (${companyId}, ${payload}::jsonb)
      on conflict (company_id) do update set dane = excluded.dane, updated_at = now()
    `;
  } catch {
    /* ignore — plik lokalny i tak jest */
  }
}

export async function patchModuly(
  companyId: string,
  patch: (d: CompanyModules) => CompanyModules | void,
): Promise<CompanyModules> {
  const d = await wczytajModuly(companyId);
  const out = patch(d) || d;
  await zapiszModuly(companyId, out);
  return out;
}

/** Wstaw / podmień dekret powiązany z dokumentem źródłowym (FV, koszt…). */
export async function upsertDekretDokumentu(companyId: string, dekret: Dekret | null, dokumentId: string) {
  if (!companyId) return;
  await patchModuly(companyId, (m) => {
    m.dekrety = m.dekrety.filter((d) => d.dokumentId !== dokumentId);
    if (dekret) m.dekrety.unshift(dekret);
  });
}

export async function usunDekretyDokumentu(companyId: string, dokumentId: string) {
  if (!companyId || !dokumentId) return;
  await patchModuly(companyId, (m) => {
    m.dekrety = m.dekrety.filter((d) => d.dokumentId !== dokumentId);
  });
}
