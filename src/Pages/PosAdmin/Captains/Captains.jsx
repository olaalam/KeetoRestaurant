import React from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/restaurant/captain-orders";
const ROUTE = "/captains";
const QUERY_KEY = "captain-orders";
const TITLE = "Captains";
const COLUMNS = [
  { name: "name", label: "Name" },
  { name: "user_name", label: "Username" },
  { name: "phone", label: "Phone" },
  { name: "branch_id", label: "Branch" },
  { name: "status", label: "Status" },
];

const findArray = (value) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;
  for (const item of Object.values(value)) {
    const result = findArray(item);
    if (result) return result;
  }
  return null;
};

const flattenRecord = (record) => {
  if (!record || typeof record !== "object") return record;
  const flattened = { ...record };
  Object.values(record).forEach((value) => {
    if (value && typeof value === "object" && !Array.isArray(value) && value.id != null) {
      Object.assign(flattened, value);
    }
  });
  return flattened;
};

export default function Captains() {
  const navigate = useNavigate();
  const { data, isLoading } = useGet(QUERY_KEY, API_URL);
  const rows = (findArray(data) || []).map(flattenRecord);
  const columns = COLUMNS.map(({ name, label }) => ({
    accessorKey: name,
    header: label,
  }));

  return (
    <div className="container mx-auto py-2">
      <GenericDataTable
        title={TITLE}
        columns={columns}
        data={rows}
        isLoading={isLoading}
        queryKey={QUERY_KEY}
        editApiUrl={API_URL}
        deleteApiUrl={API_URL}
        onAdd={() => navigate(`${ROUTE}/add`)}
        onEdit={(row) =>
          navigate(`${ROUTE}/edit/${row.id}`, {
            state:
              row.branchId != null || row.branch_id != null
                ? { branchId: row.branchId ?? row.branch_id }
                : undefined,
          })
        }
      />
    </div>
  );
}
