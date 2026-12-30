import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Banknote, Bike, CalendarDays, LayoutGrid, RotateCcw, ShoppingBag, SlidersHorizontal, UtensilsCrossed,
  Receipt, TrendingUp, Undo2, Wallet,
} from "lucide-react";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useTranslation } from "@/hooks/useTranslation";

// ── API helpers ─────────────────────────────────────────────────────────────
export const findArray = (value) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;
  for (const item of Object.values(value)) {
    const result = findArray(item);
    if (result) return result;
  }
  return null;
};

export const errorMessage = (error) =>
  error?.response?.data?.error?.message || error?.response?.data?.message || error?.message;

// Answers come as { success, data: { message, data, pagination } }
export const usePosQuery = (url, params) =>
  useQuery({
    queryKey: ["pos-sales", url, params],
    queryFn: async () => {
      const { data: body } = await api.get(url, { params });
      return {
        data: body?.data?.data ?? body?.data ?? body,
        pagination: body?.data?.pagination ?? body?.data?.data?.pagination ?? body?.pagination,
      };
    },
    placeholderData: (previous) => previous,
  });

// ── Labels and formatting ───────────────────────────────────────────────────
export const humanize = (value) =>
  String(value ?? "")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/^\w/, (c) => c.toUpperCase());

export const usePosText = () => {
  const { t, isRTL, language } = useTranslation();
  const p = (key) => t(`pos_${key}`);
  const label = (value) => {
    if (value === null || value === undefined || value === "") return "-";
    const key = `pos_value_${value}`;
    const text = t(key);
    return text === key ? humanize(value) : text;
  };
  const money = (value) =>
    value === null || value === undefined ? "-" : `${value} ${t("currency")}`;
  const dateTime = (value) =>
    value
      ? new Date(value).toLocaleString(isRTL ? "ar-EG" : "en-GB", {
          dateStyle: "short",
          timeStyle: "short",
          timeZone: "Africa/Cairo",
        })
      : "-";
  const name = (item) =>
    (isRTL ? item?.nameAr || item?.name : item?.name || item?.nameAr) || "-";
  return { t, p, label, money, dateTime, name, isRTL, language };
};

// ── Filters ─────────────────────────────────────────────────────────────────
const useOptions = (url, enabled, map) => {
  const { data } = useQuery({
    queryKey: ["pos-options", url],
    queryFn: async () => (await api.get(url)).data,
    enabled,
    retry: false, // a user without that permission just gets an empty list
  });
  return (findArray(data) || []).map(map);
};

export const FOCUS = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 dark:focus-visible:outline-white";
export const CARD =
  "rounded-xl border border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-700";

const TYPE_TABS = [
  ["", LayoutGrid],
  ["delivery", Bike],
  ["takeaway", ShoppingBag],
  ["dine_in", UtensilsCrossed],
];

export function useFilters(initial = {}) {
  const [values, setValues] = useState(initial);
  const set = (key, value) => setValues((prev) => ({ ...prev, [key]: value }));
  // Only filters that have a value are sent
  const params = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== "" && v != null));
  return { values, set, params, reset: () => setValues({}) };
}

const FIELD =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:border-slate-900 focus:outline-2 focus:outline-slate-900 dark:bg-slate-800 dark:border-slate-600";

// Dates shown in the quick buttons are Cairo days, like the reports
const cairoDay = (daysAgo = 0) =>
  new Date(Date.now() - daysAgo * 86400000).toLocaleDateString("en-CA", { timeZone: "Africa/Cairo" });

const PRESETS = [
  ["today", () => [cairoDay(), cairoDay()]],
  ["yesterday", () => [cairoDay(1), cairoDay(1)]],
  ["last7", () => [cairoDay(6), cairoDay()]],
  ["thisMonth", () => [`${cairoDay().slice(0, 8)}01`, cairoDay()]],
];

// These stay visible; the other filters open with "More filters"
const MAIN_KINDS = ["search", "date", "branch"];

