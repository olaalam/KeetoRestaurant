import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Filter, RefreshCw, Smartphone, TrendingUp } from "lucide-react";
import GenericDataTable from "@/components/GenericDataTable";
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
import { Skeleton } from "@/components/ui/skeleton";
import { useGet } from "@/hooks/useGet";
import { useTranslation } from "@/hooks/useTranslation";

const formatNumber = (value) =>
  Number(value ?? 0).toLocaleString("en-US");

const normalizeDownloads = (response) => {
  const body = response?.data ?? response ?? {};
  const payload =
    body?.data?.data ??
    body?.data ??
    body ??
    {};

  const rawSeries =
    payload.timeline ??
    payload.series ??
    payload.points ??
    payload.records ??
    payload.downloads ??
    payload.appDownloads ??
    (Array.isArray(payload) ? payload : []);

  const series = (Array.isArray(rawSeries) ? rawSeries : []).map(
    (item, index) => {
      const android = Number(
        item.android ?? item.androidDownloads ?? item.android_downloads ?? 0,
      );
      const ios = Number(
        item.ios ?? item.iosDownloads ?? item.ios_downloads ?? 0,
      );

      return {
        id: item.id ?? item._id ?? `${item.period ?? item.date ?? index}`,
        period: String(
          item.period ??
            item.date ??
            item.label ??
            item.bucket ??
            item.month ??
            item.year ??
            "",
        ),
        android,
        ios,
        total: Number(
          item.total ??
            item.totalDownloads ??
            item.total_downloads ??
            android + ios,
        ),
      };
    },
  );

  const totals = payload.totals ?? payload.summary ?? {};
  const android =
    totals.android ??
    totals.androidDownloads ??
    totals.android_downloads ??
    series.reduce((sum, item) => sum + item.android, 0);
  const ios =
    totals.ios ??
    totals.iosDownloads ??
    totals.ios_downloads ??
    series.reduce((sum, item) => sum + item.ios, 0);

  return {
    series,
    totals: {
      android: Number(android),
      ios: Number(ios),
      total: Number(
        totals.total ??
          totals.totalDownloads ??
          totals.total_downloads ??
          Number(android) + Number(ios),
      ),
    },
  };
};

export default function AppDownloads() {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({
    groupBy: "month",
    from: "",
    to: "",
  });

  const params = {
    groupBy: filters.groupBy,
    from: filters.from || undefined,
    to: filters.to || undefined,
  };

  const { data, isLoading, isFetching, isError, error, refetch } = useGet(
    ["restaurantAppDownloads"],
    "/api/restaurant/app-downloads",
    params,
  );

  const downloads = useMemo(() => normalizeDownloads(data), [data]);

  const columns = [
    {
      accessorKey: "period",
      header: t("period") || "Period",
      cell: ({ row }) => (
        <span className="font-semibold text-slate-800 dark:text-slate-100">
          {row.original.period || "-"}
        </span>
      ),
    },
    {
      accessorKey: "android",
      header: t("android") || "Android",
      cell: ({ row }) => (
        <span className="font-semibold text-emerald-600">
          {formatNumber(row.original.android)}
        </span>
      ),
    },
    {
      accessorKey: "ios",
      header: t("ios") || "iOS",
      cell: ({ row }) => (
        <span className="font-semibold text-blue-600">
          {formatNumber(row.original.ios)}
        </span>
      ),
    },
    {
      accessorKey: "total",
      header: t("total") || "Total",
      cell: ({ row }) => (
        <span className="font-bold text-slate-900 dark:text-slate-100">
          {formatNumber(row.original.total)}
        </span>
      ),
    },
  ];

  const updateFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({ groupBy: "month", from: "", to: "" });
  };

  const errorMessage =
    error?.response?.data?.message ||
    error?.message ||
    t("appDownloadsLoadError") ||
    "Failed to load app downloads.";

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            {t("appDownloads") || "App Downloads"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t("appDownloadsDescription") ||
              "Monitor Android and iOS app downloads over time."}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => refetch()}
          disabled={isFetching}
          className="gap-2"
        >
          <RefreshCw
            className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`}
          />
          {t("refresh") || "Refresh"}
        </Button>
      </div>

      <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-900">
        <div className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 font-bold text-slate-800 dark:text-slate-100">
          <Filter className="h-5 w-5 text-primary" />
          {t("filters") || "Filters"}
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="space-y-1.5">
            <Label>{t("groupBy") || "Group by"}</Label>
            <Select
              value={filters.groupBy}
              onValueChange={(value) => updateFilter("groupBy", value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="day">{t("day") || "Day"}</SelectItem>
                <SelectItem value="month">{t("month") || "Month"}</SelectItem>
                <SelectItem value="year">{t("year") || "Year"}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>{t("from") || "From"}</Label>
            <Input
              type="datetime-local"
              value={filters.from}
              onChange={(event) => updateFilter("from", event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t("to") || "To"}</Label>
            <Input
              type="datetime-local"
              value={filters.to}
              onChange={(event) => updateFilter("to", event.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="w-full"
            >
              {t("reset") || "Reset"}
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={TrendingUp}
          label={t("totalDownloads") || "Total Downloads"}
          value={formatNumber(downloads.totals.total)}
          tone="blue"
        />
        <SummaryCard
          icon={Smartphone}
          label={t("androidDownloads") || "Android Downloads"}
          value={formatNumber(downloads.totals.android)}
          tone="emerald"
        />
        <SummaryCard
          icon={Smartphone}
          label={t("iosDownloads") || "iOS Downloads"}
          value={formatNumber(downloads.totals.ios)}
          tone="violet"
        />
      </div>

      {isLoading ? (
        <Skeleton className="h-80 w-full rounded-2xl" />
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-600">
          {errorMessage}
        </div>
      ) : downloads.series.length === 0 ? (
        <div className="rounded-2xl border border-slate-100 bg-white p-12 text-center text-sm text-slate-500 shadow-sm dark:bg-slate-900">
          <Smartphone className="mx-auto mb-3 h-9 w-9 text-slate-400" />
          {t("noAppDownloads") || "No app download records found."}
        </div>
      ) : (
        <>
          <div className="h-80 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm dark:bg-slate-900">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={downloads.series}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar
                  dataKey="android"
                  name={t("android") || "Android"}
                  fill="#10b981"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="ios"
                  name={t("ios") || "iOS"}
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <GenericDataTable
            title={t("appDownloadsByPeriod") || "Downloads by Period"}
            columns={columns}
            data={downloads.series}
            isLoading={isFetching}
            actions={false}
            hideSearch
          />
        </>
      )}
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, tone }) {
  const tones = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    violet: "bg-violet-50 text-violet-600",
  };

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm dark:bg-slate-900">
      <div className={`rounded-xl p-3 ${tones[tone]}`}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
          {value}
        </p>
      </div>
    </div>
  );
}
