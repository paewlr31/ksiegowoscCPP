import type { Obowiazek } from "../company-store";
import { v4 as uuid } from "uuid";

function ostatniDzienRoboczy(yyyyMmDd: string): string {
  const d = new Date(yyyyMmDd + "T12:00:00");
  while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

function ymd(y: number, m: number, day: number) {
  const mm = String(m).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

/** Generuje obowiązki miesięczne / roczne (M16). */
export function generujObowiazki(rok: number, miesiac: number, opts?: { citEstonski?: boolean; oss?: boolean; placowy?: boolean }): Obowiazek[] {
  const next = miesiac === 12 ? { y: rok + 1, m: 1 } : { y: rok, m: miesiac + 1 };
  const vatDo = ostatniDzienRoboczy(ymd(next.y, next.m, 25));
  const pitDo = ostatniDzienRoboczy(ymd(next.y, next.m, 20));
  const ppkDo = ostatniDzienRoboczy(ymd(next.y, next.m, 15));
  const out: Obowiazek[] = [
    {
      id: uuid(),
      tytul: `JPK_V7M / deklaracja VAT za ${rok}-${String(miesiac).padStart(2, "0")}`,
      gdzie: "e-Deklaracje / bramka JPK",
      doKiedy: vatDo,
      jak: "Wygeneruj w module VAT → sprawdź → wyślij gdy masz credentials (D2)",
      modul: "vat",
      status: "otwarte",
    },
    {
      id: uuid(),
      tytul: `Zaliczka PIT płatnika za ${rok}-${String(miesiac).padStart(2, "0")}`,
      gdzie: "Mikrorachunek podatkowy",
      doKiedy: pitDo,
      jak: "Przelew z listy płac / panel kadry",
      modul: "payroll",
      status: "otwarte",
    },
  ];

  if (!opts?.citEstonski) {
    out.push({
      id: uuid(),
      tytul: `Zaliczka CIT klasyczny (miesiąc ${miesiac})`,
      gdzie: "Mikrorachunek US",
      doKiedy: pitDo,
      jak: "Moduł CIT → wylicz zaliczkę",
      modul: "cit",
      status: "otwarte",
    });
  } else {
    out.push({
      id: uuid(),
      tytul: "CIT estoński — brak zaliczek CIT-8; pilnuj ukrytych zysków / dystrybucji",
      gdzie: "Moduł CIT estoński",
      doKiedy: vatDo,
      jak: "Sprawdź auta mieszane + dywidendy",
      modul: "cit",
      status: "otwarte",
    });
  }

  if (opts?.placowy !== false) {
    out.push({
      id: uuid(),
      tytul: "Składki ZUS (jeden przelew na NRS)",
      gdzie: "ZUS PUE / NRS",
      doKiedy: pitDo,
      jak: "Lista płac → paczka ZUS",
      modul: "payroll",
      status: "otwarte",
    });
    out.push({
      id: uuid(),
      tytul: "PPK — wpłaty",
      gdzie: "Instytucja finansowa PPK",
      doKiedy: ppkDo,
      jak: "Eksport XML/CSV z kadr",
      modul: "payroll",
      status: "otwarte",
    });
  }

  if (opts?.oss) {
    out.push({
      id: uuid(),
      tytul: "VAT OSS (VIU-DO) — ewidencja miesiąca",
      gdzie: "Portal OSS",
      doKiedy: vatDo,
      jak: "Moduł podatki → OSS",
      modul: "oss",
      status: "otwarte",
    });
  }

  if (miesiac === 1) {
    out.push({
      id: uuid(),
      tytul: "PIT-4R / PIT-8AR / PIT-11 (rocznie)",
      gdzie: "e-Deklaracje",
      doKiedy: ostatniDzienRoboczy(ymd(rok, 1, 31)),
      jak: "Kadry → deklaracje roczne",
      modul: "payroll",
      status: "otwarte",
    });
  }

  return out;
}
