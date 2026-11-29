"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const MARKETING = ["/", "/cennik", "/kalkulator", "/kontakt", "/blog", "/logowanie", "/rejestracja", "/pomoc"];

type Me = {
  zalogowany: boolean;
  sesja?: {
    name: string;
    email: string;
    platformRole: string;
    companyId: string | null;
    companyPublicId: string | null;
    companyName: string | null;
    companyRole: string | null;
  };
  uprawnienia?: string[];
  companies?: { company_id: string; company_name: string; public_id: string; role: string }[];
};

function linkiDla(uprawnienia: string[] = [], platformRole?: string) {
  const ma = (u: string) => platformRole === "platform_admin" || uprawnienia.includes(u);
  const out: { href: string; etykieta: string }[] = [];
  out.push({ href: "/panel", etykieta: "Pulpit" });
  if (ma("company.settings")) out.push({ href: "/panel/firma", etykieta: "Dane spółki" });
  if (ma("invoices.read")) out.push({ href: "/faktury", etykieta: "Faktury" });
  if (ma("ledger.read")) {
    out.push({ href: "/koszty", etykieta: "Koszty" });
    out.push({ href: "/ksiegi", etykieta: "Księgi" });
    out.push({ href: "/rozrachunki", etykieta: "Rozrachunki" });
    out.push({ href: "/kontrahenci", etykieta: "Kontrahenci/AML" });
    out.push({ href: "/bank", etykieta: "Bank" });
    out.push({ href: "/kasa", etykieta: "Kasa" });
    out.push({ href: "/ocr", etykieta: "OCR" });
    out.push({ href: "/srodki-trwale", etykieta: "Środki trwałe" });
    out.push({ href: "/finansowanie", etykieta: "Finansowanie" });
    out.push({ href: "/inwestycje", etykieta: "Inwestycje" });
    out.push({ href: "/sprawozdania", etykieta: "Sprawozdania" });
    out.push({ href: "/raport", etykieta: "Raport" });
    out.push({ href: "/kalendarz", etykieta: "Kalendarz" });
  }
  if (ma("vat.jpk")) out.push({ href: "/vat", etykieta: "VAT i JPK" });
  if (ma("cit")) {
    out.push({ href: "/cit", etykieta: "CIT" });
    out.push({ href: "/podatki", etykieta: "E-CIT/WHT/OSS" });
    out.push({ href: "/dywidendy", etykieta: "Dywidendy" });
  }
  if (ma("payroll")) out.push({ href: "/kadry", etykieta: "Kadry/płace" });
  if (ma("warehouse.read")) out.push({ href: "/magazyn", etykieta: "Magazyn" });
  if (ma("freelancer.self") || ma("invoices.write")) out.push({ href: "/freelancer", etykieta: "Freelancer" });
  if (ma("accountant.panel")) out.push({ href: "/ksiegowy", etykieta: "Panel księgowego" });
  if (ma("company.invite") || ma("platform.admin")) out.push({ href: "/panel/zespol", etykieta: "Zespół / role" });
  if (ma("platform.admin")) out.push({ href: "/panel/admin", etykieta: "Admin platformy" });
  out.push({ href: "/obowiazki", etykieta: "Obowiązki MF" });
  out.push({ href: "/klucze", etykieta: "Klucze / bramki" });
  out.push({ href: "/pomoc", etykieta: "Pomoc" });
  return out;
}

function MarketingShell({ children }: { children: React.ReactNode }) {
  const [otwarte, setOtwarte] = useState(false);
  const sciezka = usePathname();
  useEffect(() => setOtwarte(false), [sciezka]);
  const nav = [
    { href: "/", etykieta: "Biuro rachunkowe" },
    { href: "/cennik", etykieta: "Cennik" },
    { href: "/kalkulator", etykieta: "Kalkulator" },
    { href: "/kontakt", etykieta: "Kontakt" },
    { href: "/blog", etykieta: "Blog" },
    { href: "/logowanie", etykieta: "Zaloguj" },
    { href: "/rejestracja", etykieta: "Załóż konto" },
  ];
  return (
    <div className="min-h-screen bg-white text-atrament">
      <header className="sticky top-0 z-20 border-b border-linia bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <button type="button" className="grid h-10 w-10 place-items-center rounded-lg border border-linia md:hidden" onClick={() => setOtwarte(true)} aria-label="Menu">
            <span className="flex w-4 flex-col gap-1">
              <span className="h-0.5 bg-atrament" />
              <span className="h-0.5 bg-atrament" />
              <span className="h-0.5 w-3 bg-atrament" />
            </span>
          </button>
          <Link href="/" className="font-serif text-2xl text-las">
            Biuro &amp; Księgi
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className={`rounded-lg px-3 py-2 text-sm ${sciezka === n.href ? "bg-las text-white" : "hover:bg-karta"}`}>
                {n.etykieta}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      {otwarte && <button type="button" className="fixed inset-0 z-30 bg-atrament/30 md:hidden" onClick={() => setOtwarte(false)} aria-label="Zamknij" />}
      <nav className={`fixed left-0 top-0 z-40 flex h-full w-72 flex-col gap-1 border-r border-linia bg-white p-5 transition-transform md:hidden ${otwarte ? "translate-x-0" : "-translate-x-full"}`}>
        <p className="mb-4 font-serif text-2xl text-las">Menu</p>
        {nav.map((n) => (
          <Link key={n.href} href={n.href} className="rounded-lg px-3 py-2 text-sm hover:bg-karta">
            {n.etykieta}
          </Link>
        ))}
      </nav>
      <main>{children}</main>
      <footer className="mt-16 border-t border-linia bg-karta">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-mosiadz">
          <p className="font-medium text-atrament">Jesteśmy biurem rachunkowym.</p>
          <p className="mt-1">System księgowy + magazyn jest za darmo — korzystasz na własną odpowiedzialność. Księgowość „pod klucz” to nasza płatna usługa.</p>
        </div>
      </footer>
    </div>
  );
}

