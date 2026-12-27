import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/restaurant/group-modules";
const ROUTE = "/platforms";
const QUERY_KEY = "group-modules";
const TITLE = "Platforms";
const DEFAULT_DATA = {
  percentageType: "increase",
  due: true,
  status: "active",
};
const STATUS_OPTIONS = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
];
const FIELDS = [
  { name: "groupName", label: "Name", required: true },
  {
    name: "percentageType",
    label: "Percentage Type",
    type: "select",
    required: true,
    options: [
      { value: "increase", label: "Increase" },
      { value: "decrease", label: "Decrease" },
    ],
  },
  {
    name: "percentage",
    label: "Percentage",
    type: "number",
    required: true,
  },
  { name: "due", label: "Due", type: "switch" },
  {
    name: "status",
    label: "Status",
    type: "select",
    required: true,
    options: STATUS_OPTIONS,
  },
];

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

export default function PlatformsAdd() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading } = useGet(
    [QUERY_KEY, id],
    id ? `${API_URL}/${id}` : null
  );

  if (id && isLoading) return <LoadingSpinner />;

  return (
    <AddPage
      title={TITLE}
      apiUrl={API_URL}
      queryKey={QUERY_KEY}
      method={id ? "PUT" : "POST"}
      fields={FIELDS}
      initialData={id ? findRecord(data) : DEFAULT_DATA}
      onSuccessAction={() => navigate(ROUTE)}
    />
  );
}
