import "server-only";

/**
 * Minimal Firebase server helpers over plain HTTPS + WebCrypto, for routes that must run on
 * Cloudflare Workers. (firebase-admin's Firestore module fails to load there: "Code generation
 * from strings disallowed".) Uses the same service-account secret as src/lib/firebase/admin.ts.
 */

type ServiceAccount = { project_id: string; client_email: string; private_key: string };

function serviceAccount(): ServiceAccount {
  const raw =
    process.env.FIREBASE_SERVICE_ACCOUNT?.trim() ||
    (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64 ? atob(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64.trim()) : "");
  if (!raw) throw new RestError(503, "The server isn't configured for the portal yet.");
  return JSON.parse(raw) as ServiceAccount;
}

export class RestError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

const b64url = (data: ArrayBuffer | Uint8Array | string) => {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));

// ------------------------------------------------------------------ Google access token (service account)

let cachedToken: { token: string; exp: number } | null = null;

async function accessToken() {
  if (cachedToken && cachedToken.exp > Date.now() + 60_000) return cachedToken.token;
  const sa = serviceAccount();
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), (c) => c.charCodeAt(0)), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const unsigned = `${b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${b64url(
    JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }),
  )}`;
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${b64url(sig)}` }),
  });
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) throw new RestError(503, "Couldn't authenticate with Firebase.");
  cachedToken = { token: data.access_token, exp: Date.now() + (data.expires_in ?? 3600) * 1000 };
  return data.access_token;
}

// ------------------------------------------------------------------ ID token verification

let jwks: { keys: (JsonWebKey & { kid: string })[]; exp: number } | null = null;

async function signingKeys() {
  if (jwks && jwks.exp > Date.now()) return jwks.keys;
  const res = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
  const maxAge = Number(res.headers.get("cache-control")?.match(/max-age=(\d+)/)?.[1] ?? 3600);
  jwks = { keys: ((await res.json()) as { keys: (JsonWebKey & { kid: string })[] }).keys, exp: Date.now() + maxAge * 1000 };
  return jwks.keys;
}

/** Verifies a Firebase Auth ID token and returns its uid. */
export async function verifyIdToken(token: string) {
  const projectId = serviceAccount().project_id;
  const [h, p, s] = token.split(".");
  if (!h || !p || !s) throw new RestError(401, "Please sign in again.");
  let header: { alg: string; kid: string };
  let claims: { aud: string; iss: string; sub: string; exp: number; iat: number };
  try {
    header = JSON.parse(new TextDecoder().decode(fromB64url(h)));
    claims = JSON.parse(new TextDecoder().decode(fromB64url(p)));
  } catch {
    throw new RestError(401, "Please sign in again.");
  }
  const jwk = (await signingKeys()).find((k) => k.kid === header.kid);
  if (header.alg !== "RS256" || !jwk) throw new RestError(401, "Your session has expired. Please sign in again.");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, fromB64url(s), new TextEncoder().encode(`${h}.${p}`));
  const now = Date.now() / 1000;
  if (!ok || claims.aud !== projectId || claims.iss !== `https://securetoken.google.com/${projectId}` || !claims.sub || claims.exp < now || claims.iat > now + 300) {
    throw new RestError(401, "Your session has expired. Please sign in again.");
  }
  return claims.sub;
}

// ------------------------------------------------------------------ Firestore REST

type FsValue = Record<string, unknown>;
const enc = (v: unknown): FsValue => {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (typeof v === "boolean") return { booleanValue: v };
  if (typeof v === "number") return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === "string") return { stringValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  return { mapValue: { fields: Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, enc(x)])) } };
};
const dec = (v: FsValue): unknown => {
  if ("nullValue" in v) return null;
  if ("booleanValue" in v) return v.booleanValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("stringValue" in v) return v.stringValue;
  if ("arrayValue" in v) return ((v.arrayValue as { values?: FsValue[] }).values ?? []).map(dec);
  if ("mapValue" in v) return decFields((v.mapValue as { fields?: Record<string, FsValue> }).fields ?? {});
  return null;
};
const decFields = (f: Record<string, FsValue>) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, dec(v)]));

const base = () => `https://firestore.googleapis.com/v1/projects/${serviceAccount().project_id}/databases/(default)/documents`;

async function fs(path: string, init: RequestInit = {}) {
  return fetch(`${base()}${path}`, { ...init, headers: { authorization: `Bearer ${await accessToken()}`, "content-type": "application/json" } });
}

export async function getDoc(path: string): Promise<Record<string, unknown> | null> {
  const res = await fs(`/${path}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new RestError(502, `Firestore read failed (${res.status}).`);
  return decFields(((await res.json()) as { fields?: Record<string, FsValue> }).fields ?? {});
}

export async function addDoc(collection: string, data: Record<string, unknown>) {
  const res = await fs(`/${collection}`, { method: "POST", body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])) }) });
  if (!res.ok) throw new RestError(502, `Firestore write failed (${res.status}).`);
}

/** Newest documents of a collection by a timestamp field (single-field index only). */
export async function latest(collection: string, field: string, limit: number) {
  const res = await fs(":runQuery", {
    method: "POST",
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: collection }], orderBy: [{ field: { fieldPath: field }, direction: "DESCENDING" }], limit } }),
  });
  if (!res.ok) throw new RestError(502, `Firestore query failed (${res.status}).`);
  const rows = (await res.json()) as { document?: { name: string; fields?: Record<string, FsValue> } }[];
  return rows.filter((r) => r.document).map((r) => ({ id: r.document!.name.split("/").pop()!, ...decFields(r.document!.fields ?? {}) }));
}

/** The caller's uid if they are an active portal admin (Authorization: Bearer <Firebase ID token>). */
export async function requireAdmin(request: Request) {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) throw new RestError(401, "Please sign in again.");
  const uid = await verifyIdToken(token);
  const profile = await getDoc(`users/${uid}`);
  if (!profile || profile.active !== true || profile.role !== "admin") throw new RestError(403, "You don't have permission to do that.");
  return { uid, name: String(profile.name ?? "") };
}

export function restErrorResponse(error: unknown) {
  if (error instanceof RestError) return Response.json({ error: error.message }, { status: error.status });
  console.error("[portal products]", error);
  return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 });
}
