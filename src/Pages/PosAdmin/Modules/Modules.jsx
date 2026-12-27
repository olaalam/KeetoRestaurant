import React, { useState } from "react";
import GenericDataTable from "@/components/GenericDataTable";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGet } from "@/hooks/useGet";
import { useUpdate } from "@/hooks/useUpdate";
import { useTranslation } from "@/hooks/useTranslation";

// Change this if your branches list comes from another endpoint
const BRANCHES_URL = "/api/restaurant/branches";

const findList = (res, key) => {
  const candidates = [res?.data?.data?.[key], res?.data?.[key], res?.[key], res?.data?.data, res?.data, res];
  return candidates.find(Array.isArray) ?? [];
};

const toBranchOptions = (res, isRTL) =>
  findList(res, "branches").map((b) => ({
    value: String(b.id ?? b._id),
    label: (isRTL ? b.nameAr || b.name : b.name || b.nameAr) ?? String(b.id ?? b._id),
  }));

const ALL = "all";

const isOn = (v) => v === true || v === 1 || v === "active";

// Accepts an array of modules, or an object such as { delivery: { status } }
const toModuleRows = (res) => {
  const root = res?.data?.data ?? res?.data ?? res;
  const source = root?.modules ?? root;
  if (!source || typeof source !== "object") return [];

  const entries = Array.isArray(source)
    ? source.map((item) =>
        typeof item === "string"
          ? [item, {}]
          : [item.module ?? item.key ?? item.type ?? item.name?.toLowerCase(), item]
      )
    : Object.entries(source).filter(
        ([, v]) => ["boolean", "string"].includes(typeof v) ? v === "active" || v === "inactive" || typeof v === "boolean" : v && "status" in v
      );

  return entries
    .filter(([id]) => id)
    .map(([id, v]) => {
      const raw = typeof v === "object" ? v.status ?? v.isActive : v;
      return { id, status: isOn(raw) ? "active" : "inactive" };
    });
};

export default function Modules() {
  const { t, isRTL } = useTranslation();
  const tr = (en, ar) => (isRTL ? ar : en);

  const [branchId, setBranchId] = useState(
    sessionStorage.getItem("modulesBranchId") ?? ""
  );

  const { data: branchesRes } = useGet("modules-branches", BRANCHES_URL);
  const branches = toBranchOptions(branchesRes, isRTL);
  const activeBranch = branchId || branches[0]?.value || "";

  const isAll = activeBranch === ALL;
  // In "All branches" mode the first branch is only used to get the module names
  const queryBranch = isAll ? branches[0]?.value : activeBranch;

  const { data, isLoading } = useGet(
    "modules",
    "/api/restaurant/modules",
    queryBranch ? { branchId: queryBranch } : null
  );

  const updateModule = useUpdate("/api/restaurant/modules", "modules");

  const selectBranch = (value) => {
    sessionStorage.setItem("modulesBranchId", value);
    setBranchId(value);
  };

  const changeStatus = (id, status) =>
    updateModule.mutate({
      id,
      payload: isAll ? { allBranches: true, status } : { branchId: activeBranch, status },
    });

  const columns = [
    {
      accessorKey: "id",
      header: tr("Module", "الوحدة"),
      cell: ({ row }) => <span className="capitalize">{row.original.id}</span>,
    },
    {
      accessorKey: "status",
      header: tr("Status", "الحالة"),
      cell: ({ row }) => {
        const { id, status } = row.original;
        const active = status === "active";

        // Branches can differ, so offer both actions instead of a single switch
        if (isAll) {
          return (
            <div className="flex flex-wrap justify-center gap-2">
              <Button size="sm" disabled={updateModule.isPending} onClick={() => changeStatus(id, "active")}>
                {tr("Activate in all", "تفعيل في الكل")}
              </Button>
              <Button size="sm" variant="outline" disabled={updateModule.isPending} onClick={() => changeStatus(id, "inactive")}>
                {tr("Deactivate in all", "إيقاف في الكل")}
              </Button>
            </div>
          );
        }

        return (
          <div className="flex items-center gap-2">
            <Switch
              checked={active}
              disabled={updateModule.isPending}
              aria-label={`${id} ${tr("status", "الحالة")}`}
              onCheckedChange={(checked) => changeStatus(id, checked ? "active" : "inactive")}
            />
            <span className={active ? "text-emerald-600" : "text-slate-500"}>
              {active ? t("active") : t("inactive")}
            </span>
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="max-w-xs space-y-2">
        <Label>{tr("Branch", "الفرع")}</Label>
        <Select value={activeBranch} onValueChange={selectBranch}>
          <SelectTrigger className="bg-white">
            <SelectValue placeholder={tr("Select a branch", "اختر الفرع")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{tr("All branches", "كل الفروع")}</SelectItem>
            {branches.map((b) => (
              <SelectItem key={b.value} value={b.value}>
                {b.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <GenericDataTable
        title={tr("Modules", "الوحدات")}
        columns={columns}
        data={toModuleRows(data)}
        isLoading={isLoading}
        queryKey="modules"
        actions={false}
      />
    </div>
  );
}