/** fields: [[paramName, kind]] */
export function FilterBar({ fields, filters, onChange, hint }) {
  const { p, label, name, t } = usePosText();
  const [more, setMore] = useState(false);
  const has = (kind) => fields.some(([, k]) => k === kind);

  const branches = useOptions("/api/restaurant/branches", has("branch"), (b) => ({ value: b.id, label: name(b) }));
  const cashPoints = useOptions("/api/restaurant/cashiers", has("cashPoint"), (row) => {
    const pos = row.cashiers || row;
    return { value: pos.id, label: name({ name: pos.name, nameAr: pos.ar_name }) };
  });
  const cashierMen = useOptions("/api/restaurant/cashier-men?all=true", has("cashierMan"), (c) => ({ value: c.id, label: c.name }));
  const shifts = useOptions("/api/restaurant/shifts?all=true", has("shift"), (s) => ({ value: s.id, label: name(s) }));
  const platforms = useOptions("/api/restaurant/group-modules?limit=100", has("platform"), (g) => ({ value: g.id, label: g.groupName }));
  const accounts = useOptions("/api/restaurant/FinancialAccount", has("account"), (row) => {
    const account = row.account || row;
    return { value: account.id, label: account.name };
  });

  const options = {
    branch: branches,
    cashPoint: cashPoints,
    cashierMan: cashierMen,
    shift: shifts,
    platform: platforms,
    account: accounts,
    paymentStatus: ["unpaid", "due", "paid"].map((v) => ({ value: v, label: label(v) })),
    sortBy: ["quantity", "sales"].map((v) => ({ value: v, label: p(`sort_${v}`) })),
  };
  const titles = {
    from: "from", to: "to", startDate: "from", endDate: "to", branch: "branch", cashPoint: "pos",
    cashierMan: "cashier", shift: "shift", platform: "platform", account: "account",
    paymentStatus: "paymentStatus", sortBy: "sortBy", search: "search", category: "category",
  };

  const dateKeys = fields.filter(([, kind]) => kind === "date").map(([key]) => key);
  const main = fields.filter(([, kind]) => MAIN_KINDS.includes(kind));
  const extra = fields.filter(([, kind]) => !MAIN_KINDS.includes(kind));
  const extraCount = extra.filter(([key]) => filters.values[key]).length;

  const renderField = ([key, kind, extraOptions]) => (
    <label key={key} className="space-y-1.5">
      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{p(titles[key] || titles[kind] || kind)}</span>
      {kind === "date" || kind === "search" ? (
        <input
          type={kind === "date" ? "date" : "search"}
          value={filters.values[key] ?? ""}
          onChange={(e) => onChange(key, e.target.value)}
          className={FIELD}
        />
      ) : (
        <select value={filters.values[key] ?? ""} onChange={(e) => onChange(key, e.target.value)} className={FIELD}>
          {kind !== "sortBy" && <option value="">{p("all")}</option>}
          {(extraOptions || options[kind] || []).map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      )}
    </label>
  );

  return (
    <div className={`${CARD} space-y-4 p-4 md:p-5`}>
      <div className="flex flex-wrap items-center gap-2">
        {dateKeys.length === 2 && (
          <>
            <CalendarDays aria-hidden="true" className="h-4 w-4 text-slate-500" />
            {PRESETS.map(([key, range]) => {
              const [start, end] = range();
              const active = filters.values[dateKeys[0]] === start && filters.values[dateKeys[1]] === end;
              return (
                <button key={key} type="button" aria-pressed={active}
                  onClick={() => { onChange(dateKeys[0], start); onChange(dateKeys[1], end); }}
                  className={`${FOCUS} min-h-9 rounded-lg border px-3 text-sm font-semibold ${
                    active ? "border-slate-900 bg-slate-900 text-white dark:bg-white dark:text-slate-900" : "border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                  }`}>
                  {p(key)}
                </button>
              );
            })}
          </>
        )}
        <div className="ms-auto flex gap-2">
          {extra.length > 0 && (
            <Button type="button" variant="outline" size="sm" aria-expanded={more} onClick={() => setMore(!more)} className="gap-1.5 rounded-lg">
              <SlidersHorizontal className="h-4 w-4" />
              {p("moreFilters")}
              {extraCount > 0 && <span className="rounded-full bg-primary px-1.5 text-xs font-bold text-primary-foreground">{extraCount}</span>}
            </Button>
          )}
          <Button type="button" variant="ghost" size="sm" onClick={filters.reset} className="gap-1.5 rounded-lg">
            <RotateCcw className="h-4 w-4" />
            {t("reset")}
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {main.map(renderField)}
        {more && extra.map(renderField)}
      </div>
      {hint && <p className="text-sm text-slate-600 dark:text-slate-400">{hint}</p>}
    </div>
  );
}

// ── Display ─────────────────────────────────────────────────────────────────

/** All / Delivery / Takeaway / Dine in */
export function TypeTabs({ value = "", onChange, counts }) {
  const { p, label } = usePosText();
  return (
    <div role="group" aria-label={p("orderType")} className={`${CARD} grid grid-cols-2 gap-1 p-1 sm:grid-cols-4`}>
      {TYPE_TABS.map(([type, Icon]) => {
        const active = value === type;
        return (
          <button key={type || "all"} type="button" aria-pressed={active} onClick={() => onChange(type)}
            className={`${FOCUS} flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-semibold ${
              active ? "bg-primary text-slate-900" : "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            }`}>
            <Icon aria-hidden="true" className="h-4 w-4" />
            {type ? label(type) : p("all")}
            {counts && <span className="font-normal">({counts[type] ?? 0})</span>}
          </button>
        );
      })}
    </div>
  );
}

export function PageShell({ title, icon: Icon = Banknote, query, tabs, children }) {
  const { p, isRTL } = usePosText();
  return (
    <div className="space-y-5 p-3 md:p-6" style={isRTL ? { fontFamily: "Cairo, sans-serif" } : undefined}>
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" />
      <header className="flex items-center gap-3">
        <Icon aria-hidden="true" className="h-6 w-6 shrink-0 text-slate-700 dark:text-slate-200" />
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{title}</h1>
      </header>
      {tabs}
      {children}
      {query?.isError && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <span>{errorMessage(query.error) || p("loadError")}</span>
          <Button type="button" variant="outline" size="sm" onClick={() => query.refetch()}>{p("retry")}</Button>
        </div>
      )}
      {query?.isLoading && (
        <div className="flex justify-center py-16"><LoadingSpinner className="h-8 w-8 text-primary" /></div>
      )}
    </div>
  );
}

