"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const STATUS_STYLES = {
  PAYMENT_PENDING: "bg-blue-100 text-blue-700",
  PAID: "bg-emerald-100 text-emerald-700",
  TRANSFER_IN_PROGRESS: "bg-indigo-100 text-indigo-700",
  TRANSFER_PENDING_SELLER: "bg-amber-100 text-amber-700",
  TRANSFER_COMPLETED: "bg-green-100 text-green-800",
  SETTLED: "bg-green-100 text-green-900 font-semibold",
  REFUNDED: "bg-red-100 text-red-700",
  DISPUTED: "bg-red-200 text-red-800",
  EXPIRED: "bg-slate-100 text-slate-500",
  CANCELED: "bg-slate-100 text-slate-500",
  DRAFT: "bg-slate-100 text-slate-600",
};

function fmt(cents) {
  if (cents == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [raw, setRaw] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/partner/orders");
      const json = await res.json();
      setRaw(json);
      if (!res.ok) { setError(json.error || JSON.stringify(json)); setOrders([]); return; }
      setOrders(json.data || json.orders || json.results || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Orders</h1>
          <p className="text-slate-500 text-sm mt-1">All partner orders from Name.ai</p>
        </div>
        <button onClick={load} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
          Refresh
        </button>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-slate-500 py-12 justify-center">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Loading orders…
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
          <div className="font-semibold text-red-700 text-sm">Error</div>
          <div className="text-red-600 text-sm font-mono mt-1">{error}</div>
        </div>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <div className="text-4xl mb-3">📦</div>
          <div className="text-lg font-medium">No orders yet</div>
          <p className="text-sm mt-1">Buy a domain from the <Link href="/" className="text-indigo-500 hover:underline">marketplace</Link> to create your first order.</p>
        </div>
      )}

      {orders.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Order ID</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Domain</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Created</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((order) => {
                const id = order.public_id || order.id;
                const status = order.status || "UNKNOWN";
                return (
                  <tr key={id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">{id}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{order.domain || "—"}</td>
                    <td className="px-4 py-3 text-slate-700">{fmt(order.sale_price || order.amount)}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status] || "bg-slate-100 text-slate-600"}`}>
                        {status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-400 text-xs">
                      {order.created_at ? new Date(order.created_at).toLocaleString() : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/orders/${encodeURIComponent(id)}`} className="text-indigo-600 hover:underline text-xs">
                        View →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {raw && !loading && (
        <details className="mt-6 bg-slate-800 text-slate-100 rounded-xl p-4">
          <summary className="text-xs font-mono cursor-pointer text-slate-300">Raw API Response</summary>
          <pre className="text-xs mt-2 overflow-auto max-h-64">{JSON.stringify(raw, null, 2)}</pre>
        </details>
      )}
    </div>
  );
}
