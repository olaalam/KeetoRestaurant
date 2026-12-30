import React, { useState } from "react";
import { Calculator, Receipt, Scale, TrendingUp } from "lucide-react";
import {
  AutoTable, Badge, CARD, FOCUS, FilterBar, Highlights, PageShell, SimpleTable, useFilters, usePosQuery, usePosText,
} from "./shared";

const FIELDS = [
  ["startDate", "date"], ["endDate", "date"], ["branchId", "branch"],
  ["cashierId", "cashPoint"], ["cashierManId", "cashierMan"], ["shiftId", "shift"],
];

/** A titled list of label / value lines: rows are [label, value, strong] */
function Panel({ title, rows }) {
  return (
    <section className={`${CARD} overflow-hidden`}>
      <h2 className="border-b border-slate-200 px-4 py-3 text-base font-bold dark:border-slate-700">{title}</h2>
      <dl className="divide-y divide-slate-100 text-sm dark:divide-slate-800">
        {rows.map(([name, value, strong]) => (
          <div key={name} className={`flex items-center justify-between gap-4 px-4 py-3 ${strong ? "bg-slate-50 font-bold dark:bg-slate-800" : ""}`}>
            <dt className={strong ? "" : "text-slate-700 dark:text-slate-300"}>{name}</dt>
            <dd className="text-end font-semibold">{value ?? "-"}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function PosSalesReport() {
  const { p, label, money } = usePosText();
  const filters = useFilters();
  const query = usePosQuery("/api/restaurant/report/pos", filters.params);
  const report = query.data?.data;
  const sales = report?.sales;
  const [tab, setTab] = useState("byOrderType");

  const difference = (value, type) => (
    <span className="inline-flex flex-wrap items-center justify-end gap-2">
      {money(value)} {type && <Badge value={type} />}
    </span>
  );
  const share = (row) =>
    Number(sales?.net) > 0 ? `${((Number(row.net) / Number(sales.net)) * 100).toFixed(1)}%` : "-";
  const amounts = [
    [p("ordersCount"), (r) => r.count],
    [p("gross"), (r) => money(r.gross)],
    [p("refunded"), (r) => money(r.refunded)],
    [p("net"), (r) => <b>{money(r.net)}</b>],
    [p("share"), share],
  ];

  const tables = {
    byOrderType: (rows) => <SimpleTable rows={rows} columns={[[p("orderType"), (r) => label(r.orderType)], ...amounts]} />,
    byPlatform: (rows) => (
      <SimpleTable rows={rows} columns={[[p("platform"), (r) => r.name], ...amounts, [p("owedByPlatforms"), (r) => money(r.due)]]} />
    ),
    byFinancialAccount: (rows) => (
      <SimpleTable
        rows={rows}
        columns={[
          [p("account"), (r) => r.name],
          [p("type"), (r) => label(r.type)],
          [p("payments"), (r) => r.payments],
          [p("received"), (r) => money(r.received)],
          [p("refunded"), (r) => money(r.refunded)],
          [p("net"), (r) => <b>{money(r.net)}</b>],
        ]}
      />
    ),
  };
  const titles = {
    byOrderType: "byOrderType", byPlatform: "byPlatform", byFinancialAccount: "byAccount",
    byBranch: "byBranch", byCashPoint: "byCashPoint", byCashier: "byCashier", byDay: "byDay",
  };
  // only the breakdowns that have something to show
  const tabs = Object.keys(titles).filter((key) => report?.[key]?.length);
  const current = tabs.includes(tab) ? tab : tabs[0];

  return (
    <PageShell title={p("salesReport")} icon={TrendingUp} query={query}>
      <FilterBar fields={FIELDS} filters={filters} onChange={filters.set} hint={p("todayHint")} />
      {sales && (
        <>
          {report.startDate && (
            <p className="text-sm text-slate-700 dark:text-slate-300">
              {p("period")}: <b dir="ltr">{report.startDate === report.endDate ? report.startDate : `${report.startDate} → ${report.endDate}`}</b>
            </p>
          )}

          <Highlights
            items={[
              [p("netSales"), money(sales.net), TrendingUp],
              [p("ordersCount"), sales.count, Receipt],
              [p("averageOrder"), money((Number(sales.count) ? Number(sales.net) / Number(sales.count) : 0).toFixed(2)), Calculator],
              [p("difference"), difference(report.cashDifference, report.cashDifferenceType), Scale],
            ]}
          />

          <div className="grid items-start gap-4 lg:grid-cols-2">
            <Panel
              title={p("salesSummary")}
              rows={[
                [p("gross"), money(sales.gross)],
                [p("refunded"), money(sales.refunded)],
                [p("netSales"), money(sales.net), true],
                [p("discounts"), money(sales.discounts)],
                [p("tax"), money(sales.tax)],
                [p("includedTax"), money(sales.includedTax)],
                [p("deliveryFees"), money(sales.deliveryFees)],
                [p("owedByPlatforms"), money(sales.platformDue)],
              ]}
            />
            <div className="space-y-4">
              <Panel
                title={p("drawerCheck")}
                rows={[
                  [p("sessions"), report.sessions],
                  [p("openSessions"), report.openSessions],
                  [p("openingDifference"), difference(report.openingDifference, report.openingDifferenceType)],
                  [p("expectedCash"), money(report.expectedCash)],
                  [p("countedCash"), money(report.countedCash)],
                  [p("difference"), difference(report.cashDifference, report.cashDifferenceType), true],
                ]}
              />
              <SimpleTable
                title={p("followUp")}
                rows={[
                  ["refunds", report.refunds],
                  ["voids", report.voids],
                  ["cancelledOrders", report.cancelled],
                  ["openTables", report.openTables],
                  ["uncollectedDelivery", report.uncollectedDelivery],
                ].map(([key, value]) => ({ id: key, ...value, title: p(key) }))}
                columns={[
                  [p("item"), (r) => r.title],
                  [p("ordersCount"), (r) => r.count ?? r.orders ?? 0],
                  [p("total"), (r) => <b>{money(r.amount)}</b>],
                ]}
              />
            </div>
          </div>

          {current && (
            <section className="space-y-3">
              <h2 className="text-lg font-bold">{p("breakdown")}</h2>
              <div role="group" aria-label={p("breakdown")} className="flex flex-wrap gap-2">
                {tabs.map((key) => (
                  <button key={key} type="button" aria-pressed={current === key} onClick={() => setTab(key)}
                    className={`${FOCUS} min-h-10 rounded-lg border px-4 text-sm font-semibold ${
                      current === key
                        ? "border-primary bg-primary text-slate-900"
                        : "border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                    }`}>
                    {p(titles[key])}
                  </button>
                ))}
              </div>
              {tables[current] ? tables[current](report[current]) : <AutoTable title={p(titles[current])} rows={report[current]} />}
            </section>
          )}
        </>
      )}
    </PageShell>
  );
}
