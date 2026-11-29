import type { SrodekTrwaly } from "../company-store";

/** Miesięczny odpis + podział KUP/NKUP dla aut. */
export function odpisMiesieczny(s: SrodekTrwaly, dataOd = "2026-01-01") {
  const roczna = s.wartoscPoczatkowa * (s.stawkaRoczna / 100);
  let miesieczny = roczna / 12;
  if (s.metoda === "jednorazowa" || s.metoda === "deminimis") {
    miesieczny = s.wartoscPoczatkowa; // w miesiącu przyjęcia
  }

  let limitKup = s.wartoscPoczatkowa;
  const rok = Number(dataOd.slice(0, 4));
  const toAuto = /samoch|auto|pojazd/i.test(s.nazwa) || Boolean(s.napęd);

  if (toAuto) {
    if (rok >= 2026) {
      if (s.napęd === "elektryczny" || s.napęd === "wodorowy") limitKup = 225_000;
      else if ((s.emisjaCo2 ?? 999) < 50) limitKup = 150_000;
      else limitKup = 100_000;
    } else {
      limitKup = 150_000;
    }
  }

  const proporcjaKup = Math.min(1, limitKup / s.wartoscPoczatkowa);
  let kup = miesieczny * proporcjaKup;
  let nkup = miesieczny - kup;

  // eksploatacja mieszana — tu tylko informacyjnie dla amortyzacji auta
  if (toAuto && s.uzytekMieszany) {
    // amortyzacja już limitowana wartością; 75/25 dotyczy faktur eksploatacyjnych osobno
  }

  const pozostalo = Math.max(0, s.wartoscPoczatkowa - s.umorzenieDotychczas);
  if (miesieczny > pozostalo) {
    kup = kup * (pozostalo / miesieczny);
    nkup = pozostalo - kup;
    miesieczny = pozostalo;
  }

  return {
    miesieczny: round2(miesieczny),
    kup: round2(kup),
    nkup: round2(nkup),
    limitKup,
    proporcjaKup: round2(proporcjaKup),
    vat26: s.vat26,
  };
}

export function kosztyEksploatacjiMieszanej(nettoFaktury: number, vat: number, odliczVat50 = true) {
  const vatOdliczony = odliczVat50 ? vat * 0.5 : vat;
  const baza = nettoFaktury;
  const kup = baza * 0.75;
  const nkup = baza * 0.25;
  return { kup: round2(kup), nkup: round2(nkup), vatOdliczony: round2(vatOdliczony) };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
