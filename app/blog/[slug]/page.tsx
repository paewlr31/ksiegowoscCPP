import Link from "next/link";

export default async function Wpis({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return (
    <article className="mx-auto max-w-3xl px-4 py-12">
      <Link href="/blog" className="text-sm text-las underline">
        ← Blog
      </Link>
      <h1 className="mt-4 font-serif text-4xl">{slug.replace(/-/g, " ")}</h1>
      <p className="mt-6 text-mosiadz">
        Jesteśmy biurem rachunkowym. System ksiąg + magazyn jest darmowy. Funkcje AI (Llama) w chmurze — jeśli włączone — są płatne. Ten wpis to placeholder pod stockowe treści o księgowości sp. z o.o.
      </p>
    </article>
  );
}
