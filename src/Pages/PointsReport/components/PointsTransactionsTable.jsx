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
      accessorKey: "customer.name",
      header: t("customer") || "Customer",
      cell: ({ row }) => row.original.customer?.name || "-",
    },
    {
      accessorKey: "customer.phone",
      header: t("phone") || "Phone",
      cell: ({ row }) => row.original.customer?.phone || "-",
    },
    {
      accessorKey: "branch.name",
      header: t("branch") || "Branch",
      cell: ({ row }) => row.original.branch?.name || "-",
    },
    {
      accessorKey: "type",
      header: t("transactionType") || "Transaction Type",
      cell: ({ row }) => getTypeLabel(row.original.type, t),
    },
    {
      accessorKey: "change",
      header: t("points") || "Points",
      cell: ({ row }) => {
        const change = row.original.change ?? 0;
        return (
          <span dir="ltr" className={change < 0 ? "text-red-600" : "text-green-600"}>
            {change > 0 ? `+${change}` : change}
          </span>
        );
      },
    },
    {
      accessorKey: "balanceBefore",
      header: t("balanceBefore") || "Balance Before",
      cell: ({ row }) => row.original.balanceBefore ?? "-",
    },
    {
      accessorKey: "balanceAfter",
      header: t("balanceAfter") || "Balance After",
      cell: ({ row }) => row.original.balanceAfter ?? "-",
    },
    {
      accessorKey: "order.orderNumber",
      header: t("orderNumber") || "Order Number",
      cell: ({ row }) => row.original.order?.orderNumber || "-",
    },
    {
      accessorKey: "createdAt",
      header: t("date") || "Date",
      cell: ({ row }) => formatDate(row.original.createdAt),
    },
    {
      accessorKey: "note",
      header: t("description") || "Description",
      cell: ({ row }) => row.original.note || "-",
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