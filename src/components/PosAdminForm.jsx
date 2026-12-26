import React from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "@/api/axios";
import AddPage from "@/components/AddPage";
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

const parseJsonFields = (payload, jsonFields = []) => {
  const result = { ...payload };
  for (const field of jsonFields) {
    if (typeof result[field] === "string") {
      result[field] = JSON.parse(result[field]);
    }
  }
  return result;
};

export default function PosAdminForm({ featureKey }) {
  const feature = POS_ADMIN_FEATURES[featureKey];
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEdit = location.pathname.includes("/edit/");
  const branchId = location.state?.branchId;

  const detailQuery = useQuery({
    queryKey: [feature.queryKey, id, branchId],
    queryFn: async () => {
      const response = await api.get(`${feature.apiUrl}/${id}`, {
        params: branchId != null ? { branchId } : undefined,
      });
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

  return (
    <AddPage
      title={feature.title}
      apiUrl={feature.apiUrl}
      queryKey={feature.queryKey}
      method={isEdit ? "PUT" : "POST"}
      fields={fields}
      initialData={isEdit ? detailQuery.data : feature.defaultData || {}}
      transformPayload={(payload) =>
        parseJsonFields(payload, feature.jsonFields)
      }
      onSuccessAction={() => navigate(`/${feature.routePath}`)}
    />
  );
}
