"use client";
import { useState, useEffect, useCallback } from "react";
import Link from "next/link";

const STATUS_COLORS = {
  available: "bg-green-100 text-green-800",
  sold: "bg-slate-100 text-slate-600",
  pending: "bg-amber-100 text-amber-800",
};

function fmt(cents) {
  if (cents == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(
    cents / 100
  );
}

function fmtDollars(dollars) {
  if (dollars == null) return "—";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(dollars);
}

export default function DomainsPage() {
  const [domains, setDomains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [limit] = useState(20);
  const [sort, setSort] = useState("price_asc");
  const [rawResponse, setRawResponse] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(search ? { search } : {}),
        sort,
      });
      const res = await fetch(`/api/partner/domains/feed?${qs}`);
      const json = await res.json();
      setRawResponse(json);
      if (!res.ok) {
        setError(json.error || JSON.stringify(json));
        setDomains([]);
      } else {
        setDomains(json.data || json.domains || json.results || []);
        setTotal(json.total || json.count || 0);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search, sort]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Domain Marketplace</h1>
        <p className="text-slate-500 mt-1 text-sm">Fetched live from Name.ai partner feed via HMAC-signed API</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input
          type="text"
          placeholder="Search domains…"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={sort}
          onChange={(e) => { setSort(e.target.value); setPage(1); }}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="price_asc">Price: Low → High</option>
          <option value="price_desc">Price: High → Low</option>
          <option value="name_asc">Name: A → Z</option>
          <option value="created_desc">Newest first</option>
        </select>
        <button
          onClick={load}
          className="px-4 py-2 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
        >
          Refresh
        </button>
      </div>

      {loading && (
        <div className="flex items-center gap-2 text-slate-500 py-12 justify-center">
          <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          Loading domains…
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <div className="font-semibold text-red-700 text-sm">Error fetching domains</div>
          <div className="text-red-600 text-sm mt-1 font-mono">{error}</div>
          {rawResponse && (
            <details className="mt-2">
              <summary className="text-xs text-red-500 cursor-pointer">Raw response</summary>
              <pre className="text-xs mt-1 overflow-auto">{JSON.stringify(rawResponse, null, 2)}</pre>
            </details>
          )}
        </div>
      )}

      {!loading && !error && domains.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <div className="text-4xl mb-3">🌐</div>
          <div className="text-lg font-medium">No domains found</div>
          <p className="text-sm mt-1">Check your .env.local credentials and make sure the Name.ai server is running.</p>
        </div>
      )}

      {domains.length > 0 && (
        <>
          <div className="text-xs text-slate-400 mb-3">{total > 0 ? `${total} domains total` : `${domains.length} domains`}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {domains.map((d) => {
              const domain = d.domain || d.name;
              const price = d.bin_price != null ? fmtDollars(d.bin_price) : d.price != null ? fmt(d.price) : "—";
              const status = d.status || "available";
              const tld = d.tld || domain?.split(".").pop();
              return (
                <div key={domain} className="bg-white border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold text-slate-900 text-base break-all">{domain}</div>
                      {tld && <div className="text-xs text-slate-400 mt-0.5">.{tld}</div>}
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ${STATUS_COLORS[status] || "bg-slate-100 text-slate-600"}`}>
                      {status}
                    </span>
                  </div>
                  <div className="text-2xl font-bold text-slate-800">{price}</div>
                  {d.updatedAt && (
                    <div className="text-xs text-slate-400">Updated {new Date(d.updatedAt).toLocaleDateString()}</div>
                  )}
                  <Link
                    href={`/domains/${encodeURIComponent(domain)}`}
                    className="mt-auto block text-center text-sm font-medium bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg py-2 transition-colors"
                  >
                    View & Buy →
                  </Link>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          <div className="flex items-center gap-3 mt-6 justify-center">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-4 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ← Prev
            </button>
            <span className="text-sm text-slate-500">Page {page}</span>
            <button
              disabled={domains.length < limit}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 text-sm rounded-lg border border-slate-200 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next →
            </button>
          </div>
        </>
      )}

      {/* Raw response toggle */}
      {rawResponse && !loading && (
        <details className="mt-8 bg-slate-800 text-slate-100 rounded-xl p-4">
          <summary className="text-xs font-mono cursor-pointer text-slate-300">Raw API Response</summary>
          <pre className="text-xs mt-2 overflow-auto max-h-64">{JSON.stringify(rawResponse, null, 2)}</pre>
        </details>
      )}
    </div>
  );
}
