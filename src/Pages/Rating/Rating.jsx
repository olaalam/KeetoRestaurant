import React, { useState } from "react";
import { useGet } from "@/hooks/useGet";
import GenericDataTable from "@/components/GenericDataTable";
import { Star } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useTranslation } from "@/hooks/useTranslation";
import { useNavigate } from "react-router-dom";
export default function Rating() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [startDateGeneral, setStartDateGeneral] = useState("");
  const [endDateGeneral, setEndDateGeneral] = useState("");
  const [startDateCustomer, setStartDateCustomer] = useState("");
  const [endDateCustomer, setEndDateCustomer] = useState("");

  // 1. بيانات التقييمات العامة (General Ratings)
  const { data: statsData } = useGet(
    "rating-stats",
    "/api/restaurant/ratings/stats",
    {
      startDate: startDateGeneral || undefined,
      endDate: endDateGeneral || undefined,
    }
  );
  const { data: ratingsData, isLoading: isTableLoading } = useGet(
    "ratings",
    "/api/restaurant/ratings",
    {
      startDate: startDateGeneral || undefined,
      endDate: endDateGeneral || undefined,
    }
  );

  // 2. بيانات تقييمات العملاء (Customer Ratings) - الـ API الجديد
  const { data: customerRatingsData, isLoading: isCustomerTableLoading } = useGet(
    "customer-ratings",
    "/api/restaurant/ratings/customer-ratings",
    {
      startDate: startDateCustomer || undefined,
      endDate: endDateCustomer || undefined,
    }
  );

  // --- دوال وحالات التاب الأول (التقييمات العامة) ---
  const stats = statsData?.data?.data || {};
  const ratings = ratingsData?.data?.data || [];

  // فلترة بيانات التقييمات العامة
  const filteredGeneralRatings = ratings.filter((item) => {
    if (!item.createdAt) return true;
    const itemTime = new Date(item.createdAt).getTime();
    if (startDateGeneral && itemTime < new Date(startDateGeneral).getTime()) return false;
    if (endDateGeneral && itemTime > new Date(endDateGeneral).getTime()) return false;
    return true;
  });

  // أعمدة التقييمات العامة (General Ratings)
  const generalColumns = [
    { accessorKey: "customer.name", header: t("customerName") || "Customer Name" },
        { accessorKey: "customer.phone", header: t("customerPhone") || "Customer Phone" },
// { 
//   accessorKey: "order.orderNumber", 
//   header: t("orderNumber") || "Order Number",
//   cell: ({ row }) => {
//     const orderId = row.original.order?.id;
//     const orderNumber = row.original.order?.orderNumber;

//     if (!orderId || !orderNumber) return "N/A";

//     return (
//       <button
//         type="button"
//         onClick={() => navigate(`/orders/details/${orderId}`)}
//         className="font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
//       >
//         {orderNumber}
//       </button>
//     );
//   }
// }, 
 { 
      accessorKey: "rating", 
      header: t("rating") || "Rating",
      cell: ({ row }) => {
        const ratingValue = Number(row.original.rating) || 0;
        return (
          <div className="flex items-center justify-center gap-1.5">
            <span className="font-bold text-slate-700 text-xs">{ratingValue}</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((starIndex) => {
                const isFilled = starIndex <= ratingValue;
                return (
                  <Star
                    key={starIndex}
                    className={`h-4 w-4 ${isFilled ? "fill-amber-500 text-amber-500" : "fill-slate-200 text-slate-200 dark:fill-slate-800 dark:text-slate-800"}`}
                  />
                );
              })}
            </div>
          </div>
        );
      }
    },
    { accessorKey: "comment", header: t("comment") || "Comment" },
    { 
      accessorKey: "createdAt", 
      header: t("date") || "Date",
      cell: ({ row }) => row.original.createdAt ? new Date(row.original.createdAt).toLocaleDateString() : "N/A"
    },
  ];

  // --- دوال وحالات التاب الثاني (الطلبات وتقييماتها) ---
  const customerRatingsResponse = customerRatingsData?.data?.data || customerRatingsData?.data || {};
  const customerRatingsList = customerRatingsResponse?.customers || [];
  const customerSummary = customerRatingsResponse?.summary || {};

  // تجميع وتسطيح الطلبات من بيانات العملاء
