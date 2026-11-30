import { promises as fs } from "fs";
import path from "path";
import { jakoObiekt, sqlKlient, bazaWlaczona } from "./db";
import { firmaNaDzien } from "./podatki";
import { domyslnaFirma, uzupelnijFirme, type Baza, type Faktura, type Firma, type Koszt, type WysylkaJpk } from "./typy";
import { ensureSchema } from "./schema";
import { pobierzSpolke, zapiszDaneSpolkiPlik } from "./auth";
import { dekretZFaktury, dekretZKosztu } from "./engines/auto-dekret";
import { upsertDekretDokumentu, usunDekretyDokumentu } from "./company-store";

export { bazaWlaczona };

const PLIK = path.join(process.cwd(), ".data", "baza.json");

async function wczytajPlik(): Promise<Baza> {
  try {
    const surowe = await fs.readFile(PLIK, "utf8");
    const dane = JSON.parse(surowe) as Baza;
    const faktury = dane.faktury ?? [];
    return {
      firma: firmaNaDzien(uzupelnijFirme(dane.firma), faktury),
      faktury,
      koszty: dane.koszty ?? [],
      wysylki: dane.wysylki ?? [],
    };
  } catch {
    return { firma: domyslnaFirma(), faktury: [], koszty: [], wysylki: [] };
  }
}

async function zapiszPlik(baza: Baza): Promise<void> {
  await fs.mkdir(path.dirname(PLIK), { recursive: true });
  await fs.writeFile(PLIK, JSON.stringify(baza, null, 2), "utf8");
}

export async function wczytajBaze(companyId?: string | null): Promise<Baza> {
  await ensureSchema();
  const sql = sqlKlient();

  // Tryb plikowy albo Neon padł — dane firmy z auth.json + dokumenty z .data/baza.json (scoped soft)
  if (!sql) {
    if (companyId) {
      const company = await pobierzSpolke(companyId);
      const plik = await wczytajPlik();
      const firma = company
        ? firmaNaDzien(uzupelnijFirme(jakoObiekt<Partial<Firma>>(company.dane)), plik.faktury)
        : plik.firma;
      return { ...plik, firma };
    }
    return wczytajPlik();
  }

  try {
    if (!companyId) {
      const c = await sql`select id, dane from companies order by created_at asc limit 1`;
      if (!c[0]) return { firma: domyslnaFirma(), faktury: [], koszty: [], wysylki: [] };
      companyId = String(c[0].id);
    }

    const company = await pobierzSpolke(companyId);
    const surowa = company ? uzupelnijFirme(jakoObiekt<Partial<Firma>>(company.dane)) : domyslnaFirma();

    const fakturyWiersze = await sql`
      select dane from faktury where company_id = ${companyId} order by utworzono desc
    `;
    const faktury = fakturyWiersze.map((w) => jakoObiekt<Faktura>(w.dane));

    const kosztyWiersze = await sql`select dane from koszty where company_id = ${companyId} order by utworzono desc`;
    const koszty = kosztyWiersze.map((w) => jakoObiekt<Koszt>(w.dane));
    const wysylki = await wczytajWysylkiSql(companyId);
    return { firma: firmaNaDzien(surowa, faktury), faktury, koszty, wysylki };
  } catch {
    if (companyId) {
      const company = await pobierzSpolke(companyId);
      const plik = await wczytajPlik();
      const firma = company
        ? firmaNaDzien(uzupelnijFirme(jakoObiekt<Partial<Firma>>(company.dane)), plik.faktury)
        : plik.firma;
      return { ...plik, firma };
    }
    return wczytajPlik();
  }
}

async function wczytajWysylkiSql(companyId: string): Promise<WysylkaJpk[]> {
  const sql = sqlKlient();
  if (!sql) return [];
  try {
    const wiersze = await sql`select dane from wysylki where company_id = ${companyId} order by utworzono desc`;
    return wiersze.map((w) => jakoObiekt<WysylkaJpk>(w.dane));
  } catch {
    return [];
  }
}

