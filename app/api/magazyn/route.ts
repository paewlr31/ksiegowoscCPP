import { NextResponse } from "next/server";
import { wymagajKontekstu } from "@/lib/api-guard";
import {
  dodajProdukt,
  listaDokumentow,
  listaProduktow,
  przyjmijPZ,
  stany,
  wydajWZ,
} from "@/lib/warehouse";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const ctx = await wymagajKontekstu("warehouse.read");
    if (!ctx.ok) return ctx.response;
    const [products, stock, docs] = await Promise.all([
      listaProduktow(ctx.companyId),
      stany(ctx.companyId),
      listaDokumentow(ctx.companyId),
    ]);
    return NextResponse.json({ products, stock, docs });
  } catch (e) {
    return NextResponse.json({ blad: e instanceof Error ? e.message : "Błąd" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const ctx = await wymagajKontekstu("warehouse.write");
    if (!ctx.ok) return ctx.response;
    const body = await req.json();
    const akcja = String(body.akcja || "");

    if (akcja === "produkt") {
      const id = await dodajProdukt(ctx.companyId, String(body.sku), String(body.name), String(body.unit || "szt"));
      return NextResponse.json({ ok: true, id });
    }
    if (akcja === "PZ") {
      const r = await przyjmijPZ(ctx.companyId, String(body.productId), Number(body.qty), Number(body.unitCost));
      return NextResponse.json({ ok: true, ...r });
    }
    if (akcja === "WZ") {
      const r = await wydajWZ(ctx.companyId, String(body.productId), Number(body.qty));
      return NextResponse.json({ ok: true, ...r });
    }
    return NextResponse.json({ blad: "Nieznana akcja" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ blad: e instanceof Error ? e.message : "Błąd" }, { status: 400 });
  }
}