// تجميع وتسطيح الطلبات من بيانات العملاء
const flattenedCustomerOrders = [];
customerRatingsList.forEach((item) => {
  const customer = item.customer || {};
  if (item.orders && Array.isArray(item.orders)) {
    item.orders.forEach((order) => {
      flattenedCustomerOrders.push({
        id: order.orderId,
        customerName: customer.name || "N/A",
        customerPhone: customer.phone || "N/A",
        customerTotalOrders: item.totalOrders || 0, // 👈 التمرير هنا
        orderNumber: order.orderNumber || "N/A",
        orderCreatedAt: order.orderCreatedAt,
        orderTotalAmount: order.orderTotalAmount || "0.00",
        orderStatus: order.orderStatus || "N/A",
        rating: order.rating || 0,
        ratingComment: order.ratingComment || "",
      });
    });
  }
});

  // فلترة بيانات الطلبات
  const filteredCustomerOrders = flattenedCustomerOrders.filter((item) => {
    if (!item.orderCreatedAt) return true;
    const orderTime = new Date(item.orderCreatedAt).getTime();
    if (startDateCustomer && orderTime < new Date(startDateCustomer).getTime()) return false;
    if (endDateCustomer && orderTime > new Date(endDateCustomer).getTime()) return false;
    return true;
  });

  // أعمدة تفاصيل طلبات العملاء والتقييمات
