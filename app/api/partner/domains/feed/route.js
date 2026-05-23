import { NextResponse } from "next/server";
import { partnerFetch } from "@/lib/partner";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  const path = `/api/partner/v1/domains/feed${qs ? "?" + qs : ""}`;
  try {
    const res = await partnerFetch("GET", path);
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
