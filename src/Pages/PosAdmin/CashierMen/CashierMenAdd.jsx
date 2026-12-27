import React, { useMemo } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useGet } from "@/hooks/useGet";
import { useTranslation } from "@/hooks/useTranslation";

const API_URL = "/api/restaurant/cashier-men";
const BRANCHES_URL = "/api/restaurant/branches"; // assumed endpoint
const ROUTE = "/cashier-men";
const QUERY_KEY = "cashierMen";

// The API wraps everything as { success, data: { message, data } }
const unwrap = (res) => res?.data?.data ?? res?.data ?? res;

const toArray = (res) => {
  const body = unwrap(res);
  if (Array.isArray(body)) return body;
  return Object.values(body ?? {}).find(Array.isArray) ?? [];
};

export default function CashierMenAdd() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isEdit = Boolean(id);

  const { data: detail, isLoading } = useGet(
    [QUERY_KEY, id],
    isEdit ? `${API_URL}/${id}` : null
  );
  const { data: branches } = useGet("branches", BRANCHES_URL);

  // Use the fresh record; fall back to the row passed from the list
  const record = unwrap(detail) ?? state?.row;

  const initialData = useMemo(() => {
    if (!isEdit) return { status: true };
    if (!record) return null;
    const branchId = record.branchId ?? record.branch?.id;
    return {
      id: record.id ?? id,
      name: record.name ?? "",
      userName: record.userName ?? "",
      phone: record.phone ?? "",
      email: record.email ?? "",
      password: "",
      branchId: branchId != null ? String(branchId) : "",
      status: record.status === "active" || record.status === true,
    };
  }, [isEdit, record, id]);

  const fields = [
    { name: "name", label: t("name"), required: true },
    { name: "userName", label: t("userName"), required: true },
    { name: "phone", label: t("phone"), type: "tel", required: true },
    { name: "email", label: t("email"), type: "email" },
    { name: "password", label: t("password"), type: "password", required: !isEdit },
    {
      name: "branchId",
      label: t("branch"),
      type: "select",
      required: true,
      options: toArray(branches).map((b) => ({ value: b.id, label: String(b.name) })),
    },
    { name: "status", label: t("active"), type: "switch" },
  ];

  // Send only the fields the form owns
  const transformPayload = ({ name, userName, phone, email, password, branchId, status }) => ({
    name: name.trim(),
    userName: userName.trim(),
    phone: phone.trim(),
    branchId,
    status: Boolean(status),
    ...(email && { email: email.trim() }),
    ...(password && { password }),
  });

  if (isEdit && !initialData) {
    return (
      <div className="flex justify-center p-12">
        {isLoading ? (
          <LoadingSpinner className="h-6 w-6 text-primary" />
        ) : (
          <p className="text-sm text-destructive">{t("noDataFound")}</p>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <AddPage
        key={id ?? "new"}
        title={t("cashierMan")}
        apiUrl={API_URL}
        queryKey={QUERY_KEY}
        method={isEdit ? "PUT" : "POST"}
        fields={fields}
        initialData={initialData}
        transformPayload={transformPayload}
        onSuccessAction={(res) =>
          navigate(ROUTE, { state: { highlightedId: id ?? unwrap(res)?.id } })
        }
      />
    </div>
  );
}