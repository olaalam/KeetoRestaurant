import React from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/restaurant/group-modules";
const ROUTE = "/platforms";
const QUERY_KEY = "group-modules";
const TITLE = "Platforms";
const COLUMNS = [
  { name: "groupName", label: "Name" },
  { name: "percentageType", label: "Percentage Type" },
  { name: "percentage", label: "Percentage" },
  { name: "due", label: "Due" },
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

export default function Platforms() {
  const navigate = useNavigate();
  const { data, isLoading } = useGet(QUERY_KEY, API_URL);
  const rows = findArray(data) || [];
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
        onEdit={(row) => navigate(`${ROUTE}/edit/${row.id}`)}
      />
    </div>
  );
}
