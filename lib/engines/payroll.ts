import type { Pracownik } from "../company-store";

/** Macierz UoP/UZ/UoD × wiek × student — baseline parametryzowany. */
export function wiek(dataUrodzenia: string, naDzien = new Date()): number {
  const d = new Date(dataUrodzenia);
  let w = naDzien.getFullYear() - d.getFullYear();
  const m = naDzien.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && naDzien.getDate() < d.getDate())) w--;
  return w;
}

export function wyliczPlace(p: Pracownik, rok = new Date().getFullYear()) {
  const w = wiek(p.dataUrodzenia);
  const brutto = p.brutto;
  const mlody = w < 26 && p.ulgaMlodych;

  let zusSpolecznePrac = 0;
  let chorobowe = 0;
  let zdrowotne = 0;
  let kup = 0;
  let pit = 0;
  let zusPracodawca = 0;
  let fp = 0;
  let fgsp = 0;
  let tytul = "";

  if (p.umowa === "UoP") {
    tytul = "UoP — ZUS obowiązkowy";
    zusSpolecznePrac = brutto * (0.0976 + 0.015 + 0.0245); // em+rent+chor
    chorobowe = brutto * 0.0245;
    const podstZdrow = brutto - zusSpolecznePrac;
    zdrowotne = podstZdrow * 0.09;
    kup = 250;
    const podstPit = Math.max(0, podstZdrow - kup);
    const zaliczka = mlody ? 0 : podstPit * 0.12 - p.pit2;
    pit = Math.max(0, Math.round(zaliczka));
    zusPracodawca = brutto * (0.0976 + 0.065 + 0.0167);
    fp = brutto * 0.0245;
    fgsp = brutto * 0.001;
  } else if (p.umowa === "UZ") {
    if (p.student && w < 26) {
      tytul = "UZ student <26 — ZUS-0, NFZ-0";
      kup = brutto * 0.2;
      pit = 0; // ulga
    } else if (w < 26) {
      tytul = "UZ <26 bez statusu studenta";
      zusSpolecznePrac = brutto * (0.0976 + 0.015);
      if (p.choroboweDobrowolne) {
        chorobowe = brutto * 0.0245;
        zusSpolecznePrac += chorobowe;
      }
      const podstZdrow = brutto - (brutto * (0.0976 + 0.015));
      zdrowotne = podstZdrow * 0.09;
      kup = brutto * 0.2;
      pit = 0;
      zusPracodawca = brutto * (0.0976 + 0.065 + 0.0167);
    } else {
      tytul = "UZ >=26";
      zusSpolecznePrac = brutto * (0.0976 + 0.015);
      if (p.choroboweDobrowolne) {
        chorobowe = brutto * 0.0245;
        zusSpolecznePrac += chorobowe;
      }
      const podstBezChor = brutto * (0.0976 + 0.015);
      const podstZdrow = brutto - podstBezChor;
      zdrowotne = podstZdrow * 0.09;
      kup = brutto * 0.2;
      const podstPit = Math.max(0, podstZdrow - zdrowotne - kup); // uproszczenie
      pit = Math.max(0, Math.round(podstPit * 0.12 - (p.pit2 || 0)));
      zusPracodawca = brutto * (0.0976 + 0.065 + 0.0167);
    }
  } else {
    // UoD
    tytul = "UoD — bez ZUS (chyba że z własnym pracodawcą — flaga osobna)";
    kup = brutto * 0.2;
    const podst = brutto - kup;
    pit = Math.max(0, Math.round(podst * 0.12));
  }

  const ppkPrac = p.ppk ? brutto * 0.02 : 0;
  const ppkFirma = p.ppk ? brutto * 0.015 : 0;
  const netto = brutto - zusSpolecznePrac - zdrowotne - pit - ppkPrac;
  const kosztPracodawcy = brutto + zusPracodawca + fp + fgsp + ppkFirma;

  return {
    rok,
    wiek: w,
    tytul,
    brutto: round2(brutto),
    zusSpolecznePrac: round2(zusSpolecznePrac),
    chorobowe: round2(chorobowe),
    zdrowotne: round2(zdrowotne),
    kup: round2(kup),
    pit: round2(pit),
    ppkPrac: round2(ppkPrac),
    ppkFirma: round2(ppkFirma),
    netto: round2(netto),
    zusPracodawca: round2(zusPracodawca),
    fp: round2(fp),
    fgsp: round2(fgsp),
    kosztPracodawcy: round2(kosztPracodawcy),
    mlody,
  };
}

function round2(n: number) {
  return Math.round(n * 100) / 100;
}
