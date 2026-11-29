/**
 * DuoGen SaaS products managed from the portal (Products section). Each product exposes a
 * platform API (`/api/platform/*`) that the portal server calls with a shared secret; this file
 * turns their answers into one shape so both products get the same controls.
 */

export const PRODUCTS = ["medqueue", "vahan-os"] as const;
export type ProductId = (typeof PRODUCTS)[number];

export const isProduct = (v: string): v is ProductId => (PRODUCTS as readonly string[]).includes(v);

type PlanOption = { id: string; label: string; price: number };

export const PRODUCT_INFO: Record<
  ProductId,
  { name: string; url: string; noun: string; plans: PlanOption[]; trialDays: number; afterTrial: string; suspendWord: string }
> = {
  medqueue: {
    name: "MedQueue",
    url: "https://medqueue.duogen.in",
    noun: "hospital",
    plans: [
      { id: "basic", label: "Basic (free, live OPD)", price: 0 },
      { id: "pro", label: "Pro (₹499 + GST/month)", price: 499 },
    ],
    trialDays: 14,
    afterTrial: "When the trial or paid period ends the hospital drops to Basic (free live OPD). Nothing is deleted.",
    suspendWord: "Suspend",
  },
  "vahan-os": {
    name: "Vahan OS",
    url: "https://vahan-os.duogen.in",
    noun: "garage",
    plans: [
      { id: "billing", label: "Billing (₹499 + GST/month)", price: 499 },
      { id: "billing_jobcard", label: "Billing + Jobcard (₹799 + GST/month)", price: 799 },
    ],
    trialDays: 14,
    afterTrial: "When the trial or paid period ends unpaid, the garage freezes (read-only) and is deleted 5 days later.",
    suspendWord: "Freeze",
  },
};

export type Status = "trial" | "paid" | "basic" | "trial_ended" | "overdue" | "suspended";

export const STATUS_LABEL: Record<Status, string> = {
  trial: "On trial",
  paid: "Paid",
  basic: "Free (Basic)",
  trial_ended: "Trial ended",
  overdue: "Payment overdue",
  suspended: "Suspended",
};

export type Member = { id: string; name: string | null; email: string; role: string; createdAt: string | null; lastSeen: string | null };

/** One customer account (a MedQueue hospital or a Vahan OS garage). */
export type Account = {
  id: string;
  product: ProductId;
  name: string;
  ownerName: string | null;
  email: string | null;
  phone: string | null;
  city: string | null;
  plan: string;
  status: Status;
  createdAt: string;
  trialEndsAt: string | null;
  paidUntil: string | null;
  /** When paid features stop (trial or paid period), null if not running. */
  accessEnds: string | null;
  deletesAt: string | null;
  suspended: boolean;
  suspendedAt: string | null;
  suspendedReason: string | null;
  users: number;
  seatLimit: number | null;
  usage: { label: string; value: number }[];
  lastActive: string | null;
  members?: Member[];
  extra?: { label: string; value: string }[];
};

type Raw = Record<string, unknown>;
const s = (v: unknown) => (typeof v === "string" && v !== "" ? v : null);
const n = (v: unknown) => Number(v ?? 0);
const finite = (v: unknown) => (s(v) && s(v) !== "infinity" ? (v as string) : null);

