import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ClipboardList, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge, FilterBar, PageShell, Pager, SimpleTable, TypeTabs, useFilters, usePosQuery, usePosText } from "./shared";

const FIELDS = [
  ["search", "search"],
  ["from", "date"],
  ["to", "date"],
  ["paymentStatus", "paymentStatus"],
  ["branchId", "branch"],
  ["cashPointId", "cashPoint"],
  ["cashierManId", "cashierMan"],
  ["groupModuleId", "platform"],
];

export default function PosOrders() {
  const { p, label, money, dateTime, isRTL } = usePosText();
  const navigate = useNavigate();
  // ?sessionId=… comes from a drawer in the shifts report
  const [searchParams, setSearchParams] = useSearchParams();
  const sessionId = searchParams.get("sessionId");
  const filters = useFilters();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const base = { ...filters.params, ...(sessionId && { sessionId }) };
  const list = usePosQuery("/api/restaurant/pos/orders", {
    ...base,
    ...(status && { status }),
    page,
    limit: 15,
  });
  // The numbers ignore the status filter so every status stays selectable
  const numbers = usePosQuery("/api/restaurant/pos/orders/numbers", base).data?.data;
  // The tab counts ignore the chosen type, otherwise the other tabs would show 0
  const { orderType: _type, ...withoutType } = base;
  const allNumbers = usePosQuery("/api/restaurant/pos/orders/numbers", withoutType).data?.data;

  const firstPage = () => setPage(1);
  const onFilter = (key, value) => { filters.set(key, value); firstPage(); };
  const reset = () => { filters.reset(); setStatus(""); setSearchParams({}); firstPage(); };

  const columns = [
    [p("number"), (r) => <span className="text-base font-bold">#{r.dailyOrderNumber}</span>],
    [p("orderNumber"), (r) => <span className="text-xs text-slate-600">{r.orderNumber}</span>],
    [p("orderType"), (r) => `${label(r.orderType)}${r.tableNumber ? ` · ${r.tableNumber}` : ""}`],
    [p("status"), (r) => <Badge value={r.status} />],
    [p("payment"), (r) => (
      <Badge value={r.paymentStatus}>{(isRTL ? r.paymentNameAr : r.paymentName) || label(r.paymentStatus)}</Badge>
    )],
    [p("total"), (r) => <b>{money(r.totalAmount)}</b>],
    [p("cashier"), (r) => r.cashierName],
    [p("branch"), (r) => r.branchName],
    [p("date"), (r) => dateTime(r.createdAt)],
    [p("view"), (r) => (
      <Button size="icon" variant="outline" className="rounded-full" aria-label={p("view")}
        onClick={() => navigate(`/pos/orders/${r.id}`)}>
        <Eye size={18} />
      </Button>
    )],
  ];

  const statuses = Object.entries(numbers?.statusCounts || {});
  const chip = (value, text) => (
    <Button key={value || "all"} type="button" size="sm" className="rounded-full"
      variant={status === value ? "default" : "outline"} aria-pressed={status === value}
      onClick={() => { setStatus(value); firstPage(); }}>
      {text}
    </Button>
  );

  return (
    <PageShell
      title={p("orders")}
      icon={ClipboardList}
      query={list}
      tabs={
        <TypeTabs
          value={filters.values.orderType}
          onChange={(type) => onFilter("orderType", type)}
          counts={allNumbers && { "": allNumbers.totalOrders, ...allNumbers.typeCounts }}
        />
      }
    >
      <FilterBar fields={FIELDS} filters={{ ...filters, reset }} onChange={onFilter} />
      <div className="flex flex-wrap gap-2">
        {chip("", p("all"))}
        {statuses.map(([value, count]) => chip(value, `${label(value)} (${count})`))}
      </div>
      <SimpleTable rows={Array.isArray(list.data?.data) ? list.data.data : []} columns={columns} loading={list.isFetching} />
      <Pager page={page} totalPages={list.data?.pagination?.totalPages} onPage={setPage} />
    </PageShell>
  );
}
