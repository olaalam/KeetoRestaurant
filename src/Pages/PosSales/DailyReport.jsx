import React, { useState } from "react";
import { CalendarDays } from "lucide-react";
import { FilterBar, PageShell, SalesSummary, SimpleTable, TypeTabs, useFilters, usePosQuery, usePosText } from "./shared";

export const REPORT_FIELDS = [
  ["from", "date"],
  ["to", "date"],
  ["branchId", "branch"],
  ["cashPointId", "cashPoint"],
  ["cashierManId", "cashierMan"],
  ["shiftId", "shift"],
  ["groupModuleId", "platform"],
  ["financialAccountId", "account"],
];

export default function DailyReport() {
  const { p, money } = usePosText();
  const filters = useFilters();
  const query = usePosQuery("/api/restaurant/pos/reports/daily", filters.params);
  const report = query.data?.data;
  const [date, setDate] = useState("");
  const day = report?.days?.find((d) => d.date === date);

  return (
    <PageShell title={p("dailyReport")} icon={CalendarDays} query={query}
      tabs={<TypeTabs value={filters.values.orderType} onChange={(type) => filters.set("orderType", type)} />}>
      <FilterBar fields={REPORT_FIELDS} filters={filters} onChange={filters.set} hint={p("todayHint")} />
      {report?.total && (
        <>
          <SalesSummary data={report.total} />
          <SimpleTable
            title={p("days")}
            rows={report.days}
            columns={[
              [p("date"), (r) => (
                <button type="button" className="font-semibold text-blue-600 hover:underline"
                  aria-expanded={date === r.date} onClick={() => setDate(date === r.date ? "" : r.date)}>
                  {r.date}
                </button>
              )],
              [p("ordersCount"), (r) => r.ordersCount],
              [p("totalSales"), (r) => money(r.totalSales)],
              [p("refunds"), (r) => money(r.refunds)],
              [p("netSales"), (r) => money(r.netSales)],
              [p("moneyReceived"), (r) => money(r.moneyReceived)],
            ]}
          />
          {day && (
            <section className="space-y-3 rounded-2xl border border-primary/30 p-4">
              <h2 className="font-bold">{p("detailsOf")} {day.date}</h2>
              <SalesSummary data={day} />
            </section>
          )}
        </>
      )}
    </PageShell>
  );
}
