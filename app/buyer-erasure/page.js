"use client";
import { useState } from "react";

export default function BuyerErasurePage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const hash = email ? hashEmailClient(email) : "";

  function hashEmailClient(e) {
    // Client-side SHA256 not available natively — show placeholder
    return `sha256(${e.trim().toLowerCase()})`;
  }

  async function handleDelete(e) {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      // Send raw email — server will hash it
      const res = await fetch(`/api/partner/buyers/${encodeURIComponent(email.trim().toLowerCase())}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) { setError(json.error || JSON.stringify(json)); return; }
      setResult(json);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }

  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-2">Buyer Erasure</h1>
      <p className="text-slate-500 text-sm mb-6">
        GDPR/privacy right-to-erasure. Deletes buyer data from Name.ai. Requires SHA-256 hash of normalized email.
      </p>

      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
        <div className="text-amber-800 font-semibold text-sm">⚠ Destructive operation</div>
        <p className="text-amber-700 text-xs mt-1">This permanently removes buyer data associated with the email from Name.ai.</p>
      </div>

      <form onSubmit={handleDelete} className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Buyer Email</label>
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="buyer@example.com"
            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
          />
          {email && (
            <div className="mt-2 text-xs text-slate-400 font-mono bg-slate-50 rounded p-2 break-all">
              Will be sent as: DELETE /api/partner/v1/buyers/&lt;sha256({email.trim().toLowerCase()})&gt;
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm font-mono">{error}</div>
        )}
        {result && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-green-700 text-sm">
            <div className="font-semibold">Erasure request submitted</div>
            <pre className="text-xs mt-1">{JSON.stringify(result, null, 2)}</pre>
          </div>
        )}

        <button
          type="submit"
          disabled={loading || !email}
          className="w-full py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed text-sm"
        >
          {loading ? "Deleting…" : "Delete Buyer Data"}
        </button>
      </form>

      <div className="mt-6 bg-slate-50 border border-slate-200 rounded-xl p-4">
        <div className="text-xs font-semibold text-slate-500 uppercase mb-2">How it works</div>
        <div className="text-xs text-slate-500 space-y-1">
          <div>1. Email is normalized: trimmed + lowercased</div>
          <div>2. SHA-256 hash computed (server-side)</div>
          <div>3. DELETE /api/partner/v1/buyers/{"<hash>"} called with HMAC auth</div>
          <div>4. Requires <code className="bg-slate-100 px-1 rounded">buy</code> permission on the credential</div>
        </div>
      </div>
    </div>
  );
}
