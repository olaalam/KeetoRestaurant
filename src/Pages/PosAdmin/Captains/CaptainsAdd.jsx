import React, { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/restaurant/captain-orders";
const ROUTE = "/captains";
const QUERY_KEY = "captain-orders";
const TITLE = "Captains";
const DEFAULT_DATA = { status: true, hall_ids: [] };

const findArray = (value) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;
  for (const item of Object.values(value)) {
    const result = findArray(item);
    if (result) return result;
  }
  return null;
};

export default function CaptainsAdd() {
  const { id } = useParams();
  const navigate = useNavigate();
  const formRef = useRef(null);
  const [selectedBranch, setSelectedBranch] = useState(null);

  const detailQuery = useGet([QUERY_KEY, id], id ? `${API_URL}/${id}` : null);
  const branchesQuery = useGet("captain-branches", "/api/restaurant/branches");
  const hallsQuery = useGet("captain-halls", "/api/restaurant/halls", { limit: 100 });

  if (id && detailQuery.isLoading) return <LoadingSpinner />;

  const record = id ? detailQuery.data?.data?.data : null;
  const branchId = selectedBranch ?? record?.branch?.id;

  // The API returns branch.id, while the form and the payload use branch_id
  const initialData = id
    ? record && {
        id: record.id,
        name: record.name,
        user_name: record.user_name,
        phone: record.phone,
        password: "",
        branch_id: record.branch?.id ?? "",
        hall_ids: record.hall_ids ?? record.hallIds ?? [],
        status: !!record.status,
      }
    : DEFAULT_DATA;

  const branchOptions = (findArray(branchesQuery.data) || []).map((b) => ({
    value: b.id,
    label: b.name,
  }));

  const hallOptions = (findArray(hallsQuery.data) || [])
    .filter((hall) => hall.branch?.id === branchId)
    .map((hall) => ({ value: hall.id, label: hall.name }));

  const changeBranch = (value) => {
    // Halls belong to a branch, so clear them when the branch changes
    if (value !== branchId) formRef.current?.setValue("hall_ids", []);
    setSelectedBranch(value);
  };

  const fields = [
    { name: "name", label: "Name", required: true },
    { name: "user_name", label: "Username", required: true },
    { name: "phone", label: "Phone", required: true },
    { name: "password", label: "Password", type: "password", required: !id },
    {
      name: "branch_id",
      label: "Branch",
      type: "combobox",
      required: true,
      options: branchOptions,
      onChange: changeBranch,
    },
    { name: "hall_ids", label: "Halls", type: "multi-select", required: true, options: hallOptions },
    { name: "status", label: "Status", type: "switch" },
  ];

  const transformPayload = ({ name, user_name, phone, password, branch_id, hall_ids, status }) => ({
    name,
    user_name,
    phone,
    branch_id,
    hall_ids,
    status,
    // An empty password keeps the current one
    ...(password && { password }),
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
    >
      {(methods) => {
        formRef.current = methods;
        return null;
      }}
    </AddPage>
  );
}