import { NextResponse } from "next/server";
import { v4 as uuid } from "uuid";
import { wymagajKontekstu } from "@/lib/api-guard";
import { patchModuly, wczytajModuly, type Kontrahent, type Pracownik, type SrodekTrwaly } from "@/lib/company-store";
import { odpisMiesieczny, kosztyEksploatacjiMieszanej } from "@/lib/engines/amortization";
import { parseBankCsv, parseMt940 } from "@/lib/engines/bank-mt940";
import { ukrytyZyskAuto, podatekOdDywidendyEstonski, whtImportUslug, ossVat } from "@/lib/engines/cit-estonski";
import { nowyJob } from "@/lib/engines/freelancer";
import { generujObowiazki } from "@/lib/engines/kalendarz";
import { amlPoNip } from "@/lib/engines/aml";
import { bilansIRzs, nowyDekret, obrotowka, wiekowanieRozrachunkow } from "@/lib/engines/ledger";
import { dekretZFaktury, dekretZKosztu } from "@/lib/engines/auto-dekret";
import { wyliczPlace } from "@/lib/engines/payroll";
import { wczytajBaze } from "@/lib/magazyn";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const ctx = await wymagajKontekstu("ledger.read");
    if (!ctx.ok) return ctx.response;
    const url = new URL(req.url);
    const widok = url.searchParams.get("widok") || "all";
    const mod = await wczytajModuly(ctx.companyId);

    if (widok === "obrotowka") {
      return NextResponse.json({
        obrotowka: obrotowka(mod, url.searchParams.get("od") || undefined, url.searchParams.get("do") || undefined),
        dekrety: mod.dekrety,
        planKont: mod.planKont,
      });
    }
    if (widok === "rozrachunki") return NextResponse.json(wiekowanieRozrachunkow(mod));
    if (widok === "sprawozdanie") {
      const baza = await wczytajBaze(ctx.companyId);
      const sf = bilansIRzs(mod);
      const citStawka = baza.firma.cit === "mala" ? 0.09 : 0.19;
      const podstawaCit = Math.max(0, sf.rzis.wynik);
      return NextResponse.json({
        ...sf,
        firma: { nazwa: baza.firma.nazwa, cit: baza.firma.cit, platnikVat: baza.firma.platnikVat },
        citSzacunek: {
          stawka: citStawka * 100,
          podstawa: Math.round(podstawaCit * 100) / 100,
          podatek: Math.round(podstawaCit * citStawka * 100) / 100,
        },
        dekretyAuto: mod.dekrety.filter((d) => d.dokumentTyp === "FV" || d.dokumentTyp === "KOSZT").length,
        faktury: baza.faktury.length,
        koszty: baza.koszty.length,
      });
    }
    if (widok === "raport") {
      const baza = await wczytajBaze(ctx.companyId);
      const przychod = baza.faktury.reduce((s, f) => s + (f.netto || 0), 0);
      const koszty = baza.koszty.reduce((s, k) => s + (k.netto || 0), 0);
      const vatNalezny = baza.faktury.reduce((s, f) => s + (f.vat || 0), 0);
      const vatNaliczony = baza.koszty.reduce((s, k) => s + (k.vatNaliczony || 0), 0);
      const bankSaldo = mod.bank.transakcje.reduce((s, t) => s + t.kwota, 0);
      const kasaSaldo = mod.kasa.reduce((s, k) => s + (k.typ === "KP" ? k.kwota : -k.kwota), 0);
      const sf = bilansIRzs(mod);
      return NextResponse.json({
        okres: "bieżący",
        przychod: round2(przychod),
        koszty: round2(koszty),
        dochód: round2(przychod - koszty),
        vatDoZaplaty: round2(vatNalezny - vatNaliczony),
        bankSaldo: round2(bankSaldo),
        kasaSaldo: round2(kasaSaldo),
        ...sf,
        stopka: "Biuro & Księgi — raport inwestorski spółki",
      });
    }
    return NextResponse.json(mod);
  } catch (blad) {
    return NextResponse.json({ blad: blad instanceof Error ? blad.message : "Błąd" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { akcja: string; [k: string]: unknown };
    const akcja = body.akcja;

    const readWrite = async (perm: "ledger.write" | "ledger.read" | "payroll" | "docs.upload" | "docs.approve" | "cit" | "freelancer.self" | "accountant.panel") => {
      const ctx = await wymagajKontekstu(perm);
      return ctx;
    };

    // —— DEKRETY / KG ——
    if (akcja === "dekret") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const d = nowyDekret({
        data: String(body.data || new Date().toISOString().slice(0, 10)),
        opis: String(body.opis || ""),
        wn: (body.wn as { konto: string; kwota: number }[]) || [],
        ma: (body.ma as { konto: string; kwota: number }[]) || [],
        dokumentId: body.dokumentId ? String(body.dokumentId) : undefined,
        dokumentTyp: body.dokumentTyp ? String(body.dokumentTyp) : undefined,
      });
      const okres = d.data.slice(0, 7);
      const mod = await patchModuly(ctx.companyId, (m) => {
        if (m.zamknieteOkresy.includes(okres)) throw new Error(`Okres ${okres} zamknięty — tylko storno/korekta kontrolowana.`);
        m.dekrety.unshift(d);
        m.audit.unshift({ id: uuid(), kiedy: new Date().toISOString(), kto: ctx.sesja.email, akcja: "dekret", szczegoly: d.opis });
      });
      return NextResponse.json({ dekret: d, dekrety: mod.dekrety });
    }

    if (akcja === "zamknij_okres") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const okres = String(body.okres || "");
      if (!/^\d{4}-\d{2}$/.test(okres)) return NextResponse.json({ blad: "okres YYYY-MM" }, { status: 400 });
      const mod = await patchModuly(ctx.companyId, (m) => {
        if (!m.zamknieteOkresy.includes(okres)) m.zamknieteOkresy.push(okres);
      });
      return NextResponse.json({ zamknieteOkresy: mod.zamknieteOkresy });
    }

    // —— KONTRAHENCI + AML ——
    if (akcja === "kontrahent") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const k: Kontrahent = {
        id: uuid(),
        nazwa: String(body.nazwa || ""),
        nip: String(body.nip || "").replace(/\D/g, ""),
        kraj: String(body.kraj || "PL"),
        email: String(body.email || ""),
        telefon: String(body.telefon || ""),
        rachunek: String(body.rachunek || "").replace(/\D/g, ""),
        uwagi: String(body.uwagi || ""),
      };
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.kontrahenci.unshift(k);
      });
      return NextResponse.json({ kontrahent: k, kontrahenci: mod.kontrahenci });
    }

    if (akcja === "aml") {
      const ctx = await readWrite("docs.approve");
      if (!ctx.ok) return ctx.response;
      const raport = amlPoNip(String(body.nip || ""), String(body.nazwa || ""), body.rachunek ? String(body.rachunek) : undefined);
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.aml.unshift(raport);
      });
      return NextResponse.json({ raport, aml: mod.aml });
    }

    // —— ŚRODKI TRWAŁE ——
    if (akcja === "srodek") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const s: SrodekTrwaly = {
        id: uuid(),
        nazwa: String(body.nazwa || ""),
        kst: String(body.kst || ""),
        wartoscPoczatkowa: Number(body.wartoscPoczatkowa) || 0,
        dataPrzyjecia: String(body.dataPrzyjecia || new Date().toISOString().slice(0, 10)),
        metoda: (body.metoda as SrodekTrwaly["metoda"]) || "liniowa",
        stawkaRoczna: Number(body.stawkaRoczna) || 20,
        napęd: (body.napęd as SrodekTrwaly["napęd"]) || "",
        emisjaCo2: body.emisjaCo2 != null ? Number(body.emisjaCo2) : undefined,
        uzytekMieszany: Boolean(body.uzytekMieszany),
        vat26: Boolean(body.vat26),
        umorzenieDotychczas: Number(body.umorzenieDotychczas) || 0,
      };
      const odpis = odpisMiesieczny(s, s.dataPrzyjecia);
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.srodkiTrwale.unshift(s);
      });
      return NextResponse.json({ srodek: s, odpis, srodkiTrwale: mod.srodkiTrwale });
    }

    if (akcja === "amortyzacja_pk") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const id = String(body.id || "");
      const mod0 = await wczytajModuly(ctx.companyId);
      const s = mod0.srodkiTrwale.find((x) => x.id === id);
      if (!s) return NextResponse.json({ blad: "Brak środka" }, { status: 404 });
      const odpis = odpisMiesieczny(s);
      if (odpis.miesieczny <= 0) return NextResponse.json({ blad: "Brak odpisu" }, { status: 400 });
      const dekret = nowyDekret({
        data: String(body.data || new Date().toISOString().slice(0, 10)),
        opis: `Amortyzacja: ${s.nazwa}`,
        wn: [
          { konto: "402", kwota: odpis.kup },
          ...(odpis.nkup > 0 ? [{ konto: "751", kwota: odpis.nkup }] : []),
        ].filter((x) => x.kwota > 0),
        ma: [{ konto: "010", kwota: odpis.miesieczny }],
        dokumentTyp: "PK_AMORT",
        dokumentId: s.id,
      });
      // fix if wn/ma imbalance due to filter
      const wnSum = dekret.wn.reduce((a, b) => a + b.kwota, 0);
      if (Math.round(wnSum * 100) !== Math.round(odpis.miesieczny * 100)) {
        dekret.wn = [{ konto: "402", kwota: odpis.miesieczny }];
        dekret.ma = [{ konto: "010", kwota: odpis.miesieczny }];
      }
      const mod = await patchModuly(ctx.companyId, (m) => {
        const sx = m.srodkiTrwale.find((x) => x.id === id);
        if (sx) sx.umorzenieDotychczas = round2(sx.umorzenieDotychczas + odpis.miesieczny);
        m.dekrety.unshift(dekret);
      });
      return NextResponse.json({ odpis, dekret, srodkiTrwale: mod.srodkiTrwale });
    }

    if (akcja === "eksploatacja_auto") {
      const ctx = await readWrite("cit");
      if (!ctx.ok) return ctx.response;
      const r = kosztyEksploatacjiMieszanej(Number(body.netto) || 0, Number(body.vat) || 0);
      return NextResponse.json(r);
    }

    // —— BANK / KASA / OCR ——
    if (akcja === "bank_import") {
      const ctx = await readWrite("docs.upload");
      if (!ctx.ok) return ctx.response;
      const text = String(body.text || "");
      const format = String(body.format || "mt940");
      const txs = format === "csv" ? parseBankCsv(text) : parseMt940(text);
      const mod = await patchModuly(ctx.companyId, (m) => {
        if (body.rachunek) m.bank.rachunek = String(body.rachunek);
        m.bank.transakcje = [...txs, ...m.bank.transakcje];
      });
      return NextResponse.json({ imported: txs.length, bank: mod.bank });
    }

    if (akcja === "bank_link") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const txId = String(body.txId || "");
      const fakturaId = String(body.fakturaId || "");
      const mod = await patchModuly(ctx.companyId, (m) => {
        const t = m.bank.transakcje.find((x) => x.id === txId);
        if (t) t.fakturaId = fakturaId;
      });
      return NextResponse.json({ bank: mod.bank });
    }

    if (akcja === "kasa") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const dok = {
        id: uuid(),
        typ: (body.typ === "KW" ? "KW" : "KP") as "KP" | "KW",
        data: String(body.data || new Date().toISOString().slice(0, 10)),
        kwota: Number(body.kwota) || 0,
        opis: String(body.opis || ""),
        kontrahent: body.kontrahent ? String(body.kontrahent) : undefined,
      };
      const dekret = nowyDekret({
        data: dok.data,
        opis: `${dok.typ}: ${dok.opis}`,
        wn: dok.typ === "KP" ? [{ konto: "100", kwota: dok.kwota }] : [{ konto: "400", kwota: dok.kwota }],
        ma: dok.typ === "KP" ? [{ konto: "200", kwota: dok.kwota }] : [{ konto: "100", kwota: dok.kwota }],
        dokumentTyp: dok.typ,
        dokumentId: dok.id,
      });
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.kasa.unshift(dok);
        m.dekrety.unshift(dekret);
      });
      return NextResponse.json({ dok, dekret, kasa: mod.kasa });
    }

    if (akcja === "ocr_upload") {
      const ctx = await readWrite("docs.upload");
      if (!ctx.ok) return ctx.response;
      const nazwaPliku = String(body.nazwaPliku || "dokument.pdf");
      const text = String(body.text || "");
      // Heurystyka „OCR” z tekstu/PDF warstwy tekstowej
      const nip = (text.match(/\b\d{10}\b/) || [])[0] || "";
      const kwota = Number((text.match(/(\d+[.,]\d{2})/) || [])[1]?.replace(",", ".") || 0);
      const dataM = text.match(/(\d{4}-\d{2}-\d{2}|\d{2}[./]\d{2}[./]\d{4})/);
      const score = (nip ? 40 : 0) + (kwota ? 30 : 0) + (dataM ? 30 : 0);
      const dok = {
        id: uuid(),
        nazwaPliku,
        typ: (body.typ as "faktura" | "wyciag" | "inny") || "faktura",
        status: "do_weryfikacji" as const,
        odczyt: { nip, kwota, data: dataM?.[1] || "", fragment: text.slice(0, 200) },
        score,
        utworzono: new Date().toISOString(),
      };
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.ocr.unshift(dok);
      });
      return NextResponse.json({ dok, ocr: mod.ocr });
    }

    if (akcja === "ocr_status") {
      const ctx = await readWrite("docs.approve");
      if (!ctx.ok) return ctx.response;
      const id = String(body.id || "");
      const status = body.status === "odrzucony" ? "odrzucony" : "zatwierdzony";
      const mod = await patchModuly(ctx.companyId, (m) => {
        const d = m.ocr.find((x) => x.id === id);
        if (d) d.status = status;
      });
      return NextResponse.json({ ocr: mod.ocr });
    }

    // —— PŁACE ——
    if (akcja === "pracownik") {
      const ctx = await readWrite("payroll");
      if (!ctx.ok) return ctx.response;
      const p: Pracownik = {
        id: uuid(),
        imie: String(body.imie || ""),
        nazwisko: String(body.nazwisko || ""),
        pesel: body.pesel ? String(body.pesel) : undefined,
        dataUrodzenia: String(body.dataUrodzenia || "1990-01-01"),
        student: Boolean(body.student),
        umowa: (body.umowa as Pracownik["umowa"]) || "UoP",
        brutto: Number(body.brutto) || 0,
        pit2: ([0, 100, 150, 300].includes(Number(body.pit2)) ? Number(body.pit2) : 300) as 0 | 100 | 150 | 300,
        ppk: Boolean(body.ppk),
        choroboweDobrowolne: Boolean(body.choroboweDobrowolne),
        ulgaMlodych: body.ulgaMlodych !== false,
      };
      const preview = wyliczPlace(p);
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.pracownicy.unshift(p);
      });
      return NextResponse.json({ pracownik: p, preview, pracownicy: mod.pracownicy });
    }

    if (akcja === "lista_plac") {
      const ctx = await readWrite("payroll");
      if (!ctx.ok) return ctx.response;
      const okres = String(body.okres || new Date().toISOString().slice(0, 7));
      const pracownikId = String(body.pracownikId || "");
      const mod0 = await wczytajModuly(ctx.companyId);
      const p = mod0.pracownicy.find((x) => x.id === pracownikId);
      if (!p) return NextResponse.json({ blad: "Brak pracownika" }, { status: 404 });
      const wyliczenie = wyliczPlace(p);
      const lista = {
        id: uuid(),
        okres,
        pracownikId,
        wyliczenie: wyliczenie as unknown as Record<string, number | string | boolean>,
        utworzono: new Date().toISOString(),
      };
      const brutto = Number(wyliczenie.brutto) || p.brutto;
      const zusPrac = Number(wyliczenie.zusPracodawca) || 0;
      const dekret = nowyDekret({
        data: `${okres}-28`,
        opis: `Lista płac ${p.imie} ${p.nazwisko} ${okres}`,
        wn: [
          { konto: "404", kwota: brutto },
          ...(zusPrac > 0 ? [{ konto: "405", kwota: zusPrac }] : []),
        ],
        ma: [
          { konto: "230", kwota: Number(wyliczenie.netto) || brutto },
          { konto: "220", kwota: round2(brutto - (Number(wyliczenie.netto) || brutto) + zusPrac) },
        ],
        dokumentTyp: "PLACA",
        dokumentId: lista.id,
      });
      // ensure balance
      const wnS = dekret.wn.reduce((a, b) => a + b.kwota, 0);
      const maS = dekret.ma.reduce((a, b) => a + b.kwota, 0);
      if (Math.round(wnS * 100) !== Math.round(maS * 100)) {
        dekret.ma = [
          { konto: "230", kwota: Number(wyliczenie.netto) || 0 },
          { konto: "220", kwota: round2(wnS - (Number(wyliczenie.netto) || 0)) },
        ];
      }
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.listyPlac.unshift(lista);
        m.dekrety.unshift(dekret);
      });
      return NextResponse.json({ lista, dekret, wyliczenie, listyPlac: mod.listyPlac });
    }

    // —— CIT / WHT / OSS ——
    if (akcja === "ustawienia_podatkowe") {
      const ctx = await readWrite("cit");
      if (!ctx.ok) return ctx.response;
      const mod = await patchModuly(ctx.companyId, (m) => {
        if (body.citEstonski != null) m.ustawieniaPodatkowe.citEstonski = Boolean(body.citEstonski);
        if (body.oss != null) m.ustawieniaPodatkowe.oss = Boolean(body.oss);
        if (body.whtDomyslne != null) m.ustawieniaPodatkowe.whtDomyslne = Number(body.whtDomyslne);
      });
      return NextResponse.json(mod.ustawieniaPodatkowe);
    }

    if (akcja === "cit_ukryty_zysk") {
      const ctx = await readWrite("cit");
      if (!ctx.ok) return ctx.response;
      return NextResponse.json(ukrytyZyskAuto(Number(body.kosztyNetto) || 0, Number(body.vatNieodliczony) || 0, body.stawka === 20 ? 20 : 10));
    }

    if (akcja === "wht") {
      const ctx = await readWrite("cit");
      if (!ctx.ok) return ctx.response;
      const mod = await wczytajModuly(ctx.companyId);
      return NextResponse.json(whtImportUslug(Number(body.netto) || 0, Number(body.stawka) || mod.ustawieniaPodatkowe.whtDomyslne));
    }

    if (akcja === "oss") {
      const ctx = await readWrite("cit");
      if (!ctx.ok) return ctx.response;
      return NextResponse.json(ossVat(Number(body.netto) || 0, String(body.krajUE || "DE"), Number(body.stawkaKraju) || 0.19));
    }

    // —— FINANSOWANIE / INWESTYCJE / DYWIDENDY ——
    if (akcja === "finansowanie") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const poz = {
        id: uuid(),
        typ: (body.typ as "pozyczka" | "kredyt" | "leasing" | "doplata" | "kapital" | "dotacja" | "darowizna") || "pozyczka",
        nazwa: String(body.nazwa || ""),
        kwota: Number(body.kwota) || 0,
        oprocentowanie: body.oprocentowanie != null ? Number(body.oprocentowanie) : undefined,
        data: String(body.data || new Date().toISOString().slice(0, 10)),
        uwagi: String(body.uwagi || ""),
      };
      const pcc = poz.typ === "pozyczka" ? round2(poz.kwota * 0.005) : 0;
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.finansowanie.unshift(poz);
      });
      return NextResponse.json({ pozycja: poz, pccSugerowane: pcc, finansowanie: mod.finansowanie });
    }

    if (akcja === "inwestycja") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const inv = {
        id: uuid(),
        typ: String(body.typ || "akcje"),
        nazwa: String(body.nazwa || ""),
        ilosc: Number(body.ilosc) || 0,
        cenaZakupu: Number(body.cenaZakupu) || 0,
        dataZakupu: String(body.dataZakupu || new Date().toISOString().slice(0, 10)),
        waluta: String(body.waluta || "PLN"),
        uwagi: String(body.uwagi || ""),
      };
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.inwestycje.unshift(inv);
      });
      return NextResponse.json({ inwestycja: inv, inwestycje: mod.inwestycje });
    }

    if (akcja === "dywidenda") {
      const ctx = await readWrite("cit");
      if (!ctx.ok) return ctx.response;
      const mod0 = await wczytajModuly(ctx.companyId);
      const kwota = Number(body.kwotaBrutto) || 0;
      const calc = mod0.ustawieniaPodatkowe.citEstonski
        ? podatekOdDywidendyEstonski(kwota, true)
        : { stawka: 19, podatek: round2(kwota * 0.19), netto: round2(kwota * 0.81) };
      const d = {
        id: uuid(),
        rok: Number(body.rok) || new Date().getFullYear(),
        wspolnik: String(body.wspolnik || ""),
        kwotaBrutto: kwota,
        podatek: calc.podatek,
        kwotaNetto: calc.netto,
        data: String(body.data || new Date().toISOString().slice(0, 10)),
      };
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.dywidendy.unshift(d);
      });
      return NextResponse.json({ dywidenda: d, calc, dywidendy: mod.dywidendy });
    }

    // —— FREELANCER ——
    if (akcja === "freelancer_job") {
      const ctx = await readWrite("freelancer.self");
      if (!ctx.ok) {
        // prezes/księgowy też może
        const ctx2 = await wymagajKontekstu("invoices.write");
        if (!ctx2.ok) return ctx2.response;
        const job = nowyJob({
          kwotaBrutto: Number(body.kwotaBrutto) || 0,
          klientTyp: body.klientTyp === "osoba" ? "osoba" : "firma",
          kraj: body.kraj === "UE" || body.kraj === "poza" ? body.kraj : "PL",
          opis: String(body.opis || ""),
        });
        const mod = await patchModuly(ctx2.companyId, (m) => {
          m.freelancerJobs.unshift(job);
        });
        return NextResponse.json({ job, jobs: mod.freelancerJobs });
      }
      const job = nowyJob({
        kwotaBrutto: Number(body.kwotaBrutto) || 0,
        klientTyp: body.klientTyp === "osoba" ? "osoba" : "firma",
        kraj: body.kraj === "UE" || body.kraj === "poza" ? body.kraj : "PL",
        opis: String(body.opis || ""),
      });
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.freelancerJobs.unshift(job);
      });
      return NextResponse.json({ job, jobs: mod.freelancerJobs });
    }

    if (akcja === "freelancer_status") {
      let ctx = await wymagajKontekstu("accountant.panel");
      if (!ctx.ok) ctx = await wymagajKontekstu("invoices.write");
      if (!ctx.ok) return ctx.response;
      const id = String(body.id || "");
      const status = String(body.status || "oplacona") as "proforma" | "oplacona" | "fv_vat" | "wyplacona";
      const userId = ctx.sesja.userId;
      const mod = await patchModuly(ctx.companyId, (m) => {
        const j = m.freelancerJobs.find((x) => x.id === id);
        if (j) {
          j.status = status;
          if (status === "fv_vat" && !j.ksiegowyId) j.ksiegowyId = userId;
        }
      });
      return NextResponse.json({ jobs: mod.freelancerJobs });
    }

    // —— KALENDARZ ——
    if (akcja === "generuj_obowiazki") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const rok = Number(body.rok) || new Date().getFullYear();
      const miesiac = Number(body.miesiac) || new Date().getMonth() + 1;
      const mod0 = await wczytajModuly(ctx.companyId);
      const lista = generujObowiazki(rok, miesiac, {
        citEstonski: mod0.ustawieniaPodatkowe.citEstonski,
        oss: mod0.ustawieniaPodatkowe.oss,
        placowy: mod0.pracownicy.length > 0,
      });
      const mod = await patchModuly(ctx.companyId, (m) => {
        m.obowiazki = [...lista, ...m.obowiazki];
      });
      return NextResponse.json({ dodano: lista.length, obowiazki: mod.obowiazki });
    }

    if (akcja === "obowiazek_status") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const id = String(body.id || "");
      const status = body.status === "zrobione" ? "zrobione" : "otwarte";
      const mod = await patchModuly(ctx.companyId, (m) => {
        const o = m.obowiazki.find((x) => x.id === id);
        if (o) o.status = status;
      });
      return NextResponse.json({ obowiazki: mod.obowiazki });
    }

    // —— SYNC FV/KOSZTY → KG ——
    if (akcja === "sync_dekrety") {
      const ctx = await readWrite("ledger.write");
      if (!ctx.ok) return ctx.response;
      const baza = await wczytajBaze(ctx.companyId);
      let fv = 0;
      let kosztyN = 0;
      await patchModuly(ctx.companyId, (m) => {
        // usuń stare auto-dekrety FV/KOSZT, zostaw ręczne / kasa / płace
        m.dekrety = m.dekrety.filter((d) => d.dokumentTyp !== "FV" && d.dokumentTyp !== "KOSZT");
        for (const f of baza.faktury) {
          const d = dekretZFaktury(f);
          if (d) {
            m.dekrety.unshift(d);
            fv += 1;
          }
        }
        for (const k of baza.koszty) {
          const d = dekretZKosztu(k);
          if (d) {
            m.dekrety.unshift(d);
            kosztyN += 1;
          }
        }
      });
      const mod = await wczytajModuly(ctx.companyId);
      return NextResponse.json({
        ok: true,
        fv,
        koszty: kosztyN,
        dekrety: mod.dekrety.length,
        sprawozdanie: bilansIRzs(mod),
      });
    }

    return NextResponse.json({ blad: `Nieznana akcja: ${akcja}` }, { status: 400 });
  } catch (blad) {
    return NextResponse.json({ blad: blad instanceof Error ? blad.message : "Błąd" }, { status: 500 });
  }
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
