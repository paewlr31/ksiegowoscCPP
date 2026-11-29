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
      <section className="relative overflow-hidden border-b border-linia bg-gradient-to-b from-[#eef5ff] to-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-medium uppercase tracking-wide text-las">Biuro rachunkowe</p>
            <h1 className="mt-3 font-serif text-4xl leading-tight text-atrament md:text-5xl">Księgowość spółek z o.o. bez chaosu formalności</h1>
            <p className="mt-4 text-lg text-mosiadz">
              Główna oferta to nasza obsługa księgowa. System do ksiąg i magazynu jest <strong className="text-atrament">za darmo</strong> — każdy może założyć konto i działać na własną odpowiedzialność.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/kontakt" className="rounded-lg bg-las px-5 py-3 text-sm font-medium text-white hover:bg-lasciemny">
                Zostaw telefon — oddzwonimy
              </Link>
              <Link href="/rejestracja" className="rounded-lg border border-las px-5 py-3 text-sm font-medium text-las hover:bg-karta">
                Załóż darmowe konto
              </Link>
            </div>
            <p className="mt-4 text-sm text-mosiadz">Ogranicz formalności o 90% i zyskaj do 8 h/m-c — gdy prowadzimy Twoją spółkę.</p>
          </div>
          <div className="overflow-hidden rounded-2xl border border-linia bg-white shadow-kartka">
            {/* stock-like placeholder */}
            <div className="flex h-64 items-end bg-gradient-to-br from-jasny/40 to-las/30 p-6 md:h-80">
              <p className="rounded-xl bg-white/90 p-4 text-sm text-atrament shadow-sm">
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
            <article key={t} className="rounded-2xl border border-linia bg-karta p-5">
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
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-linia p-6">
            <h3 className="text-lg font-medium">Darmowa aplikacja</h3>
            <p className="mt-2 text-sm text-mosiadz">Faktury, koszty, VAT/JPK (generowanie), magazyn FIFO, role w spółce. Wysyłka urzędowa tylko po podpięciu Twoich credentials i świadomym „Wyślij”.</p>
            <Link href="/rejestracja" className="mt-4 inline-block text-sm font-medium text-las underline">
              Załóż konto spółki
            </Link>
          </div>
          <div className="rounded-2xl border border-las bg-[#eff6ff] p-6">
            <h3 className="text-lg font-medium">Płatne biuro rachunkowe</h3>
            <p className="mt-2 text-sm text-mosiadz">Pakiety od 249 zł netto. Ty wgrywasz faktury i wyciągi — my prowadzimy księgi. Zostaw telefon, oddzwonimy.</p>
            <Link href="/cennik" className="mt-4 inline-block rounded-lg bg-las px-4 py-2 text-sm text-white">
              Zobacz cennik
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
