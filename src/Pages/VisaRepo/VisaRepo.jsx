import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/api/axios";
import GenericDataTable from "@/components/GenericDataTable";
import { useParams } from "react-router-dom";
import {
  Download,
  DollarSign,
  Calendar,
  Activity,
  CheckCircle2,
  XCircle,
  Copy,
  Phone,
  User,
  CreditCard,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";

const getTodayDateTimeString = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}T00:00`;
};

const normalizeDateTimeInput = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value;

export default function VisaRepo() {
  const params = useParams();
const { t, language } = useTranslation();

  const [startDate, setStartDate] = useState(
    normalizeDateTimeInput(params.startDate || getTodayDateTimeString())
  );
  const [endDate, setEndDate] = useState(
    normalizeDateTimeInput(params.endDate || "")
  );
  const [branchId, setBranchId] = useState(params.branchId || "");
  const [status, setStatus] = useState(params.status || "all");

  const { data: responseData, isLoading } = useQuery({
    queryKey: ["visaReport", startDate, endDate, branchId, status],
    queryFn: async () => {
      const res = await api.get("/api/restaurant/report/visa", {
        params: {
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          branchId: branchId || undefined,
          status: status !== "all" ? status : undefined,
        },
      });
      return res.data?.data || null;
    },
  });

  const summary = responseData?.data?.summary || {};
  const rawOrders = responseData?.data?.orders || [];
  
const ordersTableData = rawOrders.map((order) => ({
    ...order,
    totalAmountFormatted: `${parseFloat(order.totalAmount || 0).toFixed(2)} ${t("currency")}`,
    formattedDate: order.createdAt
      ? new Date(order.createdAt).toLocaleString(
          language === 'ar' ? 'ar-EG' : 'en-US', // استخدام language مباشرة
          {
            dateStyle: "short",
            timeStyle: "short",
          }
        )
      : "N/A",
  }));
  const totalAmountSum = summary?.totalAmount || "0.00";
  const totalOrdersCount = summary?.totalOrders || 0;
  const totalVisaCommission = summary?.totalVisaCommission || "0.00";
  
  const successStats = summary?.success || { count: 0, totalAmount: "0.00" };
  const failedStats = summary?.failed || { count: 0, totalAmount: "0.00" };

  const statsCards = [
    {
      title: t("totalVisaRevenueAndOrders"),
      value: `${totalAmountSum} ${t("currency")} / ${totalOrdersCount} ${t("orders")}`,
      subText: t("paidViaVisa"),
      icon: DollarSign,
      bgIcon: "bg-blue-100 text-blue-600",
    },
    {
      title: t("successfulPayments"),
      value: `${successStats.totalAmount} ${t("currency")}`,
      subText: `${successStats.count} ${t("orders")}`,
      icon: CheckCircle2,
      bgIcon: "bg-emerald-100 text-emerald-600",
    },
    {
      title: t("failedPayments"),
      value: `${failedStats.totalAmount} ${t("currency")}`,
      subText: `${failedStats.count} ${t("orders")}`,
      icon: XCircle,
      bgIcon: "bg-rose-100 text-rose-600",
    },
    {
      title: t("totalVisaCommission"),
      value: `${totalVisaCommission} ${t("currency")}`,
      subText: t("commissionFromVisaPayments"),
      icon: CreditCard,
      bgIcon: "bg-purple-100 text-purple-600",
    },
  ];

  const columns = [
    {
      accessorKey: "dailyOrderNumber",
      header: t("orderNumber"),
      cell: ({ row }) => <span className="font-semibold">{row.original.dailyOrderNumber}</span>
    },
        {
      accessorKey: "formattedDate",
      header: t("date"),
    },
    {
      accessorKey: "customerName",
      header: t("customerInfo"),
      cell: ({ row }) => {
        const handleCopyPhone = (e) => {
          e.stopPropagation();
          if (row.original.userPhone) {
            navigator.clipboard.writeText(row.original.userPhone);
            toast.success(t("copiedSuccessfully") || "تم نسخ رقم الهاتف بنجاح");
          }
        };

        return (
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-1 font-medium text-gray-800 dark:text-gray-200">
              <User size={14} className="text-gray-500" />
              {row.original.userName}
            </div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Phone size={12} />
                {row.original.userPhone}
              </div>
              {row.original.userPhone && (
                <button
                  type="button"
                  onClick={handleCopyPhone}
                  className="text-gray-400 hover:text-primary transition-colors p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                  title={t("copyPhone") || "نسخ الرقم"}
                >
                  <Copy size={12} />
                </button>
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "branchName",
      header: t("branch"),
    },
        {
      accessorKey: "visaCommission",
      header: t("visaCommission"),
    },
    {
      accessorKey: "gatewayName",
      header: t("gateway"),
      cell: ({ row }) => (
        <span className="uppercase text-xs font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
          {row.original.gatewayName || "-"}
        </span>
      )
    },
    {
      accessorKey: "totalAmountFormatted",
      header: t("totalAmount"),
      cell: ({ row }) => <span className="font-bold">{row.original.totalAmountFormatted}</span>
    },
    {
      accessorKey: "visaStatus",
      header: t("paymentStatus"),
      cell: ({ row }) => {
        const status = (row.original.visaStatus || "").toLowerCase();
        let badgeStyle = "bg-slate-100 text-slate-600";
        let label = status;

        if (status === "success" || status === "paid") {
          badgeStyle = "bg-emerald-50 text-emerald-600 border border-emerald-200";
          label = t("success");
        } else if (status === "pending") {
          badgeStyle = "bg-amber-50 text-amber-600 border border-amber-200";
          label = t("pending");
        } else if (status === "failed") {
          badgeStyle = "bg-rose-50 text-rose-600 border border-rose-200";
          label = t("failed");
        }

        return (
          <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${badgeStyle}`}>
            {label}
          </span>
        );
      },
    },

  ];

  const exportPDF = () => {
    const doc = new jsPDF("portrait");

    doc.setFillColor(30, 41, 59);
    doc.rect(0, 0, 220, 25, "F");

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.text("Visa Orders Report", 14, 16);

    doc.setTextColor(120);
    doc.setFontSize(10);
    doc.text(`Period: ${startDate || "N/A"} - ${endDate || "N/A"}`, 14, 35);

    autoTable(doc, {
      startY: 45,
      theme: "grid",
      headStyles: { fillColor: [30, 41, 59], textColor: 255 },
      head: [["Order #", "Customer", "Branch", "Gateway", "Amount", "Visa Status"]],
      body: ordersTableData.map((item) => [
        item.orderNumber,
        item.userName,
        item.branchName,
        item.gatewayName,
        `${item.totalAmount} EGP`,
        item.visaStatus,
      ]),
    });

    doc.save(`Visa_Orders_Report.pdf`);
  };

  return (
    <div className="container mx-auto py-2 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            {t("visaReport")}
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">
            {t("reviewingVisaAnalytics")}
          </p>
        </div>

        <button
          onClick={exportPDF}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition flex items-center gap-2 font-bold shadow text-sm self-start sm:self-auto"
        >
          <Download className="w-4 h-4" /> {t("exportPDF")}
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-4 bg-white border rounded-2xl shadow-sm p-4">
        <div className="flex items-center gap-2 text-slate-500 self-center">
          <Calendar className="w-4 h-4" />
          <span className="text-sm font-semibold">
            {t("filterBy")}
          </span>
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {t("startDate")}
          </label>
          <input
            type="datetime-local"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            {t("endDate")}
          </label>
          <input
            type="datetime-local"
            value={endDate}
            min={startDate || undefined}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>

        <div className="flex flex-col gap-1 min-w-[180px]">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
            <Activity className="w-3 h-3" /> {t("paymentStatus")}
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            <option value="all">{t("allStatuses")}</option>
            <option value="success">{t("success")}</option>
            <option value="pending">{t("pending")}</option>
            <option value="failed">{t("failed")}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statsCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="bg-white border rounded-2xl shadow-sm p-5 flex items-center justify-between transition-all hover:shadow-md"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  {card.title}
                </p>
                <h2 className="text-2xl font-black mt-1 text-slate-800 font-mono">
                  {card.value}
                </h2>
                <p className="text-xs text-slate-400 font-medium mt-1">
                  {card.subText}
                </p>
              </div>
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bgIcon}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      <div className="border rounded-2xl bg-white p-4 shadow-sm">
        <GenericDataTable
          title={t("ordersList")}
          columns={columns}
          data={ordersTableData}
          isLoading={isLoading}
          queryKey="visaReportOrders"
          onEdit={false}
          actions={false}
        />
      </div>
    </div>
  );
}