"use client";

import { Bell, ExternalLink, LifeBuoy, LoaderCircle, RefreshCw, Search, Settings2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  accountsPath,
  patchFor,
  PRODUCT_INFO,
  PRODUCTS,
  STATUS_LABEL,
  toAccount,
  type Account,
  type AuditEntry,
  type Change,
  type ProductId,
  type Status,
} from "@/lib/portal/products";
import { cn } from "@/lib/cn";
import { usePortal } from "../PortalProvider";
import { RoleGate } from "../PortalShell";
import { buttonStyles, Card, Field, inputStyles, Modal, NoAccess, Notice, PageHeader, StatTile } from "../ui";

// ---------------------------------------------------------------- helpers

const DAY = 86400000;
const fmtDate = (v: string | null | undefined) =>
  !v ? "–" : v === "no end date" ? "No end date" : new Date(v).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const fmtDateTime = (v: string | null | undefined) =>
  !v ? "–" : new Date(v).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
const ago = (v: string | null) => {
  if (!v) return "Never";
  const m = Math.round((Date.now() - new Date(v).getTime()) / 60000);
  if (m < 2) return "Just now";
  if (m < 60) return `${m} min ago`;
  if (m < 1440) return `${Math.round(m / 60)} h ago`;
  return `${Math.round(m / 1440)} d ago`;
};
const daysTo = (v: string | null) => (v && v !== "no end date" ? Math.ceil((new Date(v).getTime() - Date.now()) / DAY) : null);
/** End of a chosen day in India time, as ISO. */
const endOfDay = (date: string) => new Date(`${date}T23:59:59+05:30`).toISOString();
const isoDay = (t: number) => new Date(t + 5.5 * 3600000).toISOString().slice(0, 10);
const addDays = (from: string | null, days: number) => {
  const base = Math.max(Date.now(), from && from !== "no end date" ? new Date(from).getTime() : 0);
  return endOfDay(isoDay(base + days * DAY));
};
const addMonths = (from: string | null, months: number) => {
  const base = new Date(Math.max(Date.now(), from && from !== "no end date" ? new Date(from).getTime() : 0));
  base.setMonth(base.getMonth() + months);
  return endOfDay(isoDay(base.getTime()));
};
const rupees = (n: unknown) => `₹${Number(n ?? 0).toLocaleString("en-IN")}`;

const STATUS_STYLE: Record<Status, string> = {
  trial: "bg-lavender text-[#3b4bb8]",
  paid: "bg-mint text-[#0b5e3a]",
  basic: "bg-lilac text-ink/70",
  trial_ended: "bg-[#fff4e5] text-[#9a4b05]",
  overdue: "bg-[#fef3f2] text-[#b42318]",
  suspended: "bg-ink text-white",
};

function StatusBadge({ status }: { status: Status }) {
  return <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", STATUS_STYLE[status])}>{STATUS_LABEL[status]}</span>;
}

function useProductApi(product: ProductId) {
  const { api } = usePortal();
  return useCallback(
    async <T,>(path: string, body?: unknown): Promise<T> => {
      const res = await api(`/api/portal/products/${product}/${path}`, body === undefined ? {} : { method: "POST", body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
      return data as T;
    },
    [api, product],
  );
}

// ---------------------------------------------------------------- screen

export function ProductsScreen() {
  const [product, setProduct] = useState<ProductId>("medqueue");
  const [tab, setTab] = useState<"accounts" | "tickets" | "alerts">("accounts");
  return (
    <RoleGate roles={["admin"]} fallback={<NoAccess />}>
      <PageHeader
        title="Products"
        description="Sign-ups, subscriptions and accounts for DuoGen's SaaS products. Payments are collected by hand: record them here."
        actions={
          <a href={PRODUCT_INFO[product].url} target="_blank" rel="noopener" className={buttonStyles.secondary}>
            Open {PRODUCT_INFO[product].name} <ExternalLink aria-hidden className="size-4" />
          </a>
        }
      />
      <div className="flex flex-wrap items-center gap-2">
        {PRODUCTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => { setProduct(p); setTab("accounts"); }}
            className={cn("rounded-full px-4 py-2 text-sm font-semibold", product === p ? "bg-ink text-white" : "border border-line bg-white hover:border-ink/40")}
          >
            {PRODUCT_INFO[p].name}
          </button>
        ))}
        <div className="ml-auto flex gap-2">
          {(product === "vahan-os" ? (["accounts", "tickets", "alerts"] as const) : (["accounts", "tickets"] as const)).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)}
              className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm", tab === t ? "bg-glow font-semibold text-navy" : "text-muted hover:text-ink")}>
              {t === "accounts" ? <Settings2 aria-hidden className="size-4" /> : t === "tickets" ? <LifeBuoy aria-hidden className="size-4" /> : <Bell aria-hidden className="size-4" />}
              {t === "accounts" ? (product === "vahan-os" ? "Garages" : "Hospitals") : t === "tickets" ? "Tickets" : "Notifications"}
            </button>
          ))}
        </div>
      </div>
      {tab === "accounts" && <Accounts key={product} product={product} />}
      {tab === "tickets" && <Tickets key={product} product={product} />}
      {product === "vahan-os" && tab === "alerts" && <Notifications />}
    </RoleGate>
  );
}

