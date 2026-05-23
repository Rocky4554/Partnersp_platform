import { NextResponse } from "next/server";
import { partnerFetch, hashEmail } from "@/lib/partner";
import crypto from "crypto";

export async function DELETE(request, { params }) {
  const { hash } = await params;
  // Accept either raw email or pre-hashed 64-char hex
  const emailHash = hash.length === 64 && /^[0-9a-f]+$/.test(hash)
    ? hash
    : hashEmail(hash);
  try {
    const idempotencyKey = crypto.randomUUID();
    const res = await partnerFetch("DELETE", `/api/partner/v1/buyers/${emailHash}`, {
      headers: { "Idempotency-Key": idempotencyKey },
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
