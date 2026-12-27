import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { useGet } from "@/hooks/useGet";
import { useUpdate } from "@/hooks/useUpdate";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/useTranslation";

const API_URL = "/api/restaurant/cashier-men";
const ROUTE = "/cashier-men";
const QUERY_KEY = "cashierMen";

// Accepts [..], { data: [..] } or { data: { anyKey: [..] } }
const toArray = (res) => {
  const body = res?.data ?? res;
  if (Array.isArray(body)) return body;
  return Object.values(body ?? {}).find(Array.isArray) ?? [];
};

export default function CashierMen() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGet(QUERY_KEY, API_URL);

  const { mutate: update, isPending } = useUpdate(API_URL, QUERY_KEY);

  const rows = useMemo(() => toArray(data), [data]);

  const columns = useMemo(
    () => [
      { accessorKey: "name", header: t("name") },
      { accessorKey: "userName", header: t("userName") },
      { accessorKey: "phone", header: t("phone") },
      { accessorFn: (row) => row.email || "-", id: "email", header: t("email") },
      {
        accessorFn: (row) => row.branch?.name || row.branchName || "-",
        id: "branch",
        header: t("branch"),
      },
      // status is true/false in this API, so send a boolean
      {
        accessorKey: "status",
        header: t("status"),
        cell: ({ row }) => (
          <Switch
            checked={row.original.status === true}
            disabled={isPending}
            onCheckedChange={(status) =>
              update({ id: row.original.id, payload: { status } })
            }
          />
        ),
      },
    ],
    [t, update, isPending]
  );

  return (
    <div className="p-4 sm:p-6">
      {isError && <p className="mb-4 text-sm text-destructive">{t("loadError")}</p>}
      <GenericDataTable
        title={t("cashierMen")}
        columns={columns}
        data={rows}
        isLoading={isLoading}
        queryKey={QUERY_KEY}
        deleteApiUrl={API_URL}
        onAdd={() => navigate(`${ROUTE}/add`)}
        onEdit={(row) => navigate(`${ROUTE}/edit/${row.id}`, { state: { row } })}
      />
    </div>
  );
}