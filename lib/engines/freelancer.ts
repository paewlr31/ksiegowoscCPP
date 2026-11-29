import type { FreelancerJob } from "../company-store";
import { v4 as uuid } from "uuid";

/** M20: prowizja 2% min 10 zł + zaliczka PIT. */
export function wyliczFreelancer(input: {
  kwotaBrutto: number;
  klientTyp: "firma" | "osoba";
  kraj: "PL" | "UE" | "poza";
  opis: string;
}): Omit<FreelancerJob, "id" | "status" | "utworzono" | "ksiegowyId"> & { uwagi: string[] } {
  const brutto = input.kwotaBrutto;
  const prowizja = Math.max(10, round2(brutto * 0.02));
  let stawkaPit = 0.12;
  const uwagi: string[] = [];
  if (input.kraj === "poza") {
    uwagi.push("Klient poza UE — sprawdź WHT / reguły eksportu usług");
  }
  if (input.kraj === "UE") {
    uwagi.push("Klient UE — sprawdź odwrotne obciążenie / OSS jeśli B2C");
  }
  // uproszczenie: zaliczka od (brutto - prowizja) * 12% z KUP 20% dla osoby
  const baza = input.klientTyp === "osoba" ? (brutto - prowizja) * 0.8 : brutto - prowizja;
  const zaliczkaPit = round2(Math.max(0, baza * stawkaPit));
  const doWyplaty = round2(brutto - prowizja - zaliczkaPit);
  return {
    klientTyp: input.klientTyp,
    kraj: input.kraj,
    kwotaBrutto: brutto,
    prowizja,
    zaliczkaPit,
    doWyplaty,
    opis: input.opis,
    uwagi,
  };
}

export function nowyJob(input: Parameters<typeof wyliczFreelancer>[0]): FreelancerJob {
  const w = wyliczFreelancer(input);
  return {
    id: uuid(),
    status: "proforma",
    klientTyp: w.klientTyp,
    kraj: w.kraj,
    kwotaBrutto: w.kwotaBrutto,
    prowizja: w.prowizja,
    zaliczkaPit: w.zaliczkaPit,
    doWyplaty: w.doWyplaty,
    opis: w.opis,
    utworzono: new Date().toISOString(),
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
