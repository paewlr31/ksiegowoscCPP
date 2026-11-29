"use client";

import Link from "next/link";
import { useState } from "react";

const OPINIE = [
  { kto: "Anna, prezes sp. z o.o.", tekst: "Wrzucam faktury i wyciągi — resztą zajmuje się księgowa. Wreszcie mam spokój." },
  { kto: "Marek, e-commerce", tekst: "Magazyn FIFO + księgi w jednym miejscu. Kontrola nie przychodzi do mieszkania." },
  { kto: "Ola, freelencerka", tekst: "Proste rozliczenie i jasna prowizja. Dostaję jasne info do PIT." },
];

export default function Landing() {
  const [idx, setIdx] = useState(0);
  return (
    <div>
      <section className="relative overflow-hidden border-b border-linia">
        <div
          className="absolute inset-0 opacity-[0.55]"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 80% 60% at 70% 20%, #93c5fd 0%, transparent 55%), radial-gradient(ellipse 50% 40% at 10% 80%, #dbeafe 0%, transparent 50%), linear-gradient(180deg, #eff6ff 0%, #ffffff 70%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%232563eb' fill-opacity='0.35'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center md:py-20">
          <div>
            <p className="font-serif text-5xl leading-none text-las md:text-6xl">Biuro &amp; Księgi</p>
            <h1 className="mt-5 font-serif text-3xl leading-tight text-atrament md:text-4xl">Księgowość spółek z o.o. bez chaosu formalności</h1>
            <p className="mt-4 text-lg text-mosiadz">
              Główna oferta to nasza obsługa księgowa. System do ksiąg i magazynu jest <strong className="text-atrament">za darmo</strong> — każdy może założyć konto i działać na własną odpowiedzialność.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/kontakt" className="rounded-lg bg-las px-5 py-3 text-sm font-medium text-white shadow-kartka hover:bg-lasciemny">
                Zostaw telefon — oddzwonimy
              </Link>
              <Link href="/rejestracja" className="rounded-lg border border-las bg-white px-5 py-3 text-sm font-medium text-las hover:bg-karta">
                Załóż darmowe konto
              </Link>
            </div>
            <p className="mt-4 text-sm text-mosiadz">Ogranicz formalności o 90% i zyskaj do 8 h/m-c — gdy prowadzimy Twoją spółkę.</p>
            <p className="mt-2 text-xs text-mosiadz">
              Scenariusz testowy (CIT 9% / VAT 23% / UZ student): plik <code className="rounded bg-white px-1">scenariuszDefault.md</code>
            </p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-linia bg-white shadow-kartka">
            <div className="relative flex h-64 items-end bg-gradient-to-br from-[#2563eb] via-[#3b82f6] to-[#93c5fd] p-6 md:h-80">
              <div className="absolute right-6 top-6 h-24 w-24 rounded-full border-4 border-white/30" />
              <div className="absolute right-16 top-16 h-12 w-12 rounded-full bg-white/20" />
              <p className="relative rounded-xl bg-white p-4 text-sm text-atrament shadow-sm">
                KSeF, JPK, ZUS i pełne księgi — biuro zajmuje się papierologią, Ty wgrywasz dokumenty.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-serif text-3xl">Twoje bonusy w pakiecie księgowym</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            ["Pomoc w założeniu firmy", "Księgowa przeprowadzi Cię krok po kroku przez spółkę z o.o."],
            ["Bez stresu o kontrole", "Możesz wskazać adres biura jako miejsce przechowywania dokumentów."],
            ["Szybki kontakt", "Pisz / dzwoń — nie czekasz tygodniami na maila."],
          ].map(([t, d]) => (
            <article key={t} className="rounded-2xl border border-linia bg-karta p-5 shadow-sm">
              <h3 className="font-medium text-atrament">{t}</h3>
              <p className="mt-2 text-sm text-mosiadz">{d}</p>
            </article>
          ))}
        </div>
        <p className="mt-8 max-w-3xl text-mosiadz">
          Ważne zmiany prawa? Damy znać. Informacje o KSeF i obowiązkach są wbudowane w kalendarz obowiązków w aplikacji — a przy płatnej obsłudze pilnuje ich księgowy.
        </p>
      </section>

      <section className="border-y border-linia bg-karta">
        <div className="mx-auto max-w-6xl px-4 py-14">
          <h2 className="font-serif text-3xl">Opinie</h2>
          <div className="mt-6 rounded-2xl border border-linia bg-white p-6 shadow-kartka">
            <p className="text-lg text-atrament">„{OPINIE[idx].tekst}”</p>
            <p className="mt-3 text-sm text-mosiadz">— {OPINIE[idx].kto}</p>
            <div className="mt-4 flex gap-2">
              {OPINIE.map((_, i) => (
                <button key={i} type="button" aria-label={`Opinia ${i + 1}`} onClick={() => setIdx(i)} className={`h-2.5 w-2.5 rounded-full ${i === idx ? "bg-las" : "bg-linia"}`} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="font-serif text-3xl">Darmowy system vs biuro</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <article className="rounded-2xl border border-linia p-6">
            <h3 className="font-medium">Darmowa aplikacja</h3>
            <p className="mt-2 text-sm text-mosiadz">
              Faktury, koszty, VAT/JPK (generowanie), magazyn FIFO, role w spółce. Wysyłka urzędowa tylko po podpięciu Twoich credentials i świadomym „Wyślij”.
            </p>
            <Link href="/rejestracja" className="mt-4 inline-block text-sm font-medium text-las">
              Załóż konto spółki →
            </Link>
          </article>
          <article className="rounded-2xl border border-las/30 bg-karta p-6 shadow-kartka">
            <h3 className="font-medium">Płatne biuro rachunkowe</h3>
            <p className="mt-2 text-sm text-mosiadz">
              Pakiety od 249 zł netto. Ty wgrywasz faktury i wyciągi — my prowadzimy księgi. Zostaw telefon, oddzwonimy.
            </p>
            <Link href="/cennik" className="mt-4 inline-block text-sm font-medium text-las">
              Zobacz cennik →
            </Link>
          </article>
        </div>
      </section>
    </div>
  );
}
