import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

export type Sql = NeonQueryFunction<false, false>;

export function adresBazy(): string | null {
  const surowy = process.env.DATABASE_URL?.trim();
  if (!surowy) return null;
  const url = surowy.replace(/^DATABASE_URL=/, "").replace(/&channel_binding=[^&]*/g, "");
  if (url.includes("USER:HASLO") || url.includes("ep-xxxx")) {
    throw new Error("Wklej prawdziwy connection string Neon (pooling) do DATABASE_URL.");
  }
  return url;
}

export function sqlKlient(): Sql | null {
  const url = adresBazy();
  if (!url) return null;
  return neon(url);
}

export function bazaWlaczona(): boolean {
  return Boolean(adresBazy());
}

export function jakoObiekt<T>(wartosc: unknown): T {
  if (typeof wartosc === "string") return JSON.parse(wartosc) as T;
  return wartosc as T;
}
