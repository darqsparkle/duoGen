import { FieldValue } from "firebase-admin/firestore";
import { adminDb, errorResponse, HttpError, requireRole } from "@/lib/firebase/admin";
import { isProduct, type ProductId } from "@/lib/portal/products";

/**
 * Admin-only proxy from the portal to each product's platform API.
 * The browser never sees the product secrets: they are server secrets on the duogen Worker
 *   MEDQUEUE_PLATFORM_SECRET  (= PLATFORM_API_SECRET on the medqueue Worker)
 *   VAHAN_PLATFORM_SECRET     (= PLATFORM_API_SECRET on the vahan-os Worker)
 * Every change is written to the Firestore `productAudit` collection with who made it and the
 * payment note, so manual payments leave a trail. `GET …/audit` reads it back.
 */

const TARGETS: Record<ProductId, { url: string; secret: string; paths: RegExp }> = {
  medqueue: {
    url: process.env.MEDQUEUE_PLATFORM_URL || "https://medqueue.duogen.in",
    secret: "MEDQUEUE_PLATFORM_SECRET",
    paths: /^(overview|hospitals(\/[0-9a-f-]{36})?)$/i,
  },
  "vahan-os": {
    url: process.env.VAHAN_PLATFORM_URL || "https://vahan-os.duogen.in",
    secret: "VAHAN_PLATFORM_SECRET",
    paths: /^(overview|garages(\/[0-9a-f-]{36})?|notifications(\/read)?|tickets(\/[0-9a-f-]{36})?)$/i,
  },
};

type Ctx = { params: Promise<{ product: string; path: string[] }> };

async function target(ctx: Ctx) {
  const { product, path } = await ctx.params;
  if (!isProduct(product)) throw new HttpError(404, "Unknown product.");
  return { product, path: path.join("/"), t: TARGETS[product] };
}

async function forward(product: ProductId, path: string, method: "GET" | "POST", search: string, body?: unknown) {
  const t = TARGETS[product];
  if (!t.paths.test(path)) throw new HttpError(404, "Not found.");
  const secret = process.env[t.secret];
  if (!secret) throw new HttpError(503, `${t.secret} is not set on the server.`);
  const res = await fetch(`${t.url}/api/platform/${path}${search}`, {
    method,
    headers: { authorization: `Bearer ${secret}`, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({ error: `The ${product} server answered ${res.status}.` }));
  return Response.json(data, { status: res.status, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: Request, ctx: Ctx) {
  try {
    await requireRole(request, ["admin"]);
    const { product, path } = await target(ctx);
    if (path === "audit") {
      const snap = await adminDb().collection("productAudit").orderBy("at", "desc").limit(300).get();
      const accountId = new URL(request.url).searchParams.get("account");
      return Response.json(
        snap.docs
          .map((d) => ({ id: d.id, ...d.data(), at: d.get("at")?.toDate?.().toISOString() ?? null }))
          .filter((e) => (e as { product?: string }).product === product && (!accountId || (e as { accountId?: string }).accountId === accountId))
          .slice(0, 100),
      );
    }
    return await forward(product, path, "GET", new URL(request.url).search);
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(request: Request, ctx: Ctx) {
  try {
    const { uid } = await requireRole(request, ["admin"]);
    const { product, path } = await target(ctx);
    const body = ((await request.json().catch(() => null)) ?? {}) as {
      patch?: Record<string, unknown>; summary?: string; note?: string; accountName?: string; [k: string]: unknown;
    };
    // Account changes come wrapped with a summary and note for the audit log; other posts pass through.
    const isAccountChange = /^(hospitals|garages)\//.test(path);
    const payload = isAccountChange ? body.patch ?? {} : body;
    const res = await forward(product, path, "POST", "", payload);
    if (res.ok && (isAccountChange || path.startsWith("tickets/"))) {
      const profile = (await adminDb().collection("users").doc(uid).get()).data();
      await adminDb()
        .collection("productAudit")
        .add({
          product,
          accountId: path.split("/")[1] ?? "",
          accountName: String(body.accountName ?? "").slice(0, 120),
          summary: String(body.summary ?? (isAccountChange ? "Account updated" : "Ticket reply")).slice(0, 300),
          note: String(body.note ?? "").slice(0, 500),
          patch: isAccountChange ? payload : {},
          by: uid,
          byName: profile?.name ?? "",
          at: FieldValue.serverTimestamp(),
        })
        .catch((e) => console.error("[product audit]", e));
    }
    return res;
  } catch (error) {
    return errorResponse(error);
  }
}
