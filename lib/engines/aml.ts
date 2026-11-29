import { v4 as uuid } from "uuid";

export type AmlKrok = {
  krok: number;
  nazwa: string;
  status: "ok" | "ostrzezenie" | "blad" | "reczne";
  szczegoly: string;
};

export type AmlRaport = {
  id: string;
  nip: string;
  nazwa: string;
  utworzono: string;
  ryzyko: "niskie" | "srednie" | "wysokie";
  kroki: AmlKrok[];
};

/** KYC/AML 5 kroków — baseline lokalny (integracje rejestrów później). */
export function amlPoNip(nip: string, nazwa: string, rachunek?: string): AmlRaport {
  const clean = nip.replace(/\D/g, "");
  const kroki: AmlKrok[] = [
    {
      krok: 1,
      nazwa: "GUS / KRS / CEIDG / Biała Lista",
      status: clean.length === 10 ? "ok" : "blad",
      szczegoly: clean.length === 10 ? `NIP ${clean} — format OK (mock rejestrów)` : "Nieprawidłowy NIP",
    },
    {
      krok: 2,
      nazwa: "UBO / CRBR",
      status: "reczne",
      szczegoly: "Wgraj lub potwierdź beneficjentów rzeczywistych (CRBR) — wymaga weryfikacji ręcznej / API",
    },
    {
      krok: 3,
      nazwa: "Listy sankcyjne (OFAC/UE/ONZ/MSWiA)",
      status: "ok",
      szczegoly: "Brak trafienia w lokalnej liście mock (integracja M22 później)",
    },
    {
      krok: 4,
      nazwa: "Rachunek vs Biała Lista",
      status: rachunek && rachunek.replace(/\D/g, "").length >= 26 ? "ok" : "ostrzezenie",
      szczegoly: rachunek ? `Rachunek ${rachunek}` : "Brak rachunku — uzupełnij przed płatnością >15k",
    },
    {
      krok: 5,
      nazwa: "Ocena ryzyka i decyzja",
      status: "reczne",
      szczegoly: "Zatwierdź / odrzuć relację biznesową; zachowaj raport w archiwum AML",
    },
  ];

  let ryzyko: AmlRaport["ryzyko"] = "niskie";
  if (kroki.some((k) => k.status === "blad")) ryzyko = "wysokie";
  else if (kroki.some((k) => k.status === "ostrzezenie" || k.status === "reczne")) ryzyko = "srednie";

  return {
    id: uuid(),
    nip: clean,
    nazwa,
    utworzono: new Date().toISOString(),
    ryzyko,
    kroki,
  };
}
