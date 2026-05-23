import crypto from "crypto";

const EMPTY_SHA256 = crypto.createHash("sha256").update("").digest("hex");

function canonicalizeQuery(searchParams) {
  const params =
    searchParams instanceof URLSearchParams
      ? Array.from(searchParams.entries())
      : Array.from(new URLSearchParams(searchParams || "").entries());
  return params
    .sort(([aKey, aVal], [bKey, bVal]) => {
      if (aKey === bKey) return aVal.localeCompare(bVal);
      return aKey.localeCompare(bKey);
    })
    .map(([key, value]) => {
      const enc = (s) =>
        encodeURIComponent(s).replace(/[!'()*]/g, (ch) =>
          "%" + ch.charCodeAt(0).toString(16).toUpperCase()
        );
      return enc(key) + "=" + enc(value);
    })
    .join("&");
}

function bodySha256(bodyString) {
  if (bodyString == null || bodyString === "") return EMPTY_SHA256;
  return crypto.createHash("sha256").update(bodyString, "utf8").digest("hex");
}

function buildCanonical({ method, pathname, searchParams, timestamp, nonce, bodyHash }) {
  return [
    String(method || "").toUpperCase(),
    pathname || "/",
    canonicalizeQuery(searchParams),
    String(timestamp || ""),
    String(nonce || ""),
    bodyHash || EMPTY_SHA256,
  ].join("\n");
}

export function signRequest({ secret, method, url, bodyString, timestamp, nonce }) {
  const u = new URL(url);
  const bodyHash = bodySha256(bodyString);
  const canonical = buildCanonical({
    method,
    pathname: u.pathname,
    searchParams: u.searchParams,
    timestamp,
    nonce,
    bodyHash,
  });
  const sig = crypto.createHmac("sha256", secret).update(canonical, "utf8").digest("hex");
  return { canonical, signature: "v1=" + sig };
}

export async function partnerFetch(method, pathnameAndQuery, { bodyString = "", headers: extra = {} } = {}) {
  const base = (process.env.NAMEAI_BASE_URL || "").replace(/\/$/, "");
  const url = pathnameAndQuery.startsWith("http") ? pathnameAndQuery : base + pathnameAndQuery;
  const ts = String(Math.floor(Date.now() / 1000));
  const nonce = crypto.randomUUID();
  const { signature } = signRequest({
    secret: process.env.NAMEAI_API_SECRET,
    method,
    url,
    bodyString: bodyString ?? "",
    timestamp: ts,
    nonce,
  });
  const headers = {
    "X-NameAI-Key-Id": process.env.NAMEAI_KEY_ID,
    "X-NameAI-Timestamp": ts,
    "X-NameAI-Nonce": nonce,
    "X-NameAI-Signature": signature,
    ...extra,
  };
  if (method === "GET" || method === "HEAD") {
    return fetch(url, { method, headers });
  }
  if (bodyString && bodyString.length > 0) {
    return fetch(url, {
      method,
      headers: { ...headers, "Content-Type": "application/json" },
      body: bodyString,
    });
  }
  return fetch(url, { method, headers });
}

export function verifyWebhookSignature(rawBody, receivedSig) {
  const secret = process.env.NAMEAI_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "hex");
  try {
    const receivedBuf = Buffer.from(receivedSig, "hex");
    if (expectedBuf.length !== receivedBuf.length) return false;
    return crypto.timingSafeEqual(expectedBuf, receivedBuf);
  } catch {
    return false;
  }
}

export function hashEmail(email) {
  return crypto
    .createHash("sha256")
    .update(email.trim().toLowerCase())
    .digest("hex");
}
