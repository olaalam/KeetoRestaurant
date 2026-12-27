import React from "react";
import { useQueries } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "@/api/axios";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/restaurant/captain-orders";
const ROUTE = "/captains";
const QUERY_KEY = "captain-orders";
const TITLE = "Captains";
const DEFAULT_DATA = { status: true };
const OPTION_SOURCES = [
  { name: "branches", url: "/api/restaurant/branches", label: "name", value: "id" },
  { name: "halls", url: "/api/restaurant/halls", label: "name", value: "id" },
];
const FIELDS = [
  { name: "name", label: "Name", required: true },
  { name: "user_name", label: "Username", required: true },
  { name: "phone", label: "Phone", required: true },
  { name: "password", label: "Password", type: "password" },
  {
    name: "branch_id",
    label: "Branch",
    type: "combobox",
    required: true,
    source: "branches",
  },
  { name: "hall_ids", label: "Hall IDs (JSON array)", required: true },
  { name: "status", label: "Status", type: "switch" },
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

export default function CaptainsAdd() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const branchId = location.state?.branchId;
  const detailQuery = useGet(
    [QUERY_KEY, id, branchId],
    id ? `${API_URL}/${id}` : null,
    branchId != null ? { branchId } : {},
    { enabled: !!id }
  );
  const optionQueries = useQueries({
    queries: OPTION_SOURCES.map((source) => ({
      queryKey: [source.name],
      queryFn: async () => {
        const response = await api.get(source.url);
        return findArray(response.data) || [];
      },
    })),
  });

  if (id && detailQuery.isLoading) return <LoadingSpinner />;

  const sourceOptions = Object.fromEntries(
    OPTION_SOURCES.map((source, index) => [
      source.name,
      (optionQueries[index]?.data || []).map((item) => ({
        value: item[source.value],
        label: item[source.label],
      })),
    ])
  );
  const fields = FIELDS.map((field) =>
    field.source ? { ...field, options: sourceOptions[field.source] || [] } : field
  );

  return (
    <AddPage
      title={TITLE}
      apiUrl={API_URL}
      queryKey={QUERY_KEY}
      method={id ? "PUT" : "POST"}
      fields={fields}
      initialData={id ? findRecord(detailQuery.data) : DEFAULT_DATA}
      transformPayload={(payload) => {
        const result = { ...payload };
        ["hall_ids"].forEach((field) => {
          if (typeof result[field] === "string") result[field] = JSON.parse(result[field]);
        });
        return result;
      }}
      onSuccessAction={() => navigate(ROUTE)}
    />
  );
}
