import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import GenericDataTable from "@/components/GenericDataTable";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useGet } from "@/hooks/useGet";
import { usePost } from "@/hooks/usePost";
import { useTranslation } from "@/hooks/useTranslation";

export const HALLS_URL = "/api/restaurant/halls";

// Finds the array or object inside the common { data: { data } } wrappers
export const toList = (res, key) =>
  [res?.data?.data?.[key], res?.data?.[key], res?.data?.data, res?.data, res].find(Array.isArray) ?? [];

export const toItem = (res) => res?.data?.data ?? res?.data ?? res;

export const isOn = (v) => v === true || v === 1 || v === "true" || v === "active";

export const getBranchId = (hall) => hall?.branch_id ?? hall?.branchId ?? hall?.branch?.id;

export const toBranchOptions = (res, isRTL) =>
  toList(res, "branches").map((b) => ({
    value: String(b.id),
    label: (isRTL ? b.nameAr || b.name : b.name || b.nameAr) ?? String(b.id),
  }));

function StatusSwitch({ hall }) {
  const toggle = usePost(`${HALLS_URL}/${hall.id}/toggle-status`, "patch", "halls");

  return (
    <Switch
      checked={isOn(hall.status)}
      disabled={toggle.isPending}
      onCheckedChange={() => toggle.mutate()}
      aria-label={hall.name}
    />
  );
}

export default function Halls() {
  const navigate = useNavigate();
  const { isRTL } = useTranslation();
  const tr = (en, ar) => (isRTL ? ar : en);
  const [branchId, setBranchId] = useState("all");

  const { data: branchesRes } = useGet("hall-branches", `${HALLS_URL}/branches`);
  const branches = toBranchOptions(branchesRes, isRTL);

  const { data, isLoading } = useGet("halls", HALLS_URL, {
    limit: 100,
    ...(branchId !== "all" && { branch_id: branchId }),
  });

  const branchName = (hall) =>
    branches.find((b) => b.value === String(getBranchId(hall)))?.label ?? hall.branch?.name ?? "-";

  const columns = [
    { accessorKey: "name", header: tr("Name", "الاسم") },
    { accessorKey: "nameAr", header: tr("Arabic name", "الاسم بالعربية") },
    {
      id: "branch",
      accessorFn: branchName,
      header: tr("Branch", "الفرع"),
      cell: ({ row }) => branchName(row.original),
    },
    {
      accessorKey: "status",
      header: tr("Status", "الحالة"),
      cell: ({ row }) => <StatusSwitch hall={row.original} />,
    },
  ];

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="max-w-xs space-y-2">
        <Label>{tr("Branch", "الفرع")}</Label>
        <Select value={branchId} onValueChange={setBranchId}>
          <SelectTrigger className="bg-white">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{tr("All branches", "كل الفروع")}</SelectItem>
            {branches.map((b) => (
              <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <GenericDataTable
        title={tr("Halls", "الصالات")}
        columns={columns}
        data={toList(data, "halls")}
        isLoading={isLoading}
        queryKey="halls"
        deleteApiUrl={HALLS_URL}
        onAdd={() => navigate("/halls/add")}
        onEdit={(hall) => navigate(`/halls/edit/${hall.id}`)}
      />
    </div>
  );
}