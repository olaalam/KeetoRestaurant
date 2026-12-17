import GenericDataTable from "@/components/GenericDataTable";
import { useTranslation } from "@/hooks/useTranslation";

const formatDate = (value) =>
  value ? new Date(value).toLocaleString() : "-";

const getTypeLabel = (type, t) => {
  if (type === "earn") return t("earn") || "Earn";
  if (type === "redeem") return t("redeem") || "Redeem";
  if (type === "manual_adjust") return t("manualAdjust") || "Manual Adjust";
  return type || "-";
};

export default function PointsTransactionsTable({
  data,
  isLoading,
  pagination,
  setPagination,
  pageCount,
}) {
  const { t } = useTranslation();

  const columns = [
    {
      accessorKey: "userName",
      header: t("customer") || "Customer",
      cell: ({ row }) =>
        row.original.userName ||
        row.original.user?.name ||
        row.original.user?.phone ||
        row.original.userId ||
        "-",
    },
    {
      accessorKey: "branchName",
      header: t("branch") || "Branch",
      cell: ({ row }) =>
        row.original.branchName ||
        row.original.branch?.name ||
        row.original.branchId ||
        "-",
    },
    {
      accessorKey: "type",
      header: t("transactionType") || "Transaction Type",
      cell: ({ row }) => getTypeLabel(row.original.type, t),
    },
    {
      accessorKey: "points",
      header: t("points") || "Points",
      cell: ({ row }) =>
        row.original.points ??
        row.original.amount ??
        row.original.pointsChange ??
        0,
    },
    {
      accessorKey: "balanceAfter",
      header: t("balanceAfter") || "Balance After",
      cell: ({ row }) =>
        row.original.balanceAfter ??
        row.original.pointsBalance ??
        row.original.balance ??
        "-",
    },
    {
      accessorKey: "createdAt",
      header: t("date") || "Date",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      accessorKey: "description",
      header: t("description") || "Description",
      cell: ({ row }) => row.original.description || row.original.reason || "-",
    },
  ];

  return (
    <GenericDataTable
      title={t("pointsTransactions") || "Points Transactions"}
      columns={columns}
      data={data}
      isLoading={isLoading}
      queryKey="points-report-transactions"
      actions={false}
      hideSearch
      pagination={pagination}
      setPagination={setPagination}
      pageCount={pageCount}
    />
  );
}