// ---------------------------------------------------------------- overview + accounts

function Overview({ product, o }: { product: ProductId; o: Record<string, number> }) {
  const tiles: [string, unknown, string?, ("good" | "bad")?][] =
    product === "medqueue"
      ? [
          ["Hospitals", o.hospitals, `${o.new_7d ?? 0} new this week`],
          ["Users", o.users, `${o.doctors ?? 0} doctors`],
          ["On trial", o.trial, `${o.expiring_7d ?? 0} ending within 7 days`],
          ["Paid Pro", o.pro, undefined, "good"],
          ["Free (Basic)", o.basic, `${o.trial_ended ?? 0} trial ended · ${o.pro_expired ?? 0} Pro lapsed`],
          ["Suspended", o.suspended, undefined, o.suspended ? "bad" : undefined],
          ["Monthly revenue", rupees(o.monthly_revenue), "+ GST, paid Pro × ₹499", "good"],
          ["Active today", o.active_today, `${o.tokens_today ?? 0} tokens today · ${o.tokens_30d ?? 0} in 30 days`],
          ["Open tickets", o.open_tickets, `${o.upgrade_requests ?? 0} asking to upgrade to Pro`, o.upgrade_requests ? "bad" : undefined],
        ]
      : [
          ["Garages", o.garages, `${o.plan_billing ?? 0} Billing · ${o.plan_billing_jobcard ?? 0} Billing + Jobcard`],
          ["Users", o.users, `${o.online_users ?? 0} online now`],
          ["On trial", o.on_trial],
          ["Paid", o.paid, undefined, "good"],
          ["Frozen", o.frozen, "manually", o.frozen ? "bad" : undefined],
          ["Unpaid, pending deletion", o.unpaid_pending_deletion, `${o.trial_ended_unpaid ?? 0} trial ended · ${o.payment_overdue ?? 0} overdue`, o.unpaid_pending_deletion ? "bad" : undefined],
          ["Monthly revenue", rupees(o.monthly_revenue), "paid garages", "good"],
          ["Active today", o.active_today, `${o.open_tickets ?? 0} open tickets · ${o.unread_notifications ?? 0} unread alerts`],
        ];
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {tiles.map(([label, value, hint, tone]) => (
        <StatTile key={label} label={label} value={String(value ?? 0)} hint={hint} tone={tone} />
      ))}
    </div>
  );
}

