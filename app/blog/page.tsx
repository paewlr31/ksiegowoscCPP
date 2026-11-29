import Link from "next/link";

const POSTY = [
  {
    slug: "darmowy-system-spolki",
    tytul: "Darmowy system tylko pod spółki z o.o.",
    lead: "Bez uniwersalnego ERP-owego szumu — księgi, magazyn i JPK.",
  },
  {
    slug: "biuro-vs-self-service",
    tytul: "Biuro rachunkowe vs klikanie samemu",
    lead: "Aplikacja jest free. Spokój kupujesz w cenniku.",
  },
];

export default function Blog() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="font-serif text-4xl">Blog</h1>
      <ul className="mt-8 space-y-4">
        {POSTY.map((p) => (
          <li key={p.slug} className="rounded-2xl border border-linia p-5">
            <Link href={`/blog/${p.slug}`} className="font-medium text-las hover:underline">
              {p.tytul}
            </Link>
            <p className="mt-1 text-sm text-mosiadz">{p.lead}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
