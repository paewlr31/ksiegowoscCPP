import { v4 as uuid } from "uuid";
import type { Faktura, Koszt } from "../typy";
import type { Dekret } from "../company-store";
import { dekretZbalansowany } from "./ledger";

function round2(n: number) {
  return Math.round(n * 100) / 100;
}

function poz(konto: string, kwota: number) {
  const k = round2(Math.abs(kwota));
  if (k < 0.005) return null;
  return { konto, kwota: k };
}

function balansuj(
  wn: { konto: string; kwota: number }[],
  ma: { konto: string; kwota: number }[],
  kontoDiff = "700",
) {
  const sWn = round2(wn.reduce((s, x) => s + x.kwota, 0));
  const sMa = round2(ma.reduce((s, x) => s + x.kwota, 0));
  const diff = round2(sWn - sMa);
  if (Math.abs(diff) < 0.01) return { wn, ma };
  if (diff > 0) return { wn, ma: [...ma, { konto: kontoDiff, kwota: diff }] };
  return { wn: [...wn, { konto: kontoDiff, kwota: -diff }], ma };
}

/** Sprzedaż: Wn 200 brutto / Ma 700 netto / Ma 220 VAT. */
export function dekretZFaktury(f: Faktura): Dekret | null {
  if (f.typ === "proforma") return null;
  const netto = round2(f.netto);
  const vat = round2(f.vat);
  const brutto = round2(f.brutto);
  if (Math.abs(brutto) < 0.005 && Math.abs(netto) < 0.005) return null;

  const ujemna = brutto < 0 || (brutto === 0 && netto < 0);
  const n = Math.abs(netto);
  const v = Math.abs(vat);
  const b = Math.abs(brutto) || round2(n + v);

  let wn: { konto: string; kwota: number }[] = [];
  let ma: { konto: string; kwota: number }[] = [];

  if (!ujemna) {
    const a = poz("200", b);
    const p = poz("700", n || b);
    const t = poz("220", v);
    if (a) wn.push(a);
    if (p) ma.push(p);
    if (t) ma.push(t);
  } else {
    const p = poz("700", n || b);
    const t = poz("220", v);
    const a = poz("200", b);
    if (p) wn.push(p);
    if (t) wn.push(t);
    if (a) ma.push(a);
  }

  ({ wn, ma } = balansuj(wn, ma, "700"));
  if (!dekretZbalansowany({ wn, ma })) {
    wn = [{ konto: ujemna ? "700" : "200", kwota: b }];
    ma = [{ konto: ujemna ? "200" : "700", kwota: b }];
  }

  return {
    id: uuid(),
    data: f.dataSprzedazy || f.dataWystawienia,
    opis: `Auto FV ${f.numer} — ${f.nabywca.nazwa || "nabywca"}`,
    wn,
    ma,
    dokumentId: f.id,
    dokumentTyp: "FV",
    utworzono: new Date().toISOString(),
  };
}

/** Zakup: Wn 400 + Wn 220 VAT / Ma 210. */
export function dekretZKosztu(k: Koszt): Dekret | null {
  const netto = round2(k.netto);
  const vat = round2(k.vatNaliczony || 0);
  const vatFv = round2(k.vatNaFakturze || vat);
  const zobow = round2(netto + vatFv);
  if (Math.abs(netto) < 0.005 && Math.abs(zobow) < 0.005) return null;

  let wn: { konto: string; kwota: number }[] = [];
  let ma: { konto: string; kwota: number }[] = [];
  const k400 = poz("400", netto);
  const k220 = poz("220", vat);
  const k210 = poz("210", zobow || netto);
  if (k400) wn.push(k400);
  if (k220) wn.push(k220);
  if (k210) ma.push(k210);

  ({ wn, ma } = balansuj(wn, ma, "400"));
  if (!dekretZbalansowany({ wn, ma })) {
    const kw = Math.abs(netto || zobow);
    if (kw < 0.005) return null;
    wn = [{ konto: "400", kwota: kw }];
    ma = [{ konto: "210", kwota: kw }];
  }

  return {
    id: uuid(),
    data: k.data,
    opis: `Auto koszt ${k.numer || k.id.slice(0, 8)} — ${k.dostawca}`,
    wn,
    ma,
    dokumentId: k.id,
    dokumentTyp: "KOSZT",
    utworzono: new Date().toISOString(),
  };
}
