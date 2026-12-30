import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Clock } from "lucide-react";
import { REPORT_FIELDS } from "./DailyReport";
import { CARD, FOCUS, TypeTabs, FilterBar, PageShell, Pager, SalesSummary, SimpleTable, Stats, useFilters, usePosQuery, usePosText } from "./shared";

function Shift({ shift }) {
  const { p, label, money, dateTime } = usePosText();
  const [open, setOpen] = useState(false);
  // counted and difference are null until every drawer is closed
  const difference = (row) =>
    row?.difference == null ? p("notCounted") : `${money(row.difference)} (${label(row.differenceType)})`;

  return (
    <section className={`${CARD} overflow-hidden`}>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}
        className={`${FOCUS} flex w-full flex-wrap items-center justify-between gap-3 p-4 text-start -outline-offset-2`}>
        <div>
          <p className="font-bold">{shift.shiftName} · {shift.date}</p>
          <p className="text-xs text-slate-600 dark:text-slate-400">{shift.branchName} · {label(shift.status)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-5 text-sm">
          <span>{p("ordersCount")}: <b>{shift.ordersCount}</b></span>
          <span>{p("netSales")}: <b>{money(shift.netSales)}</b></span>
          <span>{p("difference")}: <b>{difference(shift.cash)}</b></span>
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} />
        </div>
      </button>

      {open && (
        <div className="space-y-4 border-t p-4 dark:border-slate-800">
          <Stats
            items={[
              [p("startedAt"), dateTime(shift.startedAt)],
              [p("endedAt"), dateTime(shift.endedAt)],
              [p("expectedCash"), money(shift.cash?.expected)],
              [p("countedCash"), money(shift.cash?.counted)],
            ]}
          />
          <SalesSummary data={shift} />
          <SimpleTable
            title={p("cashiers")}
            rows={shift.cashiers}
            columns={[
              [p("cashier"), (r) => r.name],
              [p("status"), (r) => label(r.status)],
              [p("startedAt"), (r) => dateTime(r.startedAt)],
              [p("endedAt"), (r) => dateTime(r.endedAt)],
              [p("ordersCount"), (r) => r.ordersCount],
              [p("totalSales"), (r) => money(r.totalSales)],
              [p("refunds"), (r) => money(r.refunds)],
              [p("netSales"), (r) => money(r.netSales)],
            ]}
          />
          <SimpleTable
            title={p("drawers")}
            rows={shift.drawers}
            columns={[
              [p("session"), (r) => (
                <Link className="text-blue-600 hover:underline" to={`/pos/orders?sessionId=${r.sessionId}`}>
                  {r.sessionNumber}
                </Link>
              )],
              [p("pos"), (r) => r.cashPointName],
              [p("cashier"), (r) => r.cashierName],
              [p("status"), (r) => label(r.status)],
              ...["openingCash", "cashSales", "deliveryCashCollected", "cashIn", "cashOut", "refunds", "other", "expectedCash", "countedCash"]
                .map((key) => [p(key), (r) => money(r[key])]),
              [p("difference"), difference],
            ]}
          />
        </div>
      )}
    </section>
  );
}

export default function ShiftsReport() {
  const { p } = usePosText();
  const filters = useFilters();
  const [page, setPage] = useState(1);
  const query = usePosQuery("/api/restaurant/pos/reports/shifts", { ...filters.params, page, limit: 20 });
  const shifts = query.data?.data?.shifts || [];
  const pagination = query.data?.pagination;

  return (
    <PageShell title={p("shiftsReport")} icon={Clock} query={query}
      tabs={<TypeTabs value={filters.values.orderType} onChange={(type) => { filters.set("orderType", type); setPage(1); }} />}>
      <FilterBar
        fields={REPORT_FIELDS}
        filters={{ ...filters, reset: () => { filters.reset(); setPage(1); } }}
        onChange={(key, value) => { filters.set(key, value); setPage(1); }}
        hint={p("todayHint")}
      />
      {shifts.map((shift) => <Shift key={`${shift.shiftId}-${shift.date}`} shift={shift} />)}
      {query.isSuccess && !shifts.length && <p className="py-10 text-center text-sm text-slate-600 dark:text-slate-400">{p("noData")}</p>}
      <Pager page={page} totalPages={pagination?.totalPages} onPage={setPage} />
    </PageShell>
  );
}
