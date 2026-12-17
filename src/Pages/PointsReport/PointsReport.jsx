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
  sortBy: "createdAt",
};

const TRANSACTION_FILTERS = {
  ...REPORT_FILTERS,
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
          <PointsReportTable
            data={reportQuery.data?.items ?? []}
            isLoading={reportQuery.isLoading || reportQuery.isFetching}
            pagination={reportPagination}
            setPagination={setReportPagination}
            pageCount={reportQuery.data?.totalPages ?? 1}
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
            data={transactionQuery.data?.items ?? []}
            isLoading={
              transactionQuery.isLoading || transactionQuery.isFetching
            }
            pagination={transactionPagination}
            setPagination={setTransactionPagination}
            pageCount={transactionQuery.data?.totalPages ?? 1}
          />
        </>
      )}
    </div>
  );
}
