/** Role platformy i spółki — zgodnie z wymagania.txt M01 */

export type RolaPlatformy = "platform_admin" | "user";

export type RolaSpolki =
  | "prezes"
  | "ksiegowy"
  | "magazynier"
  | "freelancer";

export type SesjaKontekst = {
  userId: string;
  email: string;
  name: string;
  platformRole: RolaPlatformy;
  companyId: string | null;
  companyPublicId: string | null;
  companyName: string | null;
  companyRole: RolaSpolki | null;
};

/** Co wolno w kontekście aktywnej spółki (lub całej platformy dla admina). */
export type Uprawnienie =
  | "platform.admin"
  | "company.manage"
  | "company.invite"
  | "company.settings"
  | "docs.upload"
  | "docs.approve"
  | "invoices.write"
  | "invoices.read"
  | "ledger.write"
  | "ledger.read"
  | "vat.jpk"
  | "cit"
  | "payroll"
  | "warehouse.write"
  | "warehouse.read"
  | "freelancer.self"
  | "accountant.panel";

const PREZES: Uprawnienie[] = [
  "company.manage",
  "company.invite",
  "company.settings",
  "docs.upload",
  "docs.approve",
  "invoices.write",
  "invoices.read",
  "ledger.write",
  "ledger.read",
  "vat.jpk",
  "cit",
  "payroll",
  "warehouse.write",
  "warehouse.read",
];

const KSIEGOWY: Uprawnienie[] = [
  "docs.upload",
  "docs.approve",
  "invoices.write",
  "invoices.read",
  "ledger.write",
  "ledger.read",
  "vat.jpk",
  "cit",
  "payroll",
  "warehouse.read",
  "accountant.panel",
];

const MAGAZYNIER: Uprawnienie[] = [
  "warehouse.write",
  "warehouse.read",
  "invoices.write",
  "invoices.read",
  "docs.upload",
];

const FREELANCER: Uprawnienie[] = ["freelancer.self", "invoices.write", "invoices.read"];

export function uprawnieniaDla(ctx: SesjaKontekst): Set<Uprawnienie> {
  const set = new Set<Uprawnienie>();
  if (ctx.platformRole === "platform_admin") {
    set.add("platform.admin");
    for (const u of PREZES) set.add(u);
    set.add("accountant.panel");
    return set;
  }
  switch (ctx.companyRole) {
    case "prezes":
      PREZES.forEach((u) => set.add(u));
      break;
    case "ksiegowy":
      KSIEGOWY.forEach((u) => set.add(u));
      break;
    case "magazynier":
      MAGAZYNIER.forEach((u) => set.add(u));
      break;
    case "freelancer":
      FREELANCER.forEach((u) => set.add(u));
      break;
  }
  return set;
}

export function ma(ctx: SesjaKontekst, u: Uprawnienie): boolean {
  return uprawnieniaDla(ctx).has(u);
}

/** Kto może zaprosić jaką rolę do spółki. */
export function mozeZaprosic(ctx: SesjaKontekst, docelowa: RolaSpolki): boolean {
  if (ctx.platformRole === "platform_admin") return true;
  if (ctx.companyRole === "prezes") {
    return docelowa === "ksiegowy" || docelowa === "magazynier";
  }
  return false;
}

export const OPIS_ROL: Record<RolaSpolki, string> = {
  prezes: "Prezes — wszystko w swojej spółce; tworzony automatycznie przy rejestracji spółki",
  ksiegowy: "Księgowy — księgi, VAT/JPK, CIT, płace; bez usuwania spółki",
  magazynier: "Magazynier — stany, PZ/WZ/RW/MM; bez CIT/JPK",
  freelancer: "Freelancer — własne faktury / rozliczenia z biurem",
};
