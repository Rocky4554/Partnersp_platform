"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const STATUS_STYLES = {
  PAYMENT_PENDING: "bg-blue-100 text-blue-700",
  PAID: "bg-emerald-100 text-emerald-700",
  TRANSFER_IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  TRANSFER_PENDING_SELLER: "bg-amber-100 text-amber-700",
  TRANSFER_COMPLETED: "bg-green-100 text-green-800",
  SETTLED: "bg-green-100 text-green-900",
  REFUNDED: "bg-red-100 text-red-700",
  DISPUTED: "bg-red-200 text-red-800",
  EXPIRED: "bg-slate-100 text-slate-500",
  CANCELED: "bg-slate-100 text-slate-500",
};

function fmt(cents) {
  if (cents == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between gap-4 py-2 border-b border-slate-100 last:border-0">
      <span className="text-slate-400 text-sm">{label}</span>
      <span className="text-slate-800 text-sm font-medium text-right break-all">{value || "—"}</span>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const orderId = decodeURIComponent(id);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmMsg, setConfirmMsg] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/partner/orders/${encodeURIComponent(orderId)}`);
      const json = await res.json();
      if (!res.ok) { setError(json.error || JSON.stringify(json)); return; }
      setOrder(json);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, [orderId]);

  const status = order?.status || "UNKNOWN";

  if (loading) return (
    <div className="flex items-center gap-2 text-slate-500 py-20 justify-center">
      <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      Loading order…
    </div>
  );

  if (error) return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link href="/orders" className="text-sm text-indigo-600 hover:underline">← Orders</Link>
      <div className="mt-4 bg-red-50 border border-red-200 rounded-xl p-5">
        <div className="font-semibold text-red-700">Failed to load order</div>
        <div className="text-red-600 text-sm mt-1 font-mono">{error}</div>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link href="/orders" className="text-sm text-indigo-600 hover:underline">← Orders</Link>

      <div className="mt-4 flex items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 font-mono">{orderId}</h1>
          <div className="text-slate-500 text-sm mt-0.5">{order?.domain || "Domain order"}</div>
        </div>
        <span className={`text-sm px-3 py-1 rounded-full font-medium ${STATUS_STYLES[status] || "bg-slate-100 text-slate-600"}`}>
          {status}
        </span>
      </div>

      <div className="mt-6 grid gap-4">
        {/* Payment */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-700 mb-3 text-sm uppercase tracking-wide">Payment</h2>
          <Row label="Amount" value={fmt(order?.sale_price || order?.amount)} />
          <Row label="Currency" value={order?.currency} />
          <Row label="Stripe Session" value={order?.stripe_session_id} />
          <Row label="Stripe Payment Intent" value={order?.stripe_pi_id} />
          <Row label="Checkout URL" value={
            order?.checkout_url ? (
              <a href={order.checkout_url} target="_blank" rel="noopener noreferrer" className="text-indigo-600 hover:underline text-xs break-all">
                {order.checkout_url}
              </a>
            ) : null
          } />
        </div>

        {/* Transfer */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-700 mb-3 text-sm uppercase tracking-wide">Transfer</h2>
          <Row label="Transfer Method" value={order?.transfer_method} />
          <Row label="Transfer Started" value={order?.transfer_started_at ? new Date(order.transfer_started_at).toLocaleString() : null} />
          <Row label="Transfer Completed" value={order?.transfer_completed_at ? new Date(order.transfer_completed_at).toLocaleString() : null} />
          <Row label="Estimated Delivery" value={order?.estimated_delivery} />
        </div>

        {/* Buyer */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-700 mb-3 text-sm uppercase tracking-wide">Buyer</h2>
          <Row label="Email" value={order?.buyer_email} />
          <Row label="Country" value={order?.buyer_country} />
          <Row label="Partner Buyer ID" value={order?.buyer_id} />
        </div>

        {/* Financials */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-700 mb-3 text-sm uppercase tracking-wide">Settlement</h2>
          <Row label="Marketplace Fee" value={fmt(order?.marketplace_fee)} />
          <Row label="Partner Commission" value={fmt(order?.partner_commission)} />
          <Row label="Seller Payout" value={fmt(order?.seller_payout)} />
          <Row label="Settled At" value={order?.settled_at ? new Date(order.settled_at).toLocaleString() : null} />
        </div>

        {/* Timestamps */}
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <h2 className="font-semibold text-slate-700 mb-3 text-sm uppercase tracking-wide">Timeline</h2>
          <Row label="Created" value={order?.created_at ? new Date(order.created_at).toLocaleString() : null} />
          <Row label="Updated" value={order?.updated_at ? new Date(order.updated_at).toLocaleString() : null} />
          <Row label="Lock Expires" value={order?.lock_expires_at ? new Date(order.lock_expires_at).toLocaleString() : null} />
        </div>

        {/* Confirm receipt */}
        {(status === "TRANSFER_IN_PROGRESS" || status === "TRANSFER_PENDING_SELLER") && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
            <h2 className="font-semibold text-amber-800 mb-2">Confirm Domain Receipt</h2>
            <p className="text-amber-700 text-sm mb-3">Advisory only — does not accelerate settlement in MVP.</p>
            {confirmMsg && <div className="text-sm text-green-700 bg-green-50 rounded-lg p-2 mb-3">{confirmMsg}</div>}
            <button
              disabled={confirming}
              onClick={async () => {
                setConfirming(true);
                try {
                  const res = await fetch(`/api/partner/orders/${encodeURIComponent(orderId)}/confirm-receipt`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ confirmed: true, buyer_note: "Domain shows in my account" }),
                  });
                  const d = await res.json();
                  setConfirmMsg(res.ok ? "Receipt confirmed." : JSON.stringify(d));
                } catch (e) { setConfirmMsg(e.message); }
                finally { setConfirming(false); }
              }}
              className="px-4 py-2 bg-amber-600 text-white rounded-lg text-sm hover:bg-amber-700 disabled:opacity-60"
            >
              {confirming ? "Confirming…" : "I received the domain"}
            </button>
          </div>
        )}

        {/* Checkout URL action */}
        {order?.checkout_url && status === "PAYMENT_PENDING" && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5">
            <h2 className="font-semibold text-blue-800 mb-2">Complete Payment</h2>
            <p className="text-blue-700 text-sm mb-3">Payment is pending. Click below to go to Stripe checkout.</p>
            <a
              href={order.checkout_url}
              className="inline-block px-5 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Go to Stripe Checkout →
            </a>
          </div>
        )}

        {/* Raw */}
        <details className="bg-slate-800 text-slate-100 rounded-xl p-4">
          <summary className="text-xs font-mono cursor-pointer text-slate-300">Raw Order Data</summary>
          <pre className="text-xs mt-2 overflow-auto max-h-64">{JSON.stringify(order, null, 2)}</pre>
        </details>
      </div>
    </div>
  );
}