function Accounts({ product }: { product: ProductId }) {
  const call = useProductApi(product);
  const info = PRODUCT_INFO[product];
  const [overview, setOverview] = useState<Record<string, number> | null>(null);
  const [accounts, setAccounts] = useState<Account[] | null>(null);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Status | "all" | "expiring">("all");
  const [open, setOpen] = useState<Account | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [o, list] = await Promise.all([call<Record<string, number>>("overview"), call<Record<string, unknown>[]>(accountsPath(product))]);
      setOverview(o);
      setAccounts(list.map((r) => toAccount(product, r)));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
      setAccounts((a) => a ?? []);
    } finally {
      setLoading(false);
    }
  }, [call, product]);

  // Deferred so the effect itself doesn't set state synchronously.
  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (accounts ?? []).filter((a) => {
      if (status === "expiring") { const d = daysTo(a.accessEnds); if (d == null || d > 7 || a.suspended) return false; }
      else if (status !== "all" && a.status !== status) return false;
      return !q || [a.name, a.ownerName, a.email, a.phone, a.city].some((v) => v?.toLowerCase().includes(q));
    });
  }, [accounts, search, status]);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const a of accounts ?? []) c[a.status] = (c[a.status] ?? 0) + 1;
    return c;
  }, [accounts]);

  return (
    <>
      {overview && <Overview product={product} o={overview} />}
      <Card className="flex flex-col gap-4">
        <div className="grid gap-2 sm:grid-cols-[1fr_auto_auto]">
          <label className="relative">
            <span className="sr-only">Search {info.noun}s</span>
            <Search aria-hidden className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={`Search ${info.noun}, owner, email, phone…`} className={`${inputStyles} pl-9`} />
          </label>
          <select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value as Status | "all" | "expiring")} className={inputStyles}>
            <option value="all">All {info.noun}s ({accounts?.length ?? 0})</option>
            <option value="expiring">Ending within 7 days</option>
            {(Object.keys(STATUS_LABEL) as Status[]).filter((s) => counts[s]).map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]} ({counts[s]})</option>
            ))}
          </select>
          <button type="button" onClick={load} disabled={loading} className={buttonStyles.secondary} aria-label="Refresh">
            <RefreshCw aria-hidden className={cn("size-4", loading && "animate-spin")} /> Refresh
          </button>
        </div>

        {error && <Notice>{error}</Notice>}
        {!accounts ? (
          <p className="flex items-center gap-2 text-sm text-muted"><LoaderCircle aria-hidden className="size-4 animate-spin" /> Loading {info.name}…</p>
        ) : rows.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">No {info.noun}s match.</p>
        ) : (
          <div className="-mx-5 overflow-x-auto sm:-mx-6">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  <th className="px-5 py-2 font-medium sm:px-6">{info.noun[0].toUpperCase() + info.noun.slice(1)}</th>
                  <th className="py-2 font-medium">Status</th>
                  <th className="py-2 font-medium">Plan</th>
                  <th className="py-2 font-medium">Access until</th>
                  <th className="py-2 font-medium">Users</th>
                  <th className="py-2 font-medium">Usage</th>
                  <th className="py-2 font-medium">Signed up</th>
                  <th className="py-2 font-medium">Last active</th>
                  <th className="px-5 py-2 sm:px-6"><span className="sr-only">Manage</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((a) => {
                  const d = daysTo(a.accessEnds);
                  return (
                    <tr key={a.id} className="border-b border-line/60 align-top">
                      <td className="px-5 py-3 sm:px-6">
                        <p className="font-medium">{a.name}</p>
                        <p className="text-xs text-muted">{[a.ownerName, a.email, a.phone, a.city].filter(Boolean).join(" · ")}</p>
                      </td>
                      <td className="py-3 pr-3"><StatusBadge status={a.status} /></td>
                      <td className="py-3 pr-3 text-ink/80">{info.plans.find((p) => p.id === a.plan)?.label.split(" (")[0] ?? a.plan}</td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        {a.paidUntil === "no end date" ? "No end date" : fmtDate(a.accessEnds)}
                        {d != null && d >= 0 && <p className={cn("text-xs", d <= 3 ? "text-[#b42318]" : "text-muted")}>{d === 0 ? "ends today" : `${d} days left`}</p>}
                        {a.deletesAt && <p className="text-xs text-[#b42318]">deletes {fmtDate(a.deletesAt)}</p>}
                      </td>
                      <td className="py-3 pr-3">{a.users}{a.seatLimit ? <span className="text-muted">/{a.seatLimit}</span> : null}</td>
                      <td className="py-3 pr-3 text-xs text-muted">{a.usage.slice(0, 2).map((u) => `${u.value} ${u.label.toLowerCase()}`).join(" · ")}</td>
                      <td className="py-3 pr-3 whitespace-nowrap">{fmtDate(a.createdAt)}</td>
                      <td className="py-3 pr-3 whitespace-nowrap text-ink/80">{ago(a.lastActive)}</td>
                      <td className="px-5 py-2 text-right sm:px-6">
                        <button type="button" onClick={() => setOpen(a)} className={buttonStyles.secondary}>Manage</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
      <RecentChanges product={product} />
      {open && <AccountModal product={product} initial={open} onClose={() => setOpen(null)} onChanged={load} />}
    </>
  );
}

// ---------------------------------------------------------------- one account

function AccountModal({ product, initial, onClose, onChanged }: { product: ProductId; initial: Account; onClose: () => void; onChanged: () => void }) {
  const call = useProductApi(product);
  const { profile } = usePortal();
  const info = PRODUCT_INFO[product];
  const mq = product === "medqueue";
  const [a, setA] = useState<Account>(initial);
  const [audit, setAudit] = useState<AuditEntry[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "error" | "success"; text: string } | null>(null);

  // form state
  const paidPlans = info.plans.filter((p) => p.price > 0);
  const [payPlan, setPayPlan] = useState(paidPlans.some((p) => p.id === initial.plan) ? initial.plan : paidPlans[paidPlans.length - 1].id);
  const [months, setMonths] = useState("1");
  const [payDate, setPayDate] = useState("");
  const [note, setNote] = useState("");
  const [trialDate, setTrialDate] = useState("");
  const [plan, setPlan] = useState(initial.plan);
  const [reason, setReason] = useState(initial.suspendedReason ?? "");
  const [seats, setSeats] = useState(String(initial.seatLimit ?? 5));

  const refresh = useCallback(async () => {
    const [detail, log] = await Promise.all([
      call<Record<string, unknown>>(`${accountsPath(product)}/${initial.id}`),
      call<AuditEntry[]>(`audit?account=${initial.id}`).catch(() => []),
    ]);
    setA(toAccount(product, detail));
    setAudit(log);
  }, [call, product, initial.id]);

  useEffect(() => {
    void Promise.resolve().then(refresh).catch((e) => setMsg({ tone: "error", text: String(e.message ?? e) }));
  }, [refresh]);

  async function apply(change: Change, summary: string, opts: { confirm?: string; note?: string } = {}) {
    if (opts.confirm && !window.confirm(opts.confirm)) return;
    setBusy(true);
    setMsg(null);
    try {
      await call(`${accountsPath(product)}/${a.id}`, { patch: patchFor(product, change), summary, note: opts.note ?? "", accountName: a.name });
      await refresh();
      onChanged();
      setMsg({ tone: "success", text: `${summary}. Saved.` });
    } catch (e) {
      setMsg({ tone: "error", text: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
    }
  }

  const currentPaid = a.paidUntil === "no end date" ? null : a.paidUntil;
  const payUntil = payDate ? endOfDay(payDate) : addMonths(currentPaid, Number(months));
  const planLabel = (id: string) => info.plans.find((p) => p.id === id)?.label ?? id;

  return (
    <Modal title={`${a.name} · ${info.name}`} onClose={onClose} wide>
      <div className="flex flex-col gap-5 text-sm">
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}

        <section className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
          <Info label="Status"><StatusBadge status={a.status} />{a.suspended && a.suspendedReason ? <span className="ml-2 text-muted">{a.suspendedReason}</span> : null}</Info>
          <Info label="Plan">{planLabel(a.plan)}</Info>
          <Info label="Owner">{a.ownerName ?? "–"}</Info>
          <Info label="Email">{a.email ? <a className="underline" href={`mailto:${a.email}`}>{a.email}</a> : "–"}</Info>
          {a.phone && <Info label="Phone"><a className="underline" href={`tel:${a.phone}`}>{a.phone}</a></Info>}
          {a.city && <Info label="City">{a.city}</Info>}
          <Info label="Signed up">{fmtDateTime(a.createdAt)}</Info>
          <Info label="Last active">{ago(a.lastActive)}</Info>
          <Info label="Free trial ends">{fmtDate(a.trialEndsAt)}</Info>
          <Info label="Paid until">{fmtDate(a.paidUntil)}</Info>
          {a.deletesAt && <Info label="Will be deleted"><span className="text-[#b42318]">{fmtDateTime(a.deletesAt)}</span></Info>}
          {a.usage.map((u) => <Info key={u.label} label={u.label}>{u.value.toLocaleString("en-IN")}</Info>)}
          {a.extra?.map((x) => <Info key={x.label} label={x.label}>{x.value}</Info>)}
        </section>
        <p className="text-xs text-muted">{info.afterTrial}</p>

        <Box title="Record a payment" hint="Use this after you've received the money. It extends the paid period from today or from the current end date, whichever is later.">
          <div className="grid gap-3 sm:grid-cols-3">
            {paidPlans.length > 1 ? (
              <Field label="Plan">
                <select className={inputStyles} value={payPlan} onChange={(e) => setPayPlan(e.target.value)}>
                  {paidPlans.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
                </select>
              </Field>
            ) : <Field label="Plan"><input className={inputStyles} value={paidPlans[0].label} readOnly /></Field>}
            <Field label="Period">
              <select className={inputStyles} value={payDate ? "custom" : months} onChange={(e) => { if (e.target.value === "custom") setPayDate(isoDay(Date.now() + 30 * DAY)); else { setPayDate(""); setMonths(e.target.value); } }}>
                {[1, 3, 6, 12].map((m) => <option key={m} value={m}>{m} month{m > 1 ? "s" : ""}</option>)}
                <option value="custom">Until a date…</option>
              </select>
            </Field>
            {payDate ? (
              <Field label="Paid until"><input type="date" className={inputStyles} value={payDate} onChange={(e) => setPayDate(e.target.value)} /></Field>
            ) : <Field label="New end date"><input className={inputStyles} value={fmtDate(payUntil)} readOnly /></Field>}
          </div>
          <Field label="Payment note" hint="Amount, method and reference, e.g. ₹589 (₹499 + GST) UPI ref 4321. Saved in the history below.">
            <input className={inputStyles} value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} placeholder="₹589 via UPI, ref …" />
          </Field>
          <div>
            <button type="button" disabled={busy || !note.trim()} className={buttonStyles.primary}
              onClick={() => apply({ kind: "paid", until: payUntil, plan: payPlan }, `Payment recorded: ${planLabel(payPlan).split(" (")[0]} until ${fmtDate(payUntil)}`, { note })}>
              Record payment
            </button>
            {!note.trim() && <span className="ml-3 text-xs text-muted">Add a payment note first.</span>}
          </div>
        </Box>

        <Box title="Free trial" hint={`Currently ends ${fmtDate(a.trialEndsAt)}. Extending counts from today or the current end, whichever is later.`}>
          <div className="flex flex-wrap items-end gap-2">
            {[7, 14, 30].map((d) => (
              <button key={d} type="button" disabled={busy} className={buttonStyles.secondary}
                onClick={() => apply({ kind: "trial", until: addDays(a.trialEndsAt, d) }, `Trial extended by ${d} days to ${fmtDate(addDays(a.trialEndsAt, d))}`)}>
                +{d} days
              </button>
            ))}
            <input type="date" aria-label="Trial end date" className={cn(inputStyles, "w-auto")} value={trialDate} onChange={(e) => setTrialDate(e.target.value)} />
            <button type="button" disabled={busy || !trialDate} className={buttonStyles.secondary}
              onClick={() => apply({ kind: "trial", until: endOfDay(trialDate) }, `Trial set to end ${fmtDate(endOfDay(trialDate))}`)}>
              Set date
            </button>
            <button type="button" disabled={busy} className={buttonStyles.danger}
              onClick={() => apply({ kind: "trial", until: new Date(Date.now() - 60000).toISOString() }, "Trial ended now", { confirm: `End ${a.name}'s free trial now? ${info.afterTrial}` })}>
              End trial now
            </button>
          </div>
        </Box>

        <Box title="Plan and subscription">
          <div className="flex flex-wrap items-end gap-2">
            <Field label="Plan">
              <select className={inputStyles} value={plan} onChange={(e) => setPlan(e.target.value)}>
                {info.plans.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
              </select>
            </Field>
            <button type="button" disabled={busy || plan === a.plan} className={buttonStyles.secondary}
              onClick={() =>
                mq && plan === "pro"
                  ? apply({ kind: "paid", until: null, plan: "pro" }, "Switched to Pro with no end date", { confirm: "Give Pro with no end date? Use Record a payment for a paid period instead." })
                  : apply({ kind: "plan", plan }, `Plan changed to ${planLabel(plan).split(" (")[0]}`)
              }>
              Change plan
            </button>
            {a.paidUntil && (
              <button type="button" disabled={busy} className={buttonStyles.danger}
                onClick={() => apply({ kind: "end_paid" }, "Paid subscription ended", { confirm: `End ${a.name}'s paid subscription now? ${info.afterTrial}` })}>
                End paid subscription
              </button>
            )}
          </div>
          {product === "vahan-os" && (
            <div className="flex flex-wrap items-end gap-2">
              <Field label="Login limit" hint={`${a.users} in use`}>
                <input type="number" min={1} max={100} className={cn(inputStyles, "w-28")} value={seats} onChange={(e) => setSeats(e.target.value)} />
              </Field>
              <button type="button" disabled={busy || Number(seats) === a.seatLimit || Number(seats) < 1} className={buttonStyles.secondary}
                onClick={() => apply({ kind: "seats", seats: Number(seats) }, `Login limit set to ${seats}`)}>
                Save limit
              </button>
            </div>
          )}
        </Box>

        <Box title={a.suspended ? `${info.suspendWord === "Freeze" ? "Frozen" : "Suspended"} account` : `${info.suspendWord} account`}
          hint={mq ? "A suspended hospital's staff can't use the desk, reports or admin. Patient links and the TV keep working. Nothing is deleted."
                   : "A frozen garage can log in and read everything but can't create or edit. Manual freezes are never deleted automatically."}>
          {a.suspended ? (
            <div>
              <p className="mb-2 text-muted">Since {fmtDateTime(a.suspendedAt)}. {a.suspendedReason ? `Reason: ${a.suspendedReason}` : "No reason given."}</p>
              <button type="button" disabled={busy} className={buttonStyles.primary}
                onClick={() => apply({ kind: "unsuspend" }, mq ? "Account unsuspended" : "Account unfrozen")}>
                {mq ? "Unsuspend" : "Unfreeze"}
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap items-end gap-2">
              <Field label="Reason (shown to the customer)" className="min-w-64 flex-1">
                <input className={inputStyles} value={reason} maxLength={200} onChange={(e) => setReason(e.target.value)} placeholder="Payment pending" />
              </Field>
              <button type="button" disabled={busy} className={buttonStyles.danger}
                onClick={() => apply({ kind: "suspend", reason }, `${mq ? "Suspended" : "Frozen"}${reason ? `: ${reason}` : ""}`, { confirm: `${info.suspendWord} ${a.name}?` })}>
                {info.suspendWord}
              </button>
            </div>
          )}
        </Box>

        <Box title={`Logins (${a.members?.length ?? a.users})`}>
          {!a.members ? (
            <p className="text-muted">Loading…</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-sm">
                <thead><tr className="border-b border-line text-left text-xs text-muted"><th className="py-1.5">Name</th><th>Email</th><th>Role</th><th>Added</th><th>Last {mq ? "sign-in" : "seen"}</th></tr></thead>
                <tbody>
                  {a.members.map((m) => (
                    <tr key={m.id} className="border-b border-line/60">
                      <td className="py-2 pr-3">{m.name ?? "–"}</td>
                      <td className="py-2 pr-3 break-all"><a className="underline" href={`mailto:${m.email}`}>{m.email}</a></td>
                      <td className="py-2 pr-3 capitalize">{m.role}</td>
                      <td className="py-2 pr-3 whitespace-nowrap">{fmtDate(m.createdAt)}</td>
                      <td className="py-2 whitespace-nowrap">{ago(m.lastSeen)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Box>

        <Box title="History" hint="Changes made from this portal, with payment notes.">
          {!audit ? <p className="text-muted">Loading…</p> : audit.length === 0 ? <p className="text-muted">No changes yet.</p> : (
            <ul className="flex flex-col gap-2">
              {audit.map((e) => (
                <li key={e.id} className="rounded-xl bg-lilac px-3 py-2">
                  <p className="font-medium">{e.summary}</p>
                  {e.note && <p className="text-ink/80">{e.note}</p>}
                  <p className="text-xs text-muted">{fmtDateTime(e.at)} · {e.byName || "admin"}</p>
                </li>
              ))}
            </ul>
          )}
        </Box>
        <p className="text-xs text-muted">Signed in as {profile?.name}. Every change here is saved with your name.</p>
      </div>
    </Modal>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2 border-b border-line/60 py-1">
      <span className="w-32 shrink-0 text-muted">{label}</span>
      <span className="min-w-0 break-words">{children}</span>
    </div>
  );
}

function Box({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line p-4">
      <div>
        <h3 className="font-display text-base font-semibold">{title}</h3>
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function RecentChanges({ product }: { product: ProductId }) {
  const call = useProductApi(product);
  const [log, setLog] = useState<AuditEntry[] | null>(null);
  useEffect(() => { call<AuditEntry[]>("audit").then(setLog).catch(() => setLog([])); }, [call]);
  if (!log?.length) return null;
  return (
    <Card>
      <h2 className="font-display text-lg font-semibold">Recent changes</h2>
      <ul className="mt-3 flex flex-col divide-y divide-line/60 text-sm">
        {log.slice(0, 15).map((e) => (
          <li key={e.id} className="flex flex-wrap gap-x-3 py-2">
            <span className="font-medium">{e.accountName}</span>
            <span>{e.summary}</span>
            {e.note && <span className="text-ink/70">({e.note})</span>}
            <span className="ml-auto text-xs text-muted">{fmtDateTime(e.at)} · {e.byName}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ---------------------------------------------------------------- support tickets (both products) and Vahan OS notifications

type TicketAccount = { id: string; name: string; phone?: string; email?: string; status?: string };
/** Vahan OS sends the garage, MedQueue the hospital. */
type Ticket = {
  id: string; number: number; kind: string; subject: string; status: string; created_at: string; updated_at: string;
  garage?: TicketAccount; hospital?: TicketAccount; last_from_duogen?: boolean | null;
};
type TicketDetail = Ticket & { raised_by?: string | null; messages: { id: string; from_duogen: boolean; author_name: string; body: string; created_at: string }[] };
const accountOf = (t: Ticket): TicketAccount => t.garage ?? t.hospital ?? { id: "", name: "–" };
const TICKET_KIND: Record<string, string> = {
  upgrade: "Upgrade to Pro", payment: "Payment", support: "Help", feature: "Feature request", other: "Other",
  more_users: "More logins", more_branches: "More branches", plan: "Plan change",
};

function Tickets({ product }: { product: ProductId }) {
  const call = useProductApi(product);
  const { profile } = usePortal();
  const [onlyOpen, setOnlyOpen] = useState(true);
  const [list, setList] = useState<Ticket[] | null>(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState<TicketDetail | null>(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    call<Ticket[]>(`tickets${onlyOpen ? "?status=open" : ""}`).then(setList).catch((e) => { setError(e.message); setList([]); });
  }, [call, onlyOpen]);
  useEffect(load, [load]);

  const view = async (id: string) => setOpen(await call<TicketDetail>(`tickets/${id}`));
  const send = async (status?: string) => {
    if (!open) return;
    setBusy(true);
    try {
      await call(`tickets/${open.id}`, { body: reply.trim() || undefined, author: profile?.name ?? "DuoGen", status, summary: reply.trim() ? "Replied to ticket" : `Ticket marked ${status}`, accountName: accountOf(open).name });
      setReply("");
      await view(open.id);
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Support tickets</h2>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={onlyOpen} onChange={(e) => setOnlyOpen(e.target.checked)} /> Open only</label>
      </div>
      {error && <Notice>{error}</Notice>}
      {!list ? <p className="text-sm text-muted">Loading…</p> : list.length === 0 ? <p className="text-sm text-muted">No tickets.</p> : (
        <ul className="divide-y divide-line/60 text-sm">
          {list.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => view(t.id)} className="flex w-full flex-wrap items-center gap-x-3 py-2.5 text-left hover:bg-lilac/60">
                <span className="font-mono text-xs text-muted">#{t.number}</span>
                <span className="font-medium">{t.subject}</span>
                <span className="text-muted">{accountOf(t).name}</span>
                <span className={cn("rounded-full px-2 py-0.5 text-xs", t.kind === "upgrade" ? "bg-glow font-semibold text-navy" : "bg-lilac")}>{TICKET_KIND[t.kind] ?? t.kind}</span>
                {t.status !== "resolved" && t.last_from_duogen === false && <span className="text-xs font-semibold text-[#b42318]">Awaiting reply</span>}
                <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", t.status === "resolved" ? "bg-mint text-[#0b5e3a]" : "bg-[#fff4e5] text-[#9a4b05]")}>{t.status.replace("_", " ")}</span>
                <span className="ml-auto text-xs text-muted">{ago(t.updated_at)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <Modal title={`#${open.number} · ${open.subject}`} onClose={() => setOpen(null)} wide>
          <div className="flex flex-col gap-3 text-sm">
            <p className="text-muted">
              {accountOf(open).name}{accountOf(open).phone ? ` · ${accountOf(open).phone}` : ""}{accountOf(open).email ? ` · ${accountOf(open).email}` : ""}
              {open.raised_by && open.raised_by !== accountOf(open).email ? ` · raised by ${open.raised_by}` : ""} · {TICKET_KIND[open.kind] ?? open.kind} · {open.status.replace("_", " ")}
            </p>
            {open.kind === "upgrade" && open.status !== "resolved" && (
              <Notice tone="info">After the payment arrives, switch the hospital to Pro under Hospitals (Record payment), then reply here and mark the ticket resolved.</Notice>
            )}
            <ul className="flex flex-col gap-2">
              {open.messages.map((m) => (
                <li key={m.id} className={cn("rounded-xl px-3 py-2", m.from_duogen ? "ml-8 bg-mint" : "mr-8 bg-lilac")}>
                  <p className="whitespace-pre-wrap">{m.body}</p>
                  <p className="text-xs text-muted">{m.author_name} · {fmtDateTime(m.created_at)}</p>
                </li>
              ))}
            </ul>
            <textarea className={inputStyles} rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply as DuoGen…" maxLength={4000} />
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={busy || !reply.trim()} className={buttonStyles.primary} onClick={() => send("in_progress")}>Send reply</button>
              <button type="button" disabled={busy} className={buttonStyles.secondary} onClick={() => send("resolved")}>{reply.trim() ? "Send and resolve" : "Mark resolved"}</button>
              {open.status === "resolved" && <button type="button" disabled={busy} className={buttonStyles.secondary} onClick={() => send("open")}>Reopen</button>}
            </div>
          </div>
        </Modal>
      )}
    </Card>
  );
}

type Alert = { id: string; kind: string; title: string; created_at: string; read_at: string | null };

function Notifications() {
  const call = useProductApi("vahan-os");
  const [list, setList] = useState<Alert[] | null>(null);
  const [error, setError] = useState("");
  const load = useCallback(() => { call<Alert[]>("notifications").then(setList).catch((e) => { setError(e.message); setList([]); }); }, [call]);
  useEffect(load, [load]);
  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">Notifications</h2>
        <button type="button" className={buttonStyles.secondary} onClick={async () => { await call("notifications/read", {}); load(); }}>Mark all read</button>
      </div>
      {error && <Notice>{error}</Notice>}
      {!list ? <p className="text-sm text-muted">Loading…</p> : list.length === 0 ? <p className="text-sm text-muted">Nothing yet.</p> : (
        <ul className="divide-y divide-line/60 text-sm">
          {list.map((n) => (
            <li key={n.id} className={cn("flex flex-wrap gap-x-3 py-2", !n.read_at && "font-medium")}>
              {!n.read_at && <span className="mt-1.5 size-2 rounded-full bg-[#2f6bff]" aria-label="unread" />}
              <span>{n.title}</span>
              <span className="ml-auto text-xs font-normal text-muted">{fmtDateTime(n.created_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
