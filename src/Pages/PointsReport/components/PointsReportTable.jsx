import GenericDataTable from "@/components/GenericDataTable";
import { useTranslation } from "@/hooks/useTranslation";

const getName = (row) =>
  row.userName ||
  row.customerName ||
  row.name ||
  row.phone ||
  row.user?.name ||
  row.user?.phone ||
  "-";

const getBranch = (row) =>
  row.branchName ||
  row.branch?.name ||
  row.branch?.nameAr ||
  row.branchId ||
  "-";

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
      accessorKey: "userName",
      header: t("customer") || "Customer",
      cell: ({ row }) => getName(row.original),
    },
    {
      accessorKey: "phone",
      header: t("phone") || "Phone",
      cell: ({ row }) =>
        row.original.phone || row.original.user?.phone || "-",
    },
    {
      accessorKey: "branchName",
      header: t("branch") || "Branch",
      cell: ({ row }) => getBranch(row.original),
    },
    {
      accessorKey: "totalPoints",
      header: t("totalPoints") || "Total Points",
      cell: ({ row }) =>
        row.original.totalPoints ??
        row.original.earnedPoints ??
        row.original.points ??
        0,
    },
    {
      accessorKey: "availablePoints",
      header: t("availablePoints") || "Available Points",
      cell: ({ row }) =>
        row.original.availablePoints ??
        row.original.currentPoints ??
        row.original.pointsBalance ??
        row.original.balance ??
        0,
    },
    {
      accessorKey: "redeemedPoints",
      header: t("redeemedPoints") || "Redeemed Points",
      cell: ({ row }) =>
        row.original.redeemedPoints ??
        row.original.usedPoints ??
        0,
    },
    {
      accessorKey: "updatedAt",
      header: t("updatedAt") || "Updated At",
      cell: ({ row }) =>
        formatDate(row.original.updatedAt || row.original.createdAt),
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
