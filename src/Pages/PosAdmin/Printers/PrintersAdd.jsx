import React, { useState } from "react";
import { useQueries } from "@tanstack/react-query";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import api from "@/api/axios";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/restaurant/printers";
const ROUTE = "/printers";
const QUERY_KEY = "printers";
const TITLE = "Printers";
const OPTION_SOURCES = [
  { name: "branches", url: "/api/restaurant/branches", label: "name", value: "id" },
];
const FIELDS = [
  { name: "name", label: "Name", required: true },
  {
    name: "type",
    label: "Type",
    type: "select",
    required: true,
    options: [
      { value: "network", label: "Network" },
      { value: "usb", label: "USB" },
    ],
  },
  { name: "ip", label: "IP", required: true },
  { name: "port", label: "Port", type: "number", required: true },
  {
    name: "branchId",
    label: "Branch",
    type: "combobox",
    required: true,
    source: "branches",
  },
];

// Used for network printers, which have no port input on the form
const DEFAULT_NETWORK_PORT = 9100;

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

export default function PrintersAdd() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const branchId = location.state?.branchId;
  const [selectedType, setSelectedType] = useState(null);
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
  const record = id ? findRecord(detailQuery.data) : null;
  const savedType = record?.type?.toLowerCase();
  const type = selectedType ?? savedType ?? "network";

  // IP is shown for network printers only, port for USB printers only
  const fields = FIELDS.filter(
    (field) => !(field.name === "ip" && type !== "network") && !(field.name === "port" && type !== "usb")
  ).map((field) => {
    if (field.name === "type") return { ...field, onChange: setSelectedType };
    return field.source ? { ...field, options: sourceOptions[field.source] || [] } : field;
  });

  const initialData = id
    ? record && { ...record, type: savedType }
    : { type: "network" };

  const transformPayload = ({ name, type, ip, port, branchId }) => {
    const payload = { name, type, branchId };
    if (type === "usb") return { ...payload, port };
    return { ...payload, ip, port: Number.isFinite(port) ? port : DEFAULT_NETWORK_PORT };
  };

  return (
    <AddPage
      title={TITLE}
      apiUrl={API_URL}
      queryKey={QUERY_KEY}
      method={id ? "PUT" : "POST"}
      fields={fields}
      initialData={initialData}
      transformPayload={transformPayload}
      onSuccessAction={() => navigate(ROUTE)}
    />
  );
}