import { wczytajBaze } from "../magazyn";
import { patchModuly, type CompanyModules } from "../company-store";
import { dekretZFaktury, dekretZKosztu } from "./auto-dekret";

/** Przeksięguj wszystkie FV + koszty do KG (zastępuje stare auto-dekrety). */
export async function syncDekretyZDokumentow(companyId: string): Promise<{
  mod: CompanyModules;
  fv: number;
  koszty: number;
}> {
  const baza = await wczytajBaze(companyId);
  let fv = 0;
  let koszty = 0;
  const mod = await patchModuly(companyId, (m) => {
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
        koszty += 1;
      }
    }
  });
  return { mod, fv, koszty };
}
