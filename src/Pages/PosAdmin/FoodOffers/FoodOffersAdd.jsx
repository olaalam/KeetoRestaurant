import React from "react";
import { useQueries } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "@/api/axios";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/pos/offers";
const ROUTE = "/food-offers";
const QUERY_KEY = "food-offers";
const TITLE = "Food Offers";
const OPTION_SOURCES = [
  { name: "foods", url: "/api/restaurant/food", label: "name", value: "id" },
];
const FIELDS = [
  {
    name: "foodId",
    label: "Food",
    type: "combobox",
    required: true,
    source: "foods",
  },
  {
    name: "offer_price",
    label: "Offer Price",
    type: "number",
    required: true,
  },
  { name: "offer_days", label: "Offer Days (JSON array)", required: true },
  { name: "offer_start", label: "Start Time", required: true },
  { name: "offer_end", label: "End Time", required: true },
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

export default function FoodOffersAdd() {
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
      initialData={id ? findRecord(detailQuery.data) : {}}
      transformPayload={(payload) => {
        const result = { ...payload };
        ["offer_days"].forEach((field) => {
          if (typeof result[field] === "string") result[field] = JSON.parse(result[field]);
        });
        return result;
      }}
      onSuccessAction={() => navigate(ROUTE)}
    />
  );
}
