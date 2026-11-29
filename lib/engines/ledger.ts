import type { Dekret, CompanyModules } from "../company-store";
import { v4 as uuid } from "uuid";

export function dekretZbalansowany(d: Pick<Dekret, "wn" | "ma">): boolean {
  const wn = d.wn.reduce((s, x) => s + x.kwota, 0);
  const ma = d.ma.reduce((s, x) => s + x.kwota, 0);
  return Math.round(wn * 100) === Math.round(ma * 100);
}

export function nowyDekret(input: {
  data: string;
  opis: string;
  wn: { konto: string; kwota: number }[];
  ma: { konto: string; kwota: number }[];
  dokumentId?: string;
  dokumentTyp?: string;
}): Dekret {
  if (!dekretZbalansowany(input)) {
    throw new Error("Dekret niezbilansowany — suma Wn ≠ Ma.");
  }
  return {
    id: uuid(),
    data: input.data,
    opis: input.opis,
    dokumentId: input.dokumentId,
    dokumentTyp: input.dokumentTyp,
    wn: input.wn,
    ma: input.ma,
    utworzono: new Date().toISOString(),
  };
}

export type ObrotKonto = {
  konto: string;
  nazwa: string;
  wn: number;
  ma: number;
  saldoWn: number;
  saldoMa: number;
};

/** Obrotówka z dekretów. */
export function obrotowka(mod: CompanyModules, od?: string, doDaty?: string): ObrotKonto[] {
  const mapa = new Map<string, ObrotKonto>();
  for (const k of mod.planKont) {
    mapa.set(k.numer, { konto: k.numer, nazwa: k.nazwa, wn: 0, ma: 0, saldoWn: 0, saldoMa: 0 });
  }
  for (const d of mod.dekrety) {
    if (od && d.data < od) continue;
    if (doDaty && d.data > doDaty) continue;
    for (const p of d.wn) {
      const row = mapa.get(p.konto) || { konto: p.konto, nazwa: p.konto, wn: 0, ma: 0, saldoWn: 0, saldoMa: 0 };
      row.wn += p.kwota;
      mapa.set(p.konto, row);
    }
    for (const p of d.ma) {
      const row = mapa.get(p.konto) || { konto: p.konto, nazwa: p.konto, wn: 0, ma: 0, saldoWn: 0, saldoMa: 0 };
      row.ma += p.kwota;
      mapa.set(p.konto, row);
    }
  }
  return [...mapa.values()]
    .map((r) => {
      const saldo = r.wn - r.ma;
      return {
        ...r,
        wn: round2(r.wn),
        ma: round2(r.ma),
        saldoWn: saldo > 0 ? round2(saldo) : 0,
        saldoMa: saldo < 0 ? round2(-saldo) : 0,
      };
    })
    .filter((r) => r.wn !== 0 || r.ma !== 0 || mod.planKont.some((p) => p.numer === r.konto));
}

export function wiekowanieRozrachunkow(mod: CompanyModules, naDzien = new Date().toISOString().slice(0, 10)) {
  const odbiorcy = new Map<string, number>();
  const dostawcy = new Map<string, number>();
  for (const d of mod.dekrety) {
    for (const p of d.wn) {
      if (p.konto.startsWith("200")) odbiorcy.set(p.konto, (odbiorcy.get(p.konto) || 0) + p.kwota);
      if (p.konto.startsWith("210")) dostawcy.set(p.konto, (dostawcy.get(p.konto) || 0) + p.kwota);
    }
    for (const p of d.ma) {
      if (p.konto.startsWith("200")) odbiorcy.set(p.konto, (odbiorcy.get(p.konto) || 0) - p.kwota);
      if (p.konto.startsWith("210")) dostawcy.set(p.konto, (dostawcy.get(p.konto) || 0) - p.kwota);
    }
  }
  const buckets = (saldo: number, dataDok: string) => {
    const dni = Math.max(0, Math.floor((Date.parse(naDzien) - Date.parse(dataDok)) / 86400000));
    if (dni <= 30) return { "0-30": saldo, "31-60": 0, "61-90": 0, "90+": 0 };
    if (dni <= 60) return { "0-30": 0, "31-60": saldo, "61-90": 0, "90+": 0 };
    if (dni <= 90) return { "0-30": 0, "31-60": 0, "61-90": saldo, "90+": 0 };
    return { "0-30": 0, "31-60": 0, "61-90": 0, "90+": saldo };
  };
  // Uproszczenie: ostatni dekret na koncie jako data
  const lastDate = (konto: string) => {
    const found = [...mod.dekrety].reverse().find((d) => [...d.wn, ...d.ma].some((x) => x.konto === konto));
    return found?.data || naDzien;
  };
  return {
    naleznosci: [...odbiorcy.entries()]
      .filter(([, s]) => Math.abs(s) > 0.005)
      .map(([konto, saldo]) => ({ konto, saldo: round2(saldo), ...buckets(round2(saldo), lastDate(konto)) })),
    zobowiazania: [...dostawcy.entries()]
      .filter(([, s]) => Math.abs(s) > 0.005)
      .map(([konto, saldo]) => ({ konto, saldo: round2(saldo), ...buckets(round2(Math.abs(saldo)), lastDate(konto)) })),
  };
}

export function bilansIRzs(mod: CompanyModules) {
  const o = obrotowka(mod);
  const suma = (prefiksy: string[], pole: "saldoWn" | "saldoMa") =>
    o.filter((x) => prefiksy.some((p) => x.konto.startsWith(p))).reduce((s, x) => s + x[pole], 0);

  const aktywa = round2(suma(["0", "1", "2", "3"], "saldoWn") - suma(["0", "1", "2", "3"], "saldoMa") + suma(["0", "1", "2", "3"], "saldoWn"));
  // prostszy snapshot:
  const aktywaTrwale = round2(
    o.filter((x) => x.konto.startsWith("0")).reduce((s, x) => s + x.saldoWn - x.saldoMa, 0),
  );
  const aktywaObrotowe = round2(
    o.filter((x) => /^[123]/.test(x.konto)).reduce((s, x) => s + x.saldoWn - x.saldoMa, 0),
  );
  const przychody = round2(o.filter((x) => x.konto.startsWith("7")).reduce((s, x) => s + x.saldoMa - x.saldoWn, 0));
  const koszty = round2(o.filter((x) => x.konto.startsWith("4") || x.konto.startsWith("73")).reduce((s, x) => s + x.saldoWn - x.saldoMa, 0));
  const wynik = round2(przychody - koszty);
  return {
    bilans: {
      aktywaTrwale,
      aktywaObrotowe,
      aktywaRazem: round2(aktywaTrwale + aktywaObrotowe),
      wynik,
    },
    rzis: { przychody, koszty, wynik },
    // placeholder unused
    _aktywa: aktywa,
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
