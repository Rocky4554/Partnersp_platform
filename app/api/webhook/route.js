import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/partner";
import { addWebhookEvent, getWebhookEvents } from "@/lib/webhookStore";

export async function POST(request) {
  const rawBody = await request.text();
  const sig = request.headers.get("x-nameai-signature") || "";
  const eventType = request.headers.get("x-nameai-event") || "unknown";
  const timestamp = request.headers.get("x-nameai-timestamp") || "";

  const verified = verifyWebhookSignature(rawBody, sig);

  let payload = null;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    payload = { raw: rawBody };
  }

  addWebhookEvent({
    id: crypto.randomUUID(),
    receivedAt: new Date().toISOString(),
    eventType,
    timestamp,
    signature: sig,
    verified,
    payload,
  });

  if (!verified) {
    return NextResponse.json({ error: "invalid_signature" }, { status: 400 });
  }

  return NextResponse.json({ received: true }, { status: 200 });
}

export async function GET() {
  return NextResponse.json({ events: getWebhookEvents() });
}
