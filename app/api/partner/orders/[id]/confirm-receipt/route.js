import { NextResponse } from "next/server";
import { partnerFetch } from "@/lib/partner";
import crypto from "crypto";

export async function POST(request, { params }) {
  const { id } = await params;
  const encoded = encodeURIComponent(id);
  try {
    const body = await request.json();
    const bodyString = JSON.stringify(body);
    const idempotencyKey = crypto.randomUUID();
    const res = await partnerFetch(
      "POST",
      `/api/partner/v1/orders/${encoded}/confirm-receipt`,
      { bodyString, headers: { "Idempotency-Key": idempotencyKey } }
    );
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
