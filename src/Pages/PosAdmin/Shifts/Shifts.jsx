import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { Switch } from "@/components/ui/switch";
import { useGet } from "@/hooks/useGet";
import { useUpdate } from "@/hooks/useUpdate";
import { useTranslation } from "@/hooks/useTranslation";

const API_URL = "/api/restaurant/shifts";
const ROUTE = "/shifts";
const QUERY_KEY = "shifts";

// The API wraps everything as { success, data: { message, data } }
const unwrap = (res) => res?.data?.data ?? res?.data ?? res;

const toArray = (res) => {
  const body = unwrap(res);
  if (Array.isArray(body)) return body;
  return Object.values(body ?? {}).find(Array.isArray) ?? [];
};

// Read either shape; always save "active" / "inactive"
const isActive = (s) => s === true || s === "active";

export default function Shifts() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data, isLoading, isError } = useGet(QUERY_KEY, API_URL);
  const { mutate: update, isPending } = useUpdate(API_URL, QUERY_KEY);

  const rows = useMemo(() => toArray(data), [data]);

  const columns = useMemo(
    () => [
      { accessorKey: "name", header: t("name") },
      { accessorFn: (row) => row.startTime?.slice(0, 5) || "-", id: "startTime", header: t("startTime") },
      { accessorFn: (row) => row.endTime?.slice(0, 5) || "-", id: "endTime", header: t("endTime") },
      { accessorFn: (row) => row.branch?.name || "-", id: "branch", header: t("branch") },
      {
        accessorKey: "status",
        header: t("status"),
        cell: ({ row }) => (
          <Switch
            checked={isActive(row.original.status)}
            disabled={isPending}
            onCheckedChange={(checked) =>
              update({ id: row.original.id, payload: { status: checked ? "active" : "inactive" } })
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
        title={t("shifts")}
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