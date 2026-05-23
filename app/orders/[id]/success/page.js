"use client";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function OrderSuccessPage() {
  const { id } = useParams();
  return (
    <div className="p-6 max-w-xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="text-6xl mb-4">✅</div>
      <h1 className="text-2xl font-bold text-green-700">Payment Successful!</h1>
      <p className="text-slate-500 mt-2 text-sm">
        Your payment has been received. NameAI will now begin the domain transfer process.
      </p>
      <p className="text-slate-400 text-xs mt-1">
        You&apos;ll receive webhook notifications as the transfer progresses.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href={`/orders/${encodeURIComponent(id)}`} className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
          View Order
        </Link>
        <Link href="/orders" className="px-5 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50">
          All Orders
        </Link>
      </div>
    </div>
  );
}
