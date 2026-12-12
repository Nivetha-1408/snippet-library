import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function DELETE(_req, { params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) return NextResponse.json({ error: "Invalid id." }, { status: 400 });
  try {
    const removed = await (await db()).remove(Number(id));
    return removed ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Not found." }, { status: 404 });
  } catch (e) {
    return NextResponse.json({ error: "Could not delete the snippet." }, { status: 500 });
  }
}
