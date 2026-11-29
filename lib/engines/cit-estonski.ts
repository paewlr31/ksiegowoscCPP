/** CIT estoński — ukryte zyski z aut mieszanych + podatek od dystrybucji. */
export function ukrytyZyskAuto(kosztyNettoPaliwoSerwis: number, vatNieodliczony: number, stawka: 10 | 20 = 10) {
  const podstawa = kosztyNettoPaliwoSerwis * 0.5 + vatNieodliczony * 0.5;
  const podatek = podstawa * (stawka / 100);
  return {
    podstawa: round2(podstawa),
    podatek: round2(podatek),
    stawka,
    opis: "50% kosztów netto + 50% nieodliczonego VAT (użytek mieszany, CIT estoński)",
  };
}

export function podatekOdDywidendyEstonski(kwota: number, malaSpolka = true) {
  const stawka = malaSpolka ? 10 : 20;
  return { stawka, podatek: round2(kwota * (stawka / 100)), netto: round2(kwota * (1 - stawka / 100)) };
}

export function whtImportUslug(netto: number, stawka = 20) {
  const podatek = netto * (stawka / 100);
  return {
    netto,
    stawka,
    podatek: round2(podatek),
    doZaplaty: round2(netto + podatek),
    formularz: "IFT-2R / PIT-8AR zależnie od statusu",
    termin: "Do 20. dnia następnego miesiąca (baseline)",
  };
}

export function ossVat(netto: number, krajUE: string, stawkaKraju = 0.19) {
  const vat = netto * stawkaKraju;
  return {
    krajUE,
    netto: round2(netto),
    vat: round2(vat),
    brutto: round2(netto + vat),
    deklaracja: "OSS / VIU-DO",
    uwagi: "E-commerce B2C poza PL — ewidencja OSS",
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
