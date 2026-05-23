"use client";
import { useState, useEffect } from "react";

export default function WebhooksPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayload, setSelectedPayload] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/webhook");
      const json = await res.json();
      setEvents(json.events || []);
    } catch {}
    finally { setLoading(false); }
  }

  useEffect(() => { load(); const t = setInterval(load, 5000); return () => clearInterval(t); }, []);

  const webhookUrl = typeof window !== "undefined"
    ? `${window.location.origin}/api/webhook`
    : "http://localhost:3000/api/webhook";

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inbound Webhooks</h1>
          <p className="text-slate-500 text-sm mt-1">Webhook events received from Name.ai (auto-refreshes every 5s)</p>
        </div>
        <button onClick={load} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
          Refresh
        </button>
      </div>

      {/* Webhook URL */}
      <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 mb-6">
        <div className="text-xs font-semibold text-indigo-700 uppercase tracking-wide mb-1">Your Webhook Endpoint</div>
        <div className="font-mono text-sm text-indigo-900 break-all">{webhookUrl}</div>
        <p className="text-indigo-600 text-xs mt-2">
          Configure this URL in the Name.ai partner dashboard as your webhook_url. Signature is verified using NAMEAI_WEBHOOK_SECRET.
        </p>
      </div>

      {loading && events.length === 0 && (
        <div className="flex items-center gap-2 text-slate-500 py-12 justify-center">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Waiting for webhooks…
        </div>
      )}

      {events.length === 0 && !loading && (
        <div className="text-center py-16 text-slate-400">
          <div className="text-4xl mb-3">🔔</div>
          <div className="text-lg font-medium">No webhooks received yet</div>
          <p className="text-sm mt-1">Configure the endpoint above in Name.ai, then trigger a payment to see events here.</p>
        </div>
      )}

      {events.length > 0 && (
        <div className="space-y-3">
          <div className="text-xs text-slate-400 mb-2">{events.length} event{events.length !== 1 ? "s" : ""} received (in-memory, resets on server restart)</div>
          {events.map((evt, i) => (
            <div key={evt.id || i} className={`bg-white border rounded-xl p-4 ${evt.verified ? "border-green-200" : "border-red-200"}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      evt.verified ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                    }`}>
                      {evt.verified ? "✓ Verified" : "✗ Bad Signature"}
                    </span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
                      {evt.eventType}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{evt.id}</span>
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{new Date(evt.receivedAt).toLocaleString()}</div>
                  {evt.payload?.data?.order_id && (
                    <div className="text-xs text-slate-500 mt-1">Order: {evt.payload.data.order_id}</div>
                  )}
                  {evt.payload?.data?.domain && (
                    <div className="text-xs text-slate-500 mt-1">Domain: {evt.payload.data.domain}</div>
                  )}
                </div>
                <button
                  onClick={() => setSelectedPayload(selectedPayload?.id === evt.id ? null : evt)}
                  className="text-xs text-indigo-600 hover:underline shrink-0"
                >
                  {selectedPayload?.id === evt.id ? "Hide" : "Show payload"}
                </button>
              </div>

              {selectedPayload?.id === evt.id && (
                <div className="mt-3 bg-slate-800 text-slate-100 rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-slate-400">Payload</span>
                    <button
                      onClick={() => navigator.clipboard.writeText(JSON.stringify(evt.payload, null, 2))}
                      className="text-xs text-indigo-400 hover:text-indigo-300"
                    >
                      Copy
                    </button>
                  </div>
                  <pre className="text-xs overflow-auto max-h-48">{JSON.stringify(evt.payload, null, 2)}</pre>
                  <div className="mt-2 text-xs text-slate-500">
                    <span className="text-slate-400">Signature: </span>
                    <span className="font-mono break-all">{evt.signature}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
