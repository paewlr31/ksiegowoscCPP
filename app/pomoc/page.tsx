import Link from "next/link";

export default function Pomoc() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
      <h1 className="font-serif text-4xl">Pomoc — jak używać systemu</h1>
      <p className="text-mosiadz">Pełna instrukcja krok po kroku: plik <code>DOKUMENTACJA.md</code> w repozytorium. Skrót:</p>
      <ol className="list-decimal space-y-3 pl-5 text-sm">
        <li>
          Wejdź na <Link href="/" className="text-las underline">stronę główną</Link> — to biuro rachunkowe + info o darmowym systemie.
        </li>
        <li>
          <Link href="/rejestracja" className="text-las underline">Zarejestruj spółkę</Link> — powstaje konto prezesa automatycznie.
        </li>
        <li>
          W <Link href="/panel/zespol" className="text-las underline">Zespole</Link> dodaj księgowego / magazyniera (osobne loginy).
        </li>
        <li>Prezes: wgrywaj faktury i magazyn. Księgowy: VAT/JPK/CIT.</li>
        <li>Wysyłka urzędowa dopiero po credentials + przycisk Wyślij (nie cicho w tle).</li>
        <li>
          Admin: <code>admin@ksiegowosc.local</code> / <code>Admin123!</code>
        </li>
      </ol>
      <Link href="/panel" className="inline-block rounded-lg bg-las px-4 py-2 text-white">
        Do pulpitu
      </Link>
    </div>
  );
}
