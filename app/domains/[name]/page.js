"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

function fmt(val) {
  if (val == null) return "—";
  const num = typeof val === "number" && val > 10000 ? val / 100 : val;
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(num);
}

export default function DomainDetailPage() {
  const { name } = useParams();
  const router = useRouter();
  const domain = decodeURIComponent(name);

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [buying, setBuying] = useState(false);
  const [buyError, setBuyError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [buyer, setBuyer] = useState({ name: "", email: "", country: "US" });

  useEffect(() => {
    fetch(`/api/partner/domains/${encodeURIComponent(domain)}`)
      .then((r) => r.json())
      .then((d) => { setDetail(d); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [domain]);

  async function handleBuy(e) {
    e.preventDefault();
    setBuying(true);
    setBuyError(null);
    try {
      const priceRaw = detail?.bin_price ?? detail?.price;
      // bin_price is in dollars from the feed; orders expect cents
      const expected_price = priceRaw > 10000 ? priceRaw : Math.round(priceRaw * 100);
      const origin = window.location.origin;
      const body = {
        domain,
        expected_price,
        currency: "USD",
        buyer: { email: buyer.email, name: buyer.name, country: buyer.country },
        return_url: `${origin}/checkout/success`,
        cancel_url: `${origin}/checkout/cancel`,
      };
      const res = await fetch("/api/partner/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setBuyError(data.error || JSON.stringify(data));
        return;
      }
      const publicId = data.public_id || data.order_id;
      // Update return/cancel URLs with real order ID
      if (data.checkout_url) {
        window.location.href = data.checkout_url;
      } else {
        router.push(`/orders/${publicId}`);
      }
    } catch (e) {
      setBuyError(e.message);
    } finally {
      setBuying(false);
    }
  }

  if (loading) return (
    <div className="flex items-center gap-2 text-slate-500 py-20 justify-center">
      <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
      Loading domain…
    </div>
  );

  if (error) return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="bg-red-50 border border-red-200 rounded-xl p-5">
        <div className="font-semibold text-red-700">Failed to load domain</div>
        <div className="text-red-600 text-sm mt-1 font-mono">{error}</div>
      </div>
    </div>
  );

  const price = detail?.bin_price != null
    ? fmt(detail.bin_price)
    : detail?.price != null
    ? fmt(detail.price)
    : "Contact for price";

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link href="/" className="text-sm text-indigo-600 hover:underline">← Back to Marketplace</Link>

      <div className="mt-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 break-all">{domain}</h1>
            {detail?.tld && <div className="text-sm text-slate-400 mt-1">.{detail.tld} domain</div>}
          </div>
          <span className={`text-sm px-3 py-1 rounded-full font-medium ${
            detail?.status === "available" ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-600"
          }`}>
            {detail?.status || "unknown"}
          </span>
        </div>

        <div className="mt-6 text-4xl font-bold text-slate-800">{price}</div>
        <div className="text-sm text-slate-400 mt-1">Buy-it-now price (USD)</div>

        {/* Domain details */}
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
          {detail?.currency && <div><span className="text-slate-400">Currency</span><div className="font-medium">{detail.currency}</div></div>}
          {detail?.updatedAt && <div><span className="text-slate-400">Last Updated</span><div className="font-medium">{new Date(detail.updatedAt).toLocaleString()}</div></div>}
          {detail?.transfer_method && <div><span className="text-slate-400">Transfer Method</span><div className="font-medium">{detail.transfer_method}</div></div>}
        </div>

        {/* Raw detail */}
        <details className="mt-4 bg-slate-50 rounded-lg p-3">
          <summary className="text-xs font-mono cursor-pointer text-slate-500">Raw domain data</summary>
          <pre className="text-xs mt-2 overflow-auto max-h-48 text-slate-700">{JSON.stringify(detail, null, 2)}</pre>
        </details>

        {/* Buy section */}
        {detail?.status === "available" || detail?.status == null ? (
          <div className="mt-6">
            {!showForm ? (
              <button
                onClick={() => setShowForm(true)}
                className="w-full py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
              >
                Buy Now — {price}
              </button>
            ) : (
              <form onSubmit={handleBuy} className="bg-indigo-50 border border-indigo-100 rounded-xl p-5 space-y-4">
                <h2 className="font-semibold text-slate-800">Buyer Information</h2>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                  <input
                    required
                    type="text"
                    value={buyer.name}
                    onChange={(e) => setBuyer({ ...buyer, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                  <input
                    required
                    type="email"
                    value={buyer.email}
                    onChange={(e) => setBuyer({ ...buyer, email: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="jane@example.com"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Country</label>
                  <select
                    value={buyer.country}
                    onChange={(e) => setBuyer({ ...buyer, country: e.target.value })}
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="US">United States</option>
                    <option value="GB">United Kingdom</option>
                    <option value="CA">Canada</option>
                    <option value="AU">Australia</option>
                    <option value="DE">Germany</option>
                    <option value="FR">France</option>
                    <option value="IN">India</option>
                    <option value="SG">Singapore</option>
                    <option value="AE">UAE</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>

                {buyError && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-red-700 text-sm font-mono">
                    {buyError}
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    type="submit"
                    disabled={buying}
                    className="flex-1 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {buying ? "Creating order…" : `Proceed to Checkout — ${price}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-3 border border-slate-300 rounded-xl text-sm text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                </div>
                <p className="text-xs text-slate-400">You'll be redirected to Stripe to complete payment. Domain transfer begins after payment confirmation.</p>
              </form>
            )}
          </div>
        ) : (
          <div className="mt-6 bg-slate-50 rounded-xl p-4 text-slate-500 text-sm text-center">
            This domain is not available for purchase
          </div>
        )}
      </div>
    </div>
  );
}
