import React from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/pos/offers";
const ROUTE = "/food-offers";
const QUERY_KEY = "food-offers";
const TITLE = "Food Offers";
const COLUMNS = [
  { name: "name", label: "Food" },
  { name: "offer_price", label: "Offer Price" },
  { name: "offer_days", label: "Offer Days" },
  { name: "offer_start", label: "Start" },
  { name: "offer_end", label: "End" },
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

export default function FoodOffers() {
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
        onEdit={(row) => navigate(`${ROUTE}/edit/${row.id}`)}
      />
    </div>
  );
}
