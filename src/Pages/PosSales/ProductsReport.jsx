import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package, Receipt, ShoppingBag, TrendingUp, Undo2 } from "lucide-react";
import api from "@/api/axios";
import { REPORT_FIELDS } from "./DailyReport";
import { FilterBar, Highlights, PageShell, Pager, SimpleTable, TypeTabs, useFilters, usePosQuery, usePosText } from "./shared";

export default function ProductsReport() {
  const { p, money, name } = usePosText();
  const filters = useFilters();
  const [page, setPage] = useState(1);
  const query = usePosQuery("/api/restaurant/pos/reports/products", {
    ...filters.params,
    page,
    limit: 15,
  });
  const report = query.data?.data;

  // Same key as the food pages' select call
  const { data: categories } = useQuery({
    queryKey: ["pos-options", "food-categories"],
    queryFn: async () => (await api.get("/api/restaurant/food/select")).data?.data?.data?.categories || [],
    retry: false,
  });
  const fields = [
    ["search", "search"],
    ...REPORT_FIELDS,
    ["categoryId", "category", (categories || []).map((c) => ({ value: c.id, label: name(c) }))],
    ["sortBy", "sortBy"],
  ];
  const firstPage = () => setPage(1);

  const columns = [
    [p("product"), (r) => (
      <div className="flex items-center gap-3">
        {r.image ? (
          <img src={r.image} alt="" className="h-12 w-12 rounded-lg object-cover" />
        ) : (
          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
            <Package className="h-5 w-5" />
          </span>
        )}
        <b>{name(r)}</b>
      </div>
    )],
    [p("category"), (r) => r.categoryName],
    [p("ordersCount"), (r) => r.ordersCount],
    [p("quantitySold"), (r) => r.quantitySold],
    [p("quantityRefunded"), (r) => r.quantityRefunded],
    [p("netQuantity"), (r) => <b>{r.netQuantity}</b>],
    [p("netSales"), (r) => <b className="text-slate-900 dark:text-white">{money(r.netSales)}</b>],
  ];

  return (
    <PageShell title={p("productsReport")} icon={Package} query={query}
      tabs={<TypeTabs value={filters.values.orderType} onChange={(type) => { filters.set("orderType", type); firstPage(); }} />}>
      <FilterBar
        fields={fields}
        filters={{ ...filters, reset: () => { filters.reset(); firstPage(); } }}
        onChange={(key, value) => { filters.set(key, value); firstPage(); }}
        hint={p("todayHint")}
      />
      {report?.total && (
        <>
          <Highlights
            items={[
              [p("netSales"), money(report.total.netSales), TrendingUp],
              [p("netQuantity"), report.total.netQuantity, ShoppingBag],
              [p("productsCount"), report.total.productsCount, Receipt],
              [p("quantityRefunded"), report.total.quantityRefunded, Undo2],
            ]}
          />
          <p className="text-xs text-slate-600">{p("productsNote")}</p>
        </>
      )}
      <SimpleTable rows={report?.products || []} columns={columns} loading={query.isFetching} />
      <Pager page={page} totalPages={query.data?.pagination?.totalPages} onPage={setPage} />
    </PageShell>
  );
}
