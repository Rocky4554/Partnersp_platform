"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

const EVENT_COLORS = {
  "order.paid": "bg-emerald-100 text-emerald-700",
  "order.transfer_completed": "bg-green-100 text-green-800",
  "order.settled": "bg-green-200 text-green-900",
  "order.refunded": "bg-red-100 text-red-700",
  "order.disputed": "bg-red-200 text-red-800",
  "order.transfer_pending_seller": "bg-amber-100 text-amber-700",
  "order.transfer_in_progress": "bg-blue-100 text-blue-700",
  "payment_held": "bg-blue-100 text-blue-700",
  "transfer_completed": "bg-green-100 text-green-800",
};

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [raw, setRaw] = useState(null);
  const [since, setSince] = useState("");
  const [selectedPayload, setSelectedPayload] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const qs = since ? `?since=${encodeURIComponent(since)}` : "";
      const res = await fetch(`/api/partner/events${qs}`);
      const json = await res.json();
      setRaw(json);
      if (!res.ok) { setError(json.error || JSON.stringify(json)); setEvents([]); return; }
      setEvents(json.data || json.events || json.results || []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Event Log</h1>
          <p className="text-slate-500 text-sm mt-1">Webhook event history from Name.ai partner API</p>
        </div>
        <button onClick={load} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          Refresh
        </button>
      </div>

      <div className="flex gap-3 mb-5">
        <input
          type="text"
          placeholder="Since event ID (cursor)…"
          value={since}
          onChange={(e) => setSince(e.target.value)}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-72 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button onClick={() => { setEvents([]); load(); }} className="px-4 py-2 text-sm bg-slate-200 rounded-lg hover:bg-slate-300">
          Apply Cursor
        </button>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-slate-500 py-12 justify-center">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Loading events…
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4">
          <div className="font-semibold text-red-700 text-sm">Error</div>
          <div className="text-red-600 text-sm font-mono mt-1">{error}</div>
        </div>
      )}

      {!loading && !error && events.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <div className="text-4xl mb-3">⚡</div>
          <div className="text-lg font-medium">No events yet</div>
          <p className="text-sm mt-1">Events appear after orders are created and processed.</p>
        </div>
      )}

      {events.length > 0 && (
        <div className="space-y-3">
          {events.map((evt, i) => {
            const id = evt.id || evt.event_id;
            const type = evt.type || evt.event_type;
            const ts = evt.created_at || evt.timestamp;
            return (
              <div key={id || i} className="bg-white border border-slate-200 rounded-xl p-4 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${EVENT_COLORS[type] || "bg-slate-100 text-slate-600"}`}>
                      {type}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{id}</span>
                  </div>
                  {ts && <div className="text-xs text-slate-400 mt-1">{new Date(ts).toLocaleString()}</div>}
                  {evt.data?.order_id && (
                    <div className="text-xs text-slate-500 mt-1">
                      Order: <Link href={`/orders/${encodeURIComponent(evt.data.order_id)}`} className="text-indigo-500 hover:underline">{evt.data.order_id}</Link>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => setSelectedPayload(selectedPayload?.id === id ? null : { id, data: evt })}
                  className="text-xs text-indigo-600 hover:underline shrink-0"
                >
                  {selectedPayload?.id === id ? "Hide" : "Payload"}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {selectedPayload && (
        <div className="mt-4 bg-slate-800 text-slate-100 rounded-xl p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-mono text-slate-300">Event Payload</span>
            <button onClick={() => navigator.clipboard.writeText(JSON.stringify(selectedPayload.data, null, 2))} className="text-xs text-indigo-400 hover:text-indigo-300">
              Copy JSON
            </button>
          </div>
          <pre className="text-xs overflow-auto max-h-64">{JSON.stringify(selectedPayload.data, null, 2)}</pre>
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
