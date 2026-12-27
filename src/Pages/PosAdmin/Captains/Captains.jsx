import React from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { Switch } from "@/components/ui/switch";
import { useGet } from "@/hooks/useGet";
import { usePost } from "@/hooks/usePost";

const API_URL = "/api/restaurant/captain-orders";
const ROUTE = "/captains";
const QUERY_KEY = "captain-orders";
const TITLE = "Captains";

function StatusSwitch({ captain }) {
  const toggle = usePost(`${API_URL}/${captain.id}/toggle-status`, "patch", QUERY_KEY);

  return (
    <Switch
      checked={captain.status === true}
      disabled={toggle.isPending}
      onCheckedChange={() => toggle.mutate()}
      aria-label={`${captain.name} status`}
    />
  );
}

const COLUMNS = [
  {
    accessorKey: "name",
    header: "Name",
    cell: ({ row }) => (
      <div className="flex items-center justify-center gap-3">
        {row.original.image && (
          <img src={row.original.image} alt="" className="h-9 w-9 rounded-full border object-cover" />
        )}
        <span>{row.original.name}</span>
      </div>
    ),
  },
  { accessorKey: "user_name", header: "Username" },
  { accessorKey: "phone", header: "Phone" },
  {
    id: "branch",
    accessorFn: (row) => row.branch?.name ?? "-",
    header: "Branch",
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <StatusSwitch captain={row.original} />,
  },
];

export default function Captains() {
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
        onEdit={(row) =>
          navigate(`${ROUTE}/edit/${row.id}`, {
            state: { branchId: row.branch?.id },
          })
        }
      />
    </div>
  );
}