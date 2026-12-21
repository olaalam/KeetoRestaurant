import GenericDataTable from "@/components/GenericDataTable";
import { useTranslation } from "@/hooks/useTranslation";

const formatDate = (value) =>
  value ? new Date(value).toLocaleString() : "-";

export default function PointsReportTable({
  data,
  isLoading,
  pagination,
  setPagination,
  pageCount,
}) {
  const { t } = useTranslation();

  const columns = [
    {
      accessorKey: "name",
      header: t("customer") || "Customer",
      cell: ({ row }) => row.original.name || "-",
    },
    {
      accessorKey: "phone",
      header: t("phone") || "Phone",
      cell: ({ row }) => row.original.phone || "-",
    },
    {
      accessorKey: "totalOrders",
      header: t("totalOrders") || "Total Orders",
      cell: ({ row }) => row.original.totalOrders ?? 0,
    },
    {
      accessorKey: "balance",
      header: t("balance") || "Balance",
      cell: ({ row }) => row.original.balance ?? 0,
    },
    {
      accessorKey: "balanceCost",
      header: t("balanceCost") || "Balance Cost",
      cell: ({ row }) => row.original.balanceCost ?? 0,
    },
    {
      accessorKey: "earned",
      header: t("earnedPoints") || "Earned Points",
      cell: ({ row }) => row.original.earned ?? 0,
    },
    {
      accessorKey: "redeemed",
      header: t("redeemedPoints") || "Redeemed Points",
      cell: ({ row }) => row.original.redeemed ?? 0,
    },
    {
      accessorKey: "redemptions",
      header: t("redemptions") || "Redemptions",
      cell: ({ row }) => row.original.redemptions ?? 0,
    },
    {
      accessorKey: "redeemedCost",
      header: t("redeemedCost") || "Redeemed Cost",
      cell: ({ row }) => row.original.redeemedCost ?? 0,
    },
    {
      accessorKey: "lastActivityAt",
      header: t("lastActivity") || "Last Activity",
      cell: ({ row }) => formatDate(row.original.lastActivityAt),
    },
  ];

  return (
    <GenericDataTable
      title={t("pointsReport") || "Points Report"}
      columns={columns}
      data={data}
      isLoading={isLoading}
      queryKey="points-report"
      actions={false}
      hideSearch
      pagination={pagination}
      setPagination={setPagination}
      pageCount={pageCount}
    />
  );
}