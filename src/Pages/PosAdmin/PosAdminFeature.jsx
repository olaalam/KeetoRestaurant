import React from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "@/api/axios";
import AddPage from "@/components/AddPage";
import GenericDataTable from "@/components/GenericDataTable";
import LoadingSpinner from "@/components/LoadingSpinner";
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

const findRecord = (value) => {
  if (!value || typeof value !== "object") return null;
  if (!Array.isArray(value) && value.id != null) return value;
  if (Array.isArray(value)) return findRecord(value[0]);

  for (const item of Object.values(value)) {
    const result = findRecord(item);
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

const parseJsonFields = (payload, jsonFields = []) => {
  const result = { ...payload };
  for (const field of jsonFields) {
    if (typeof result[field] === "string") {
      result[field] = JSON.parse(result[field]);
    }
  }
  return result;
};

export default function PosAdminFeature({ featureKey, mode = "auto" }) {
  const feature = POS_ADMIN_FEATURES[featureKey];
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isList = mode === "list";
  const isEdit = mode === "form" && location.pathname.includes("/edit/");
  const isAdd = mode === "form" && location.pathname.endsWith("/add");

  const listQuery = useQuery({
    queryKey: [feature.queryKey],
    queryFn: async () => {
      const response = await api.get(feature.apiUrl);
      return findArray(response.data) || [];
    },
    enabled: isList || (mode === "auto" && !isEdit && !isAdd),
  });

  const detailQuery = useQuery({
    queryKey: [feature.queryKey, id],
    queryFn: async () => {
      const response = await api.get(`${feature.apiUrl}/${id}`);
      return findRecord(response.data);
    },
    enabled: isEdit && !!id,
  });

  const optionSources = feature.optionSources || [];
  const optionQueries = useQueries({
    queries: optionSources.map((source) => ({
      queryKey: [source.name],
      queryFn: async () => {
        const response = await api.get(source.url);
        return findArray(response.data) || [];
      },
    })),
  });

  if (isEdit || isAdd || (mode === "auto" && (isEdit || isAdd))) {
    if (isEdit && detailQuery.isLoading) return <LoadingSpinner />;

    const sourceOptions = Object.fromEntries(
      optionSources.map((source, index) => [
        source.name,
        (optionQueries[index]?.data || []).map((item) => ({
          value: item[source.value],
          label: item[source.label],
        })),
      ]),
    );

    const fields = feature.fields.map((field) =>
      field.source
        ? { ...field, options: sourceOptions[field.source] || [] }
        : field,
    );

    const initialData = isEdit
      ? detailQuery.data
      : feature.defaultData || {};

    return (
      <AddPage
        title={feature.title}
        apiUrl={feature.apiUrl}
        queryKey={feature.queryKey}
        method={isEdit ? "PUT" : "POST"}
        fields={fields}
        initialData={initialData}
        transformPayload={(payload) =>
          parseJsonFields(payload, feature.jsonFields)
        }
        onSuccessAction={() => navigate(`/${feature.routePath}`)}
      />
    );
  }

  const rows = (listQuery.data || []).map(flattenRecord);
  const columns = feature.columns.map((column) => ({
    accessorKey: column.name,
    header: column.label,
  }));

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
        onEdit={(row) =>
          navigate(`/${feature.routePath}/edit/${row.id}`)
        }
      />
    </div>
  );
}
