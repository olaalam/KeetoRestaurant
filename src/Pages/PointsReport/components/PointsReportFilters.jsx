import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RotateCcw, Search } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function PointsReportFilters({
  filters,
  onChange,
  onReset,
  branches = [],
  transaction = false,
}) {
  const { t } = useTranslation();

  return (
    <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-end">
        <div className="space-y-1.5">
          <Label>{t("search") || "Search"}</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              value={filters.search}
              onChange={(event) => onChange("search", event.target.value)}
              placeholder={t("search") || "Search"}
              className="pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>{t("branch") || "Branch"}</Label>
          <Select
            value={filters.branchId}
            onValueChange={(value) => onChange("branchId", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("allBranches") || "All branches"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{t("allBranches") || "All branches"}</SelectItem>
              {branches.map((branch) => (
                <SelectItem key={branch.id} value={String(branch.id)}>
                  {branch.name || branch.nameAr || branch.branchName || branch.id}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>{t("startDate") || "Start Date"}</Label>
          <Input
            type="datetime-local"
            value={filters.startDate}
            onChange={(event) => onChange("startDate", event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label>{t("endDate") || "End Date"}</Label>
          <Input
            type="datetime-local"
            min={filters.startDate || undefined}
            value={filters.endDate}
            onChange={(event) => onChange("endDate", event.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label>{t("sortBy") || "Sort By"}</Label>
          <Select
            value={filters.sortBy}
            onValueChange={(value) => onChange("sortBy", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {transaction ? (
                <>
                  <SelectItem value="createdAt">{t("date") || "Date"}</SelectItem>
                  <SelectItem value="points">{t("points") || "Points"}</SelectItem>
                  <SelectItem value="userName">{t("customer") || "Customer"}</SelectItem>
                  <SelectItem value="branchName">{t("branch") || "Branch"}</SelectItem>
                </>
              ) : (
                <>
                  <SelectItem value="lastActivity">{t("lastActivity") || "Last Activity"}</SelectItem>
                  <SelectItem value="name">{t("customer") || "Customer"}</SelectItem>
                  <SelectItem value="balance">{t("balance") || "Balance"}</SelectItem>
                  <SelectItem value="earned">{t("earnedPoints") || "Earned Points"}</SelectItem>
                  <SelectItem value="redeemed">{t("redeemedPoints") || "Redeemed Points"}</SelectItem>
                  <SelectItem value="redeemedCost">{t("redeemedCost") || "Redeemed Cost"}</SelectItem>
                </>
              )}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label>{t("sortOrder") || "Sort Order"}</Label>
          <Select
            value={filters.sortOrder}
            onValueChange={(value) => onChange("sortOrder", value)}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">{t("descending") || "Descending"}</SelectItem>
              <SelectItem value="asc">{t("ascending") || "Ascending"}</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {transaction && (
          <>
            <div className="space-y-1.5">
              <Label>{t("userId") || "User ID"}</Label>
              <Input
                value={filters.userId}
                onChange={(event) => onChange("userId", event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{t("transactionType") || "Transaction Type"}</Label>
              <Select
                value={filters.type}
                onValueChange={(value) => onChange("type", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("all") || "All"}</SelectItem>
                  <SelectItem value="earn">{t("earn") || "Earn"}</SelectItem>
                  <SelectItem value="redeem">{t("redeem") || "Redeem"}</SelectItem>
                  <SelectItem value="manual_adjust">
                    {t("manualAdjust") || "Manual Adjust"}
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </>
        )}

        <div className="flex justify-end">
          <Button variant="outline" onClick={onReset}>
            <RotateCcw className="h-4 w-4 mr-2" />
            {t("reset") || "Reset"}
          </Button>
        </div>
      </div>
    </div>
  );
}