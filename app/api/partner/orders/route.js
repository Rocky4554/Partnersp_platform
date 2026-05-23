import { NextResponse } from "next/server";
import { partnerFetch } from "@/lib/partner";
import crypto from "crypto";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  const path = `/api/partner/v1/orders${qs ? "?" + qs : ""}`;
  try {
    const res = await partnerFetch("GET", path);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const idempotencyKey = "ord_" + crypto.randomUUID();
    const bodyString = JSON.stringify(body);
    const res = await partnerFetch("POST", "/api/partner/v1/orders", {
      bodyString,
      headers: { "Idempotency-Key": idempotencyKey },
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
