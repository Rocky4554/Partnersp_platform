"use client";
import Link from "next/link";

export default function CheckoutSuccessPage() {
  return (
    <div className="p-6 max-w-xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center">
      <div className="text-6xl mb-4">✅</div>
      <h1 className="text-2xl font-bold text-green-700">Payment Successful!</h1>
      <p className="text-slate-500 mt-2 text-sm">
        Your payment has been received. Name.ai will now begin the domain transfer process.
      </p>
      <p className="text-slate-400 text-xs mt-1">
        You&apos;ll receive webhook notifications as the transfer progresses. Check your orders for the latest status.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/orders"
          className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
        >
          View Orders
        </Link>
        <Link
          href="/"
          className="px-5 py-2 border border-slate-200 rounded-lg text-sm text-slate-600 hover:bg-slate-50"
        >
          Back to Marketplace
        </Link>
      </div>
    </div>
  );
}
