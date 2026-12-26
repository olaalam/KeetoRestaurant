import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import api from "@/api/axios";
import GenericDataTable from "@/components/GenericDataTable";
import { POS_ADMIN_FEATURES } from "@/config/posAdminFeatures";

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

  for (const value of Object.values(record)) {
    if (
      value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      value.id != null
    ) {
      Object.assign(flattened, value);
    }
  }
  return flattened;
};

export default function PosAdminList({ featureKey }) {
  const feature = POS_ADMIN_FEATURES[featureKey];
  const navigate = useNavigate();

  const listQuery = useQuery({
    queryKey: [feature.queryKey],
    queryFn: async () => {
      const response = await api.get(feature.apiUrl);
      return findArray(response.data) || [];
    },
  });

  const rows = (listQuery.data || []).map(flattenRecord);
  const columns = feature.columns.map((column) => ({
    accessorKey: column.name,
    header: column.label,
  }));

  const handleEdit = (row) => {
    const branchId = row.branchId ?? row.branch_id;
    navigate(`/${feature.routePath}/edit/${row.id}`, {
      state: branchId != null ? { branchId } : undefined,
    });
  };

  return (
    <div className="container mx-auto py-2">
      <GenericDataTable
        title={feature.title}
        columns={columns}
        data={rows}
        isLoading={listQuery.isLoading}
        queryKey={feature.queryKey}
        editApiUrl={feature.apiUrl}
        deleteApiUrl={feature.apiUrl}
        onAdd={() => navigate(`/${feature.routePath}/add`)}
        onEdit={handleEdit}
      />
    </div>
  );
}