function AppShell({ children }: { children: React.ReactNode }) {
  const sciezka = usePathname();
  const router = useRouter();
  const [otwarte, setOtwarte] = useState(false);
  const [me, setMe] = useState<Me | null>(null);

  useEffect(() => setOtwarte(false), [sciezka]);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d: Me) => {
        setMe(d);
        if (!d.zalogowany) router.replace("/logowanie?next=" + encodeURIComponent(sciezka));
      })
      .catch(() => router.replace("/logowanie"));
  }, [router, sciezka]);

  const linki = useMemo(() => linkiDla(me?.uprawnienia, me?.sesja?.platformRole), [me]);

  async function wyloguj() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
  }

  async function przelacz(companyId: string) {
    await fetch("/api/auth/switch-company", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyId }),
    });
    window.location.reload();
  }

  if (!me?.zalogowany) {
    return <div className="grid min-h-screen place-items-center text-mosiadz">Logowanie…</div>;
  }

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-linia bg-white/95 px-4 py-3 backdrop-blur">
        <button type="button" aria-label="Menu" onClick={() => setOtwarte(true)} className="grid h-10 w-10 place-items-center rounded-lg border border-linia bg-karta">
          <span className="flex w-4 flex-col gap-1">
            <span className="h-0.5 bg-atrament" />
            <span className="h-0.5 bg-atrament" />
            <span className="h-0.5 w-3 bg-atrament" />
          </span>
        </button>
        <div className="min-w-0 flex-1">
          <p className="font-serif text-xl leading-none text-las">Biuro &amp; Księgi</p>
          <p className="truncate text-xs text-mosiadz">
            {me.sesja?.companyName || "Brak spółki"} · {me.sesja?.companyRole || me.sesja?.platformRole}
            {me.sesja?.companyPublicId ? ` · ${me.sesja.companyPublicId}` : ""}
          </p>
        </div>
        <button type="button" onClick={wyloguj} className="rounded-lg border border-linia px-3 py-2 text-sm hover:bg-karta">
          Wyloguj
        </button>
      </header>

      {otwarte && <button type="button" aria-label="Zamknij menu" className="fixed inset-0 z-30 bg-atrament/30" onClick={() => setOtwarte(false)} />}

      <nav className={`fixed left-0 top-0 z-40 flex h-full w-72 flex-col border-r border-linia bg-white p-5 transition-transform ${otwarte ? "translate-x-0" : "-translate-x-full"}`}>
        <p className="font-serif text-2xl text-las">Menu</p>
        <p className="mb-4 text-sm text-mosiadz">{me.sesja?.name}</p>
        {(me.companies?.length || 0) > 1 && (
          <label className="mb-4 block text-xs text-mosiadz">
            Spółka
            <select
              className="mt-1 w-full rounded-lg border border-linia px-2 py-2 text-sm"
              value={me.sesja?.companyId || ""}
              onChange={(e) => przelacz(e.target.value)}
            >
              {me.companies!.map((c) => (
                <option key={c.company_id} value={c.company_id}>
                  {c.company_name} ({c.role})
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="flex flex-col gap-1 overflow-y-auto">
          {linki.map((link) => {
            const aktywny = sciezka === link.href || sciezka.startsWith(link.href + "/");
            return (
              <Link key={link.href} href={link.href} className={`rounded-lg px-3 py-2 text-sm ${aktywny ? "bg-las text-white" : "hover:bg-karta"}`}>
                {link.etykieta}
              </Link>
            );
          })}
        </div>
      </nav>

      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const sciezka = usePathname();
  const marketing = MARKETING.includes(sciezka) || sciezka.startsWith("/blog/");
  if (marketing) return <MarketingShell>{children}</MarketingShell>;
  return <AppShell>{children}</AppShell>;
}
