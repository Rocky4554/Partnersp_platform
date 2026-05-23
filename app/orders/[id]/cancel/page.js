"use client";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function OrderCancelPage() {
  const { id } = useParams();
  return (
    <div className="p-6 max-w-xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="text-6xl mb-4">❌</div>
      <h1 className="text-2xl font-bold text-slate-700">Payment Cancelled</h1>
      <p className="text-slate-500 mt-2 text-sm">
        You cancelled the checkout. No payment was taken. The domain reservation may expire shortly.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href={`/orders/${encodeURIComponent(id)}`} className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
          View Order
        </Link>
        <Link href="/" className="px-5 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
          Back to Marketplace
        </Link>
      </div>
    </div>
  );
}