export function toAccount(product: ProductId, r: Raw): Account {
  if (product === "medqueue") {
    const raw = String(r.status);
    const status: Status =
      raw === "pro" ? "paid" : raw === "pro_expired" ? "overdue" : raw === "suspended" ? "suspended" : raw === "trial" ? "trial" : raw === "trial_ended" ? "trial_ended" : "basic";
    const members = Array.isArray(r.members)
      ? (r.members as Raw[]).map((m) => ({ id: String(m.user_id), name: s(m.name), email: String(m.email ?? ""), role: String(m.role), createdAt: s(m.created_at), lastSeen: s(m.last_sign_in_at) }))
      : undefined;
    return {
      id: String(r.id), product, name: String(r.name), ownerName: s(r.owner_name), email: s(r.owner_email), phone: null, city: null,
      plan: String(r.plan), status, createdAt: String(r.created_at),
      trialEndsAt: s(r.trial_ends_at), paidUntil: r.plan === "pro" ? s(r.plan_until) ?? "no end date" : null,
      accessEnds: finite(r.pro_ends), deletesAt: null,
      suspended: !!r.suspended_at, suspendedAt: s(r.suspended_at), suspendedReason: s(r.suspended_reason),
      users: n(r.users), seatLimit: null,
      usage: [{ label: "Doctors", value: n(r.doctors) }, { label: "Tokens (30 days)", value: n(r.tokens_30d) }, { label: "Tokens (all time)", value: n(r.tokens) }],
      lastActive: [s(r.last_token_at), s(r.last_sign_in_at)].filter(Boolean).sort().pop() ?? null,
      members,
      extra: [
        { label: "Account ID (slug)", value: String(r.slug ?? "") },
        { label: "Time zone", value: String(r.time_zone ?? "") },
        ...(Array.isArray(r.doctor_list) && r.doctor_list.length
          ? [{ label: "Doctors", value: (r.doctor_list as Raw[]).map((d) => `${d.name}${d.room ? ` (${d.room})` : ""}${d.active ? "" : " [hidden]"}`).join(", ") }]
          : []),
      ],
    };
  }
  const raw = String(r.status);
  const status: Status = raw === "paid" ? "paid" : raw === "frozen" ? "suspended" : raw === "trial_ended" ? "trial_ended" : raw === "overdue" ? "overdue" : "trial";
  const members = Array.isArray(r.members)
    ? (r.members as Raw[]).map((m) => ({ id: String(m.user_id), name: s(m.full_name), email: String(m.email ?? ""), role: String(m.role), createdAt: s(m.created_at), lastSeen: s(m.last_seen_at) }))
    : undefined;
  return {
    id: String(r.id), product, name: String(r.name), ownerName: s(r.owner_name), email: s(r.email), phone: s(r.phone), city: s(r.city),
    plan: String(r.plan), status, createdAt: String(r.created_at),
    trialEndsAt: s(r.trial_ends_at), paidUntil: s(r.paid_until),
    accessEnds: s(r.access_ends), deletesAt: s(r.deletes_at),
    suspended: !!r.frozen_at, suspendedAt: s(r.frozen_at), suspendedReason: s(r.frozen_reason),
    users: n(r.users), seatLimit: r.seat_limit == null ? null : n(r.seat_limit),
    usage: [{ label: "Invoices", value: n(r.invoices) }, { label: "Jobcards", value: n(r.jobcards) }, { label: "Customers", value: n(r.customers) }, { label: "Online now", value: n(r.online) }],
    lastActive: s(r.last_active_at),
    members,
  };
}

/** Product API path for the account list and one account. */
export const accountsPath = (p: ProductId) => (p === "medqueue" ? "hospitals" : "garages");

/** Patch fields understood by each product's platform API. */
export function patchFor(product: ProductId, change: Change): Record<string, unknown> {
  const mq = product === "medqueue";
  switch (change.kind) {
    case "trial":
      return { trial_ends_at: change.until };
    case "paid":
      return mq ? { plan: change.plan ?? "pro", plan_until: change.until } : { paid_until: change.until, ...(change.plan ? { plan: change.plan } : {}) };
    case "plan":
      return { plan: change.plan };
    case "end_paid":
      return mq ? { plan: "basic", plan_until: null } : { paid_until: null };
    case "suspend":
      return mq ? { suspended: true, suspended_reason: change.reason } : { frozen: true, frozen_reason: change.reason };
    case "unsuspend":
      return mq ? { suspended: false } : { frozen: false };
    case "seats":
      return { seat_limit: change.seats };
  }
}

export type Change =
  | { kind: "trial"; until: string }
  | { kind: "paid"; until: string | null; plan?: string }
  | { kind: "plan"; plan: string }
  | { kind: "end_paid" }
  | { kind: "suspend"; reason: string }
  | { kind: "unsuspend" }
  | { kind: "seats"; seats: number };

export type AuditEntry = { id: string; product: ProductId; accountId: string; accountName: string; summary: string; note: string; byName: string; at: string };