// أعمدة تفاصيل طلبات العملاء والتقييمات
const customerOrderColumns = [
  { 
  accessorKey: "orderNumber", 
  header: t("orderNumber") || "Order Number",
  cell: ({ row }) => (
    <button
      type="button"
      onClick={() => navigate(`/orders/details/${row.original.id}`)}
      className="font-medium text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
    >
      {row.getValue("orderNumber")}
    </button>
  ),
},
  { 
    accessorKey: "customerName", 
    header: t("customerName") || "Customer Name",
    cell: ({ row }) => (
      <div className="flex items-center gap-2">
        <span className="font-medium text-slate-800 dark:text-slate-100">
          {row.original.customerName}
        </span>
        <span className="text-[11px] font-semibold text-slate-600 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-md">
          {row.original.customerTotalOrders || 0} orders
        </span>
      </div>
    )
  },
  { accessorKey: "customerPhone", header: t("phone") || "Phone Number" },

  { 
    accessorKey: "orderTotalAmount", 
    header: t("totalAmount") || "Total Amount",
    cell: ({ row }) => `${row.original.orderTotalAmount}`
  },
  { 
    accessorKey: "rating", 
    header: t("rating") || "Rating",
    cell: ({ row }) => {
      const ratingValue = Number(row.original.rating) || 0;
      return (
        <div className="flex items-center justify-center gap-1.5">
          <span className="font-bold text-slate-700 text-xs">{ratingValue}</span>
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((starIndex) => {
              const isFilled = starIndex <= ratingValue;
              return (
                <Star
                  key={starIndex}
                  className={`h-4 w-4 ${isFilled ? "fill-amber-500 text-amber-500" : "fill-slate-200 text-slate-200 dark:fill-slate-800 dark:text-slate-800"}`}
                />
              );
            })}
          </div>
        </div>
      );
    }
  },
  { accessorKey: "ratingComment", header: t("comment") || "Comment" },
  { 
    accessorKey: "orderCreatedAt", 
    header: t("date") || "Date",
    cell: ({ row }) => row.original.orderCreatedAt ? new Date(row.original.orderCreatedAt).toLocaleString() : "N/A"
  },
];

  return (
    <div className="p-6 space-y-6">
      <Tabs defaultValue="general" className="space-y-6 w-full">
        <TabsList className="bg-slate-100 dark:bg-slate-900 p-1 rounded-xl w-full flex">
          <TabsTrigger value="general" className="rounded-lg font-bold text-sm p-3 flex-1">
            {t("restaurantRate") || "Restaurant Rate"}
          </TabsTrigger>
          <TabsTrigger value="customer" className="rounded-lg font-bold text-sm p-3 flex-1">
            {t("orderRate") || "Order Rate"}
          </TabsTrigger>
        </TabsList>

        {/* التاب الأول: التقييمات العامة */}
        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-white dark:bg-slate-950 rounded-2xl border shadow-sm text-center">
                <h3 className="text-sm text-slate-500">{t("averageRating") || "Average Rating"}</h3>
                <p className="text-3xl font-black text-primary">{stats.averageRating || 0}</p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-950 rounded-2xl border shadow-sm text-center">
                <h3 className="text-sm text-slate-500">{t("totalRatings") || "Total Ratings"}</h3>
                <p className="text-3xl font-black text-slate-800 dark:text-slate-100">{stats.totalRatings || 0}</p>
            </div>
          </div>

          {/* فلتر التاريخ للتقييمات العامة */}
          <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-slate-950 p-4 rounded-2xl border shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-500">{t("fromDate") || "From Date"}:</span>
              <input 
                type="datetime-local"
                value={startDateGeneral} 
                onChange={(e) => setStartDateGeneral(e.target.value)}
                className="border rounded-lg px-3 py-1.5 text-sm bg-transparent dark:border-slate-800"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-500">{t("toDate") || "To Date"}:</span>
              <input 
                type="datetime-local"
                value={endDateGeneral} 
                onChange={(e) => setEndDateGeneral(e.target.value)}
                className="border rounded-lg px-3 py-1.5 text-sm bg-transparent dark:border-slate-800"
              />
            </div>
            {(startDateGeneral || endDateGeneral) && (
              <button 
                onClick={() => { setStartDateGeneral(""); setEndDateGeneral(""); }}
                className="text-xs text-primary font-semibold hover:underline"
              >
                {t("clearFilter") || "Clear Filter"}
              </button>
            )}
          </div>

          <GenericDataTable
            title=""
            columns={generalColumns}
            data={filteredGeneralRatings}
            isLoading={isTableLoading}
            actions={false}
          />
        </TabsContent>

        {/* التاب الثاني: تقييمات العملاء والطلبات */}
        <TabsContent value="customer" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white dark:bg-slate-950 rounded-2xl border shadow-sm text-center">
                <h3 className="text-sm text-slate-500">{t("totalRatedOrders") || "Total Rated Orders"}</h3>
                <p className="text-3xl font-black text-primary">{customerSummary.totalRatedOrders || 0}</p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-950 rounded-2xl border shadow-sm text-center">
                <h3 className="text-sm text-slate-500">{t("totalUniqueCustomers") || "Total Unique Customers"}</h3>
                <p className="text-3xl font-black text-slate-800 dark:text-slate-100">{customerSummary.totalUniqueCustomers || 0}</p>
            </div>
            <div className="p-4 bg-white dark:bg-slate-950 rounded-2xl border shadow-sm text-center">
                <h3 className="text-sm text-slate-500">{t("overallAverageRating") || "Overall Average Rating"}</h3>
                <p className="text-3xl font-black text-amber-500">{customerSummary.overallAverageRating || 0}</p>
            </div>
          </div>

          {/* فلتر التاريخ لطلبات العملاء */}
          <div className="flex flex-wrap items-center gap-4 bg-white dark:bg-slate-950 p-4 rounded-2xl border shadow-sm">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-500">{t("fromDate") || "From Date"}:</span>
              <input 
                type="datetime-local"
                value={startDateCustomer} 
                onChange={(e) => setStartDateCustomer(e.target.value)}
                className="border rounded-lg px-3 py-1.5 text-sm bg-transparent dark:border-slate-800"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-slate-500">{t("toDate") || "To Date"}:</span>
              <input 
                type="datetime-local"
                value={endDateCustomer} 
                onChange={(e) => setEndDateCustomer(e.target.value)}
                className="border rounded-lg px-3 py-1.5 text-sm bg-transparent dark:border-slate-800"
              />
            </div>
            {(startDateCustomer || endDateCustomer) && (
              <button 
                onClick={() => { setStartDateCustomer(""); setEndDateCustomer(""); }}
                className="text-xs text-primary font-semibold hover:underline"
              >
                {t("clearFilter") || "Clear Filter"}
              </button>
            )}
          </div>

          <GenericDataTable
            title=""
            columns={customerOrderColumns}
            data={filteredCustomerOrders}
            isLoading={isCustomerTableLoading}
            actions={false}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}