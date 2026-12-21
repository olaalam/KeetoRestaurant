import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/useTranslation";
import {
  usePointsBranches,
  usePointsReport,
  usePointsTransactions,
} from "@/hooks/usePointsReport";
import PointsReportFilters from "./components/PointsReportFilters";
import PointsReportTable from "./components/PointsReportTable";
import PointsTransactionsTable from "./components/PointsTransactionsTable";

const REPORT_FILTERS = {
  search: "",
  branchId: "all",
  startDate: "",
  endDate: "",
  sortOrder: "desc",
  sortBy: "lastActivity",
};

const TRANSACTION_FILTERS = {
  ...REPORT_FILTERS,
  sortBy: "createdAt",
  userId: "",
  type: "all",
};

const buildParams = (filters, pagination) => {
  const params = {
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    sortOrder: filters.sortOrder,
    sortBy: filters.sortBy,
  };

  ["search", "branchId", "startDate", "endDate", "userId", "type"].forEach(
    (key) => {
      if (filters[key] && filters[key] !== "all") params[key] = filters[key];
    }
  );

  return params;
};

// Unwraps the API response down to the level that holds "pagination".
const readResponse = (response) => {
  let node = response;
  while (node && !node.pagination && node.data) node = node.data;

  const body = node?.data ?? node?.items ?? node;

  return {
    items: Array.isArray(body) ? body : body?.customers ?? [],
    summary: body?.summary ?? node?.summary,
    totalPages: node?.pagination?.totalPages ?? node?.totalPages ?? 1,
  };
};

const getSummaryCards = (summary, t) => [
  [t("earnedPoints") || "Earned Points", summary.points?.earned],
  [t("redeemedPoints") || "Redeemed Points", summary.points?.redeemed],
  [t("outstandingBalance") || "Outstanding Balance", summary.points?.outstandingBalance],
  [t("outstandingCost") || "Outstanding Cost", summary.cost?.outstandingCost],
  [t("redeemedCost") || "Redeemed Cost", summary.cost?.redeemedCost],
  [t("customersWithBalance") || "Customers With Balance", summary.customers?.withBalance],
];

export default function PointsReport() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("report");
  const [reportFilters, setReportFilters] = useState(REPORT_FILTERS);
  const [transactionFilters, setTransactionFilters] =
    useState(TRANSACTION_FILTERS);
  const [reportPagination, setReportPagination] = useState({
    pageIndex: 0,
    pageSize: 15,
  });
  const [transactionPagination, setTransactionPagination] = useState({
    pageIndex: 0,
    pageSize: 15,
  });

  const reportParams = useMemo(
    () => buildParams(reportFilters, reportPagination),
    [reportFilters, reportPagination]
  );
  const transactionParams = useMemo(
    () => buildParams(transactionFilters, transactionPagination),
    [transactionFilters, transactionPagination]
  );

  const { data: branches = [] } = usePointsBranches();
  const reportQuery = usePointsReport(reportParams, {
    enabled: activeTab === "report",
  });
  const transactionQuery = usePointsTransactions(transactionParams, {
    enabled: activeTab === "transactions",
  });

  const report = readResponse(reportQuery.data);
  const transactions = readResponse(transactionQuery.data);

  const updateFilters = (setFilters, setPagination, key, value) => {
    setFilters((previous) => ({ ...previous, [key]: value }));
    setPagination((previous) => ({ ...previous, pageIndex: 0 }));
  };
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          {t("pointsReport") || "Points Report"}
        </h1>
        <p className="text-sm text-slate-500">
          {t("pointsReportDescription") ||
            "Review points balances and customer point transactions."}
        </p>
      </div>

      <div className="flex gap-2">
        <Button
          variant={activeTab === "report" ? "default" : "outline"}
          onClick={() => setActiveTab("report")}
        >
          {t("pointsReport") || "Points Report"}
        </Button>
        <Button
          variant={activeTab === "transactions" ? "default" : "outline"}
          onClick={() => setActiveTab("transactions")}
        >
          {t("pointsTransactions") || "Points Transactions"}
        </Button>
      </div>

      {activeTab === "report" ? (
        <>
          <PointsReportFilters
            filters={reportFilters}
            branches={branches}
            onChange={(key, value) =>
              updateFilters(
                setReportFilters,
                setReportPagination,
                key,
                value
              )
            }
            onReset={() => {
              setReportFilters(REPORT_FILTERS);
              setReportPagination({ pageIndex: 0, pageSize: 15 });
            }}
          />
          {report.summary && (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
              {getSummaryCards(report.summary, t).map(([label, value]) => (
                <div
                  key={label}
                  className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-100 shadow-sm"
                >
                  <p className="text-sm text-slate-500">{label}</p>
                  <p className="text-2xl font-bold">{value ?? 0}</p>
                </div>
              ))}
            </div>
          )}
          <PointsReportTable
            data={report.items}
            isLoading={reportQuery.isLoading || reportQuery.isFetching}
            pagination={reportPagination}
            setPagination={setReportPagination}
            pageCount={report.totalPages}
          />
        </>
      ) : (
        <>
          <PointsReportFilters
            transaction
            filters={transactionFilters}
            branches={branches}
            onChange={(key, value) =>
              updateFilters(
                setTransactionFilters,
                setTransactionPagination,
                key,
                value
              )
            }
            onReset={() => {
              setTransactionFilters(TRANSACTION_FILTERS);
              setTransactionPagination({ pageIndex: 0, pageSize: 15 });
            }}
          />
          <PointsTransactionsTable
            data={transactions.items}
            isLoading={
              transactionQuery.isLoading || transactionQuery.isFetching
            }
            pagination={transactionPagination}
            setPagination={setTransactionPagination}
            pageCount={transactions.totalPages}
          />
        </>
      )}
    </div>
  );
}