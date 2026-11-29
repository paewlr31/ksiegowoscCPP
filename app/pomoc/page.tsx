import Link from "next/link";

const LINKI = [
  ["/ksiegi", "Księgi — dekrety i obrotówka"],
  ["/bank", "Bank — import MT940"],
  ["/kadry", "Kadry — macierz płac"],
  ["/magazyn", "Magazyn — PZ/WZ/RW/MM"],
  ["/podatki", "CIT estoński / WHT / OSS"],
  ["/kalendarz", "Kalendarz obowiązków"],
  ["/ksiegowy", "Panel księgowego"],
  ["/freelancer", "Freelancer"],
];

export default function Pomoc() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="font-serif text-4xl">Pomoc — jak używać systemu</h1>
      <p className="text-mosiadz">
        Pełna instrukcja: <code>DOKUMENTACJA.md</code>. Scenariusz testowy spółki (WWW + UZ student):{" "}
        <code>scenariuszDefault.md</code>.
      </p>
      <ol className="list-decimal space-y-3 pl-5 text-sm">
        <li>
          Wejdź na <Link href="/" className="text-las underline">stronę główną</Link> — biuro + darmowy system.
        </li>
        <li>
          <Link href="/rejestracja" className="text-las underline">Zarejestruj spółkę</Link> — powstaje konto prezesa.
        </li>
        <li>
          Uzupełnij <Link href="/panel/firma" className="text-las underline">dane spółki</Link>, potem FV / koszty / bank / magazyn.
        </li>
        <li>
          W <Link href="/panel/zespol" className="text-las underline">Zespole</Link> dodaj księgowego / magazyniera.
        </li>
        <li>Wysyłka urzędowa dopiero po credentials + przycisk Wyślij.</li>
        <li>
          Admin: <code>admin@ksiegowosc.local</code> / <code>Admin123!</code>
        </li>
      </ol>
      <div>
        <p className="font-medium">Szybkie skróty modułów</p>
        <ul className="mt-2 space-y-1 text-sm">
          {LINKI.map(([h, t]) => (
            <li key={h}>
              <Link href={h} className="text-las underline">
                {t}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <Link href="/panel" className="inline-block rounded-lg bg-las px-4 py-2 text-white">
        Do pulpitu
      </Link>
    </div>
  );
}
