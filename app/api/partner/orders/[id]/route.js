import { NextResponse } from "next/server";
import { partnerFetch } from "@/lib/partner";

export async function GET(request, { params }) {
  const { id } = await params;
  const encoded = encodeURIComponent(id);
  try {
    const res = await partnerFetch("GET", `/api/partner/v1/orders/${encoded}`);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
