import { NextResponse } from "next/server";
import { usunCookieSesji } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  await usunCookieSesji();
  return NextResponse.json({ ok: true });
}
