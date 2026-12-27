import React from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { Switch } from "@/components/ui/switch";
import { useGet } from "@/hooks/useGet";
import { usePost } from "@/hooks/usePost";

const API_URL = "/api/restaurant/hall-tables";
const ROUTE = "/hall-tables";
const QUERY_KEY = "hall-tables";
const TITLE = "Hall Tables";

function StatusSwitch({ table }) {
  const toggle = usePost(`${API_URL}/${table.id}/toggle-status`, "patch", QUERY_KEY);

  return (
    <Switch
      checked={table.status === true}
      disabled={toggle.isPending}
      onCheckedChange={() => toggle.mutate()}
      aria-label={`${table.tbl_number} status`}
    />
  );
}

const COLUMNS = [
  { accessorKey: "tbl_number", header: "Table Number" },
  { accessorKey: "capacity", header: "Capacity" },
  { id: "hall", accessorFn: (row) => row.hall?.name ?? "-", header: "Hall" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusSwitch table={row.original} />,
  },
];

export default function HallTables() {
  const navigate = useNavigate();
  const { data, isLoading } = useGet(QUERY_KEY, API_URL, { limit: 100 });
  const rows = data?.data?.data ?? [];

  return (
    <div className="container mx-auto py-2">
      <GenericDataTable
        title={TITLE}
        columns={COLUMNS}
        data={rows}
        isLoading={isLoading}
        queryKey={QUERY_KEY}
        deleteApiUrl={API_URL}
        onAdd={() => navigate(`${ROUTE}/add`)}
        onEdit={(row) => navigate(`${ROUTE}/edit/${row.id}`)}
      />
    </div>
  );
}