/** The few numbers that matter most: items are [title, value, Icon] */
export function Highlights({ items }) {
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map(([title, value, Icon]) => (
        <div key={title} className={`${CARD} p-4`}>
          <dt className="flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <Icon aria-hidden="true" className="h-4 w-4" />
            {title}
          </dt>
          <dd className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">{value ?? "-"}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Secondary numbers, compact */
export function Stats({ items }) {
  return (
    <div className={`${CARD} grid grid-cols-2 gap-px overflow-hidden bg-slate-100 md:grid-cols-4 dark:bg-slate-800`}>
      {items.filter(Boolean).map(([title, value, note]) => (
        <div key={title} className="bg-white p-4 outline outline-1 outline-slate-100 dark:bg-slate-900 dark:outline-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-400">{title}</p>
          <p className="mt-1 text-base font-bold text-slate-800 dark:text-slate-100">{value ?? "-"}</p>
          {note && <p className="text-xs text-slate-600 dark:text-slate-400">{note}</p>}
        </div>
      ))}
    </div>
  );
}

const BADGES = {
  completed: "bg-emerald-100 text-emerald-700", paid: "bg-emerald-100 text-emerald-700",
  active: "bg-emerald-100 text-emerald-700", balanced: "bg-emerald-100 text-emerald-700",
  open: "bg-sky-100 text-sky-700", billing: "bg-amber-100 text-amber-800",
  unpaid: "bg-rose-100 text-rose-700", cancelled: "bg-rose-100 text-rose-700",
  shortage: "bg-rose-100 text-rose-700", due: "bg-orange-100 text-orange-700",
  over: "bg-sky-100 text-sky-700",
};

export function Badge({ value, children }) {
  const { label } = usePosText();
  return (
    <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-bold ${BADGES[value] || "bg-slate-100 text-slate-600"}`}>
      {children || label(value)}
    </span>
  );
}

/** columns: [[header, (row) => cell]] */
export function SimpleTable({ title, columns, rows, loading }) {
  const { p } = usePosText();
  return (
    <section className={`${CARD} min-w-0 overflow-hidden`}>
      {title && (
        <h2 className="px-4 py-3 text-base font-bold">{title}</h2>
      )}
      <div className={`overflow-x-auto transition-opacity ${loading ? "opacity-50" : ""}`}>
        <table aria-label={title} className="w-full text-sm">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
              {columns.map(([header]) => (
                <th key={header} scope="col" className="whitespace-nowrap px-4 py-3 text-start font-semibold">{header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(rows || []).map((row, i) => (
              <tr key={row.id || row.foodId || row.sessionId || row.cashierManId || row.orderType || i}
                className="border-t border-slate-200 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800">
                {columns.map(([header, cell]) => (
                  <td key={header} className="whitespace-nowrap px-4 py-3">{cell(row) ?? "-"}</td>
                ))}
              </tr>
            ))}
            {!rows?.length && (
              <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-slate-600 dark:text-slate-400">{p("noData")}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** For lists whose keys the API contract does not spell out */
export function AutoTable({ title, rows }) {
  const { label, p, t } = usePosText();
  if (!rows?.length) return null;
  const keys = Object.keys(rows[0]).filter((k) => !/id$/i.test(k) && typeof rows[0][k] !== "object");
  const header = (k) => (t(`pos_${k}`) === `pos_${k}` ? humanize(k) : p(k));
  return (
    <SimpleTable
      title={title}
      rows={rows}
      columns={keys.map((k) => [header(k), (row) => (/type$/i.test(k) ? label(row[k]) : row[k])])}
    />
  );
}

/** The sales and money keys shared by the daily and shifts reports */
export function SalesSummary({ data }) {
  const { p, label, money } = usePosText();
  const sales = [
    [p("orderType"), (r) => label(r.orderType)],
    [p("ordersCount"), (r) => r.ordersCount],
    [p("totalSales"), (r) => money(r.totalSales)],
    [p("refunds"), (r) => money(r.refunds)],
    [p("netSales"), (r) => money(r.netSales)],
  ];
  const owed = (title, item) => [title, money(item?.amount), `${p("ordersCount")}: ${item?.ordersCount ?? 0}`];

  return (
    <div className="space-y-5">
      <Highlights
        items={[
          [p("netSales"), money(data.netSales), TrendingUp],
          [p("ordersCount"), data.ordersCount, Receipt],
          [p("moneyReceived"), money(data.moneyReceived), Wallet],
          [p("refunds"), money(data.refunds), Undo2],
        ]}
      />
      <Stats
        items={[
          [p("totalSales"), money(data.totalSales)],
          [p("discounts"), money(data.discounts)],
          [p("tax"), money(data.tax), `${p("includedTax")}: ${money(data.includedTax)}`],
          [p("deliveryFees"), money(data.deliveryFees)],
          owed(p("owedByPlatforms"), data.owedByPlatforms),
          owed(p("cashWithDrivers"), data.cashWithDrivers),
          owed(p("openOrders"), data.openOrders),
          owed(p("cancelledOrders"), data.cancelledOrders),
        ]}
      />
      <div className="grid gap-5 xl:grid-cols-2">
        {data.orderTypes?.length > 0 && <SimpleTable title={p("byOrderType")} rows={data.orderTypes} columns={sales} />}
        {data.platforms?.length > 0 && <SimpleTable title={p("byPlatform")} rows={data.platforms} columns={[[p("platform"), (r) => r.name], ...sales.slice(1)]} />}
      </div>
      {data.financialAccounts?.length > 0 && (
        <SimpleTable
          title={p("byAccount")}
          rows={data.financialAccounts}
          columns={[
            [p("account"), (r) => r.name],
            [p("type"), (r) => label(r.type)],
            [p("received"), (r) => money(r.received)],
            [p("refunded"), (r) => money(r.refunded)],
            [p("net"), (r) => money(r.net)],
          ]}
        />
      )}
    </div>
  );
}

export function Pager({ page, totalPages, onPage }) {
  const { p } = usePosText();
  if (!totalPages || totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-3 text-sm">
      <Button type="button" variant="outline" size="sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>{p("previous")}</Button>
      <span>{page} / {totalPages}</span>
      <Button type="button" variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>{p("next")}</Button>
    </div>
  );
}