export async function zapiszFirme(firma: Firma, companyId?: string | null): Promise<void> {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) {
    const baza = await wczytajPlik();
    baza.firma = firma;
    await zapiszPlik(baza);
    return;
  }
  if (!companyId) throw new Error("Brak companyId przy zapisie firmy");
  const json = JSON.stringify(firma);
  try {
    await sql`
      update companies
      set name = ${firma.nazwa},
          nip = ${firma.nip || ""},
          dane = ${json}::jsonb
      where id = ${companyId}
    `;
  } catch {
    await zapiszDaneSpolkiPlik(companyId, firma, firma.nazwa, firma.nip || "");
  }
}

export async function zapiszKoszt(koszt: Koszt, companyId?: string | null): Promise<void> {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) {
    const baza = await wczytajPlik();
    baza.koszty = [koszt, ...baza.koszty.filter((k) => k.id !== koszt.id)];
    await zapiszPlik(baza);
  } else {
    if (!companyId) throw new Error("Brak companyId");
    const json = JSON.stringify(koszt);
    await sql`
      insert into koszty (id, dane, utworzono, company_id)
      values (${koszt.id}, ${json}::jsonb, ${koszt.utworzono}, ${companyId})
      on conflict (id) do update set dane = excluded.dane, company_id = excluded.company_id
    `;
  }
  if (companyId) await upsertDekretDokumentu(companyId, dekretZKosztu(koszt), koszt.id);
}

export async function zapiszWysylke(wysylka: WysylkaJpk, companyId?: string | null): Promise<void> {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) {
    const baza = await wczytajPlik();
    baza.wysylki = [wysylka, ...baza.wysylki.filter((w) => w.numerReferencyjny !== wysylka.numerReferencyjny)];
    await zapiszPlik(baza);
    return;
  }
  if (!companyId) throw new Error("Brak companyId");
  const json = JSON.stringify(wysylka);
  await sql`
    insert into wysylki (id, dane, utworzono, company_id)
    values (${wysylka.id}, ${json}::jsonb, ${wysylka.utworzono}, ${companyId})
    on conflict (id) do update set dane = excluded.dane, company_id = excluded.company_id
  `;
}

export async function usunKoszt(id: string, companyId?: string | null): Promise<void> {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) {
    const baza = await wczytajPlik();
    baza.koszty = baza.koszty.filter((k) => k.id !== id);
    await zapiszPlik(baza);
  } else if (companyId) await sql`delete from koszty where id = ${id} and company_id = ${companyId}`;
  else await sql`delete from koszty where id = ${id}`;
  if (companyId) await usunDekretyDokumentu(companyId, id);
}

export async function usunFakture(id: string, companyId?: string | null): Promise<void> {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) {
    const baza = await wczytajPlik();
    baza.faktury = baza.faktury.filter((f) => f.id !== id);
    await zapiszPlik(baza);
  } else if (companyId) await sql`delete from faktury where id = ${id} and company_id = ${companyId}`;
  else await sql`delete from faktury where id = ${id}`;
  if (companyId) await usunDekretyDokumentu(companyId, id);
}

export async function zapiszFakture(faktura: Faktura, companyId?: string | null): Promise<void> {
  await ensureSchema();
  const sql = sqlKlient();
  if (!sql) {
    const baza = await wczytajPlik();
    baza.faktury = [faktura, ...baza.faktury.filter((f) => f.id !== faktura.id)];
    await zapiszPlik(baza);
  } else {
    if (!companyId) throw new Error("Brak companyId");
    const json = JSON.stringify(faktura);
    await sql`
      insert into faktury (id, dane, utworzono, company_id)
      values (${faktura.id}, ${json}::jsonb, ${faktura.utworzono}, ${companyId})
      on conflict (id) do update set dane = excluded.dane, company_id = excluded.company_id
    `;
  }
  if (companyId) await upsertDekretDokumentu(companyId, dekretZFaktury(faktura), faktura.id);
}
