import type { BankTx } from "../company-store";
import { v4 as uuid } from "uuid";

/** Minimalny parser MT940 — linie :61: i :86: */
export function parseMt940(text: string): BankTx[] {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: BankTx[] = [];
  let pending: Partial<BankTx> | null = null;

  for (const line of lines) {
    if (line.startsWith(":61:")) {
      if (pending?.data && pending.kwota != null) {
        out.push({
          id: uuid(),
          data: pending.data,
          opis: pending.opis || "",
          kwota: pending.kwota,
          raw: pending.raw,
        });
      }
      // YYMMDD...
      const m = line.match(/^:61:(\d{6})(\d{4})?([CD])([A-Z]?)(\d+,\d{0,2})/);
      if (m) {
        const yy = m[1].slice(0, 2);
        const mm = m[1].slice(2, 4);
        const dd = m[1].slice(4, 6);
        const year = Number(yy) > 70 ? `19${yy}` : `20${yy}`;
        const sign = m[3] === "D" ? -1 : 1;
        const amount = Number(m[5].replace(",", ".")) * sign;
        pending = {
          data: `${year}-${mm}-${dd}`,
          kwota: amount,
          opis: "",
          raw: line,
        };
      } else {
        pending = { data: new Date().toISOString().slice(0, 10), kwota: 0, opis: line, raw: line };
      }
    } else if (line.startsWith(":86:") && pending) {
      pending.opis = (pending.opis ? pending.opis + " " : "") + line.slice(4);
    } else if (pending && !line.startsWith(":") && line.trim()) {
      pending.opis = (pending.opis ? pending.opis + " " : "") + line.trim();
    }
  }
  if (pending?.data && pending.kwota != null) {
    out.push({
      id: uuid(),
      data: pending.data,
      opis: pending.opis || "",
      kwota: pending.kwota,
      raw: pending.raw,
    });
  }
  return out;
}

/** Prosty import CSV: data;opis;kwota */
export function parseBankCsv(text: string): BankTx[] {
  return text
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .filter((l) => !/^data[;,\t]/i.test(l))
    .map((l) => {
      const parts = l.split(/[;,\t]/);
      const data = parts[0]?.trim() || "";
      const opis = parts[1]?.trim() || "";
      const kwota = Number((parts[2] || "0").replace(/\s/g, "").replace(",", "."));
      return { id: uuid(), data, opis, kwota };
    })
    .filter((t) => t.data && !Number.isNaN(t.kwota));
}
