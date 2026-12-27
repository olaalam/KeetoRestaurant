import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/restaurant/hall-tables";
const ROUTE = "/hall-tables";
const QUERY_KEY = "hall-tables";
const TITLE = "Hall Tables";
const DEFAULT_DATA = { status: true };

export default function HallTablesAdd() {
  const { id } = useParams();
  const navigate = useNavigate();
  const detailQuery = useGet([QUERY_KEY, id], id ? `${API_URL}/${id}` : null);
  const hallsQuery = useGet("table-halls", "/api/restaurant/halls", { limit: 100 });

  if (id && detailQuery.isLoading) return <LoadingSpinner />;

  const record = id ? detailQuery.data?.data?.data : null;

  // The API returns hall.id, while the form and the payload use hall_id
  const initialData = id
    ? record && {
        id: record.id,
        tbl_number: record.tbl_number,
        capacity: record.capacity,
        hall_id: record.hall?.id ?? record.hall_id ?? "",
        status: !!record.status,
      }
    : DEFAULT_DATA;

  const fields = [
    { name: "tbl_number", label: "Table Number", required: true },
    { name: "capacity", label: "Capacity", type: "number", required: true },
    {
      name: "hall_id",
      label: "Hall",
      type: "combobox",
      required: true,
      options: (hallsQuery.data?.data?.data ?? []).map((hall) => ({
        value: hall.id,
        label: hall.name,
      })),
    },
    { name: "status", label: "Status", type: "switch" },
  ];

  const transformPayload = ({ tbl_number, capacity, hall_id, status }) => ({
    tbl_number,
    capacity,
    hall_id,
    status,
  });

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