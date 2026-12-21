import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/api/axios';
import GenericDataTable from '@/components/GenericDataTable';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from "@/hooks/useTranslation";
import { CalendarDays, X, BellRing, CheckCircle2, Eye } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function Setting() {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedSchedules, setSelectedSchedules] = useState([]);

    const [isStatusesDialogOpen, setIsStatusesDialogOpen] = useState(false);
    const [selectedStatuses, setSelectedStatuses] = useState([]);

    const [orderNowSetting, setOrderNowSetting] = useState(null);

    const { data: setting = [], isLoading } = useQuery({
        queryKey: ['setting'],
        queryFn: async () => {
            const res = await api.get('/api/restaurant/restaurantsetting');
            const settingsData = res.data?.data?.settings || {};
            const schedulesData = res.data?.data?.schedules || [];

            return [{
                ...settingsData,
                orderNowSetting: settingsData.orderNowSetting ?? res.data?.data?.orderNowSetting,
                schedules: schedulesData
            }];
        }
    });

    const getDayName = (dayNum) => {
        const days = [
            t('sunday', { defaultValue: 'Sunday' }),
            t('monday', { defaultValue: 'Monday' }),
            t('tuesday', { defaultValue: 'Tuesday' }),
            t('wednesday', { defaultValue: 'Wednesday' }),
            t('thursday', { defaultValue: 'Thursday' }),
            t('friday', { defaultValue: 'Friday' }),
            t('saturday', { defaultValue: 'Saturday' })
        ];
        return days[dayNum] || '';
    };

    const yesNo = (key, label) => ({
        accessorKey: key,
        header: t(key, { defaultValue: label }),
        cell: ({ getValue }) => getValue() ? t("yes", { defaultValue: "Yes" }) : t("no", { defaultValue: "No" })
    });

    const colorColumn = (key, label) => ({
        accessorKey: key,
        header: t(key, { defaultValue: label }),
        cell: ({ getValue }) => getValue() ? (
            <span className="flex items-center gap-2 font-mono text-xs">
                <span className="w-4 h-4 rounded border" style={{ backgroundColor: getValue() }} />
                {getValue()}
            </span>
        ) : '-'
    });

    const openOrderNow = (value) => {
        let parsed = value;
        if (typeof parsed === 'string') {
            try { parsed = JSON.parse(parsed); } catch { parsed = {}; }
        }
        setOrderNowSetting(parsed || {});
    };

    const columns = [
        {
            accessorKey: "foodManagement",
            header: t("foodManagement", { defaultValue: "Food Management" }),
            cell: ({ getValue }) => (
                <span className={`px-2 py-1 rounded text-xs ${getValue() ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {getValue() ? t("enabled", { defaultValue: "Enabled" }) : t("disabled", { defaultValue: "Disabled" })}
                </span>
            )
        },
        {
            accessorKey: "isBusy",
            header: t("isBusy", { defaultValue: "Is Busy" }),
            cell: ({ getValue }) => (
                <span className={`px-2 py-1 rounded text-xs ${getValue() ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                    {getValue() ? t("yes", { defaultValue: "Yes" }) : t("no", { defaultValue: "No" })}
                </span>
            )
        },
        {
            accessorKey: "cashEnabled",
            header: t("cashEnabled", { defaultValue: "Cash Enabled" }),
            cell: ({ getValue }) => (
                <span className={`px-2 py-1 rounded text-xs ${getValue() ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {getValue() ? t("enabled", { defaultValue: "Enabled" }) : t("disabled", { defaultValue: "Disabled" })}
                </span>
            )
        },
        {
            accessorKey: "enableOnlinePayment",
            header: t("enableOnlinePayment", { defaultValue: "Online Payment" }),
            cell: ({ getValue }) => {
                const isEnabled = getValue() ?? true;
                return (
                    <span className={`px-2 py-1 rounded text-xs ${isEnabled ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {isEnabled ? t("enabled", { defaultValue: "Enabled" }) : t("disabled", { defaultValue: "Disabled" })}
                    </span>
                );
            }
        },
        {
            accessorKey: "productView",
            header: t("productView", { defaultValue: "Product View" }),
            cell: ({ getValue }) => (
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-800 capitalize">
                    {getValue() || 'normal'}
                </span>
            )
        },
        {
            accessorKey: "scheduledDelivery",
            header: t("scheduledDelivery", { defaultValue: "Scheduled Delivery" }),
            cell: ({ getValue }) => getValue() ? t("yes", { defaultValue: "Yes" }) : t("no", { defaultValue: "No" })
        },
        {
            accessorKey: "reviewsSection",
            header: t("reviews", { defaultValue: "Reviews" }),
            cell: ({ getValue }) => getValue() ? t("visible", { defaultValue: "Visible" }) : t("hidden", { defaultValue: "Hidden" })
        },
        {
            accessorKey: "posSection",
            header: t("pos", { defaultValue: "POS" }),
            cell: ({ getValue }) => getValue() ? t("active", { defaultValue: "Active" }) : t("inactive", { defaultValue: "Inactive" })
        },
        {
            accessorKey: "homeDelivery",
            header: t("homeDelivery", { defaultValue: "Home Delivery" }),
            cell: ({ getValue }) => getValue() ? t("available", { defaultValue: "Available" }) : t("na", { defaultValue: "N/A" })
        },
        {
            accessorKey: "minOrderAmount",
            header: t("minOrder", { defaultValue: "Min Order" }),
            cell: ({ getValue }) => `${getValue()} EGP`
        },
        {
            header: t("deliveryTime", { defaultValue: "Delivery Time" }),
            cell: ({ row }) => `${row.original.minDeliveryTime} - ${row.original.maxDeliveryTime} min`
        },
        {
            header: t("takeawayTime", { defaultValue: "Takeaway Time" }),
            cell: ({ row }) => `${row.original.minTakeAwayTime ?? 0} - ${row.original.maxTakeAwayTime ?? 0} min`
        },
        {
            accessorKey: "weightMaxIncreasePercent",
            header: t("weightMaxIncreasePercent", { defaultValue: "Weight Max Increase %" }),
            cell: ({ getValue }) => `${getValue() ?? 10}%`
        },
        {
            accessorKey: "weightRestaurantTimeoutMin",
            header: t("weightRestaurantTimeoutMin", { defaultValue: "Restaurant Timeout" }),
            cell: ({ getValue }) => `${getValue() ?? 10} min`
        },
        {
            accessorKey: "weightCustomerTimeoutMin",
            header: t("weightCustomerTimeoutMin", { defaultValue: "Customer Timeout" }),
            cell: ({ getValue }) => `${getValue() ?? 15} min`
        },
        {
            accessorKey: "resetDailyOrderNumberTime",
            header: t("resetDailyOrderNumberTime", { defaultValue: "Reset Order Time" }),
            cell: ({ getValue }) => getValue() ? getValue().substring(0, 5) : '-'
        },
        {
            accessorKey: "dineIn",
            header: t("dineIn", { defaultValue: "Dine In" }),
            cell: ({ getValue }) => getValue() ? t("yes", { defaultValue: "Yes" }) : t("no", { defaultValue: "No" })
        },
        {
            accessorKey: "isTemporarilyClosed",
            header: t("isTemporarilyClosed", { defaultValue: "Temporarily Closed" }),
            cell: ({ getValue }) => (
                <span className={`px-2 py-1 rounded text-xs ${getValue() ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {getValue() ? t("yes", { defaultValue: "Yes" }) : t("no", { defaultValue: "No" })}
                </span>
            )
        },
        {
            accessorKey: "repeatNotification",
            header: t("repeatNotification", { defaultValue: "Repeat Notification" }),
            cell: ({ getValue }) => (
                <span className={`px-2 py-1 rounded text-xs ${getValue() ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {getValue() ? t("enabled", { defaultValue: "Enabled" }) : t("disabled", { defaultValue: "Disabled" })}
                </span>
            )
        },
        {
            accessorKey: "repeatNotificationDuration",
            header: t("repeatNotificationDuration", { defaultValue: "Repeat Duration" }),
            cell: ({ getValue, row }) => row.original.repeatNotification ? `${getValue()}` : '-'
        },
        {
            id: "repeatNotificationStatuses",
            header: t("repeatNotificationStatuses", { defaultValue: "Repeat Statuses" }),
            cell: ({ row }) => {
                if (!row.original.repeatNotification) return '-';

                let statuses = [];
                const rawStatuses = row.original.repeatNotificationStatuses;
                if (typeof rawStatuses === 'string') {
                    try {
                        statuses = JSON.parse(rawStatuses);
                    } catch (error) {
                        statuses = [];
                    }
                } else if (Array.isArray(rawStatuses)) {
                    statuses = rawStatuses;
                }

                return (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedStatuses(statuses);
                            setIsStatusesDialogOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-100 rounded-lg transition-colors shadow-sm"
                    >
                        <BellRing className="w-3.5 h-3.5" />
                        {t("viewStatuses", { defaultValue: "View Statuses" })}
                    </button>
                );
            }
        },
        yesNo("selfDelivery", "Self Delivery"),
        yesNo("takeaway", "Takeaway"),
        yesNo("orderSubscription", "Order Subscription"),
        yesNo("instantOrder", "Instant Order"),
        yesNo("halalTagStatus", "Halal Tag"),
        { accessorKey: "vegType", header: t("vegType", { defaultValue: "Veg Type" }) },
        yesNo("canEditOrder", "Can Edit Order"),
        yesNo("isAlwaysOpen", "Always Open"),
        yesNo("isSameTimeEveryDay", "Same Time Every Day"),
        colorColumn("firstColor", "First Color"),
        colorColumn("secondColor", "Second Color"),
        colorColumn("firstTextColor", "First Text Color"),
        colorColumn("secondTextColor", "Second Text Color"),
        {
            accessorKey: "repeatNotificationInterval",
            header: t("repeatNotificationInterval", { defaultValue: "Repeat Interval" }),
            cell: ({ getValue, row }) => row.original.repeatNotification ? (getValue() ?? '-') : '-'
        },
        yesNo("autoDeliverEnabled", "Auto Deliver"),
        {
            accessorKey: "metaPixelId",
            header: t("metaPixelId", { defaultValue: "Meta Pixel ID" }),
            cell: ({ getValue }) => getValue() || '-'
        },
        {
            id: "orderNowSetting",
            header: t("orderNowSetting", { defaultValue: "Order Now Settings" }),
            cell: ({ row }) => (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        openOrderNow(row.original.orderNowSetting);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
                >
                    <Eye className="w-3.5 h-3.5" />
                    {t("view", { defaultValue: "View" })}
                </button>
            )
        },
        {
            id: "workingHours",
            header: t("workingHours", { defaultValue: "Working Hours" }),
            cell: ({ row }) => {
                const schedules = row.original.schedules || [];
                return (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSchedules(schedules);
                            setIsDialogOpen(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-primary bg-primary/10 hover:bg-primary/20 rounded-lg transition-colors"
                    >
                        <CalendarDays className="w-3.5 h-3.5" />
                        {t("viewSchedules", { defaultValue: "View" })}
                    </button>
                );
            }
        }
    ];

    return (
        <div className="container mx-auto py-2 relative">
            <GenericDataTable
                title={t("restaurantSetting")}
                columns={columns}
                data={setting}
                isLoading={isLoading}
                queryKey="setting"
                editApiUrl="/api/restaurant/restaurantsetting"
                onEdit={(settingItem) => navigate(`/setting/edit/${settingItem.id}`)}
            />

            <Dialog open={!!orderNowSetting} onOpenChange={(open) => !open && setOrderNowSetting(null)}>
                <DialogContent className="sm:max-w-sm max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>{t("orderNowSetting", { defaultValue: "Order Now Settings" })}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-2">
                        {Object.entries(orderNowSetting || {}).map(([key, value]) => (
                            <div key={key} className="flex items-center justify-between border rounded-lg px-3 py-2 text-sm">
                                <span>{t(`orderNowSetting_${key}`, { defaultValue: key })}</span>
                                <span className={`px-2 py-0.5 rounded text-xs ${value ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                    {value ? t("enabled", { defaultValue: "Enabled" }) : t("disabled", { defaultValue: "Disabled" })}
                                </span>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>

            {isDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border mx-4">
                        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50/50">
                            <div className="flex items-center gap-2">
                                <CalendarDays className="w-5 h-5 text-primary" />
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {t("workingHours", { defaultValue: "Working Hours" })}
                                </h3>
                            </div>
                            <button onClick={() => setIsDialogOpen(false)} className="p-1 rounded-md hover:bg-gray-100 text-gray-500 transition-colors">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <div className="p-6 space-y-3 max-h-[60vh] overflow-y-auto">
                            {selectedSchedules.length > 0 ? (
                                [...selectedSchedules].sort((a, b) => a.dayOfWeek - b.dayOfWeek).map((schedule) => (
                                    <div key={schedule.id} className="flex items-center justify-between p-3 rounded-lg border bg-gray-50/50 text-sm">
                                        <span className="font-medium text-gray-700">{getDayName(schedule.dayOfWeek)}</span>
                                        {schedule.isOffDay ? (
                                            <span className="px-2 py-0.5 text-xs font-semibold text-red-700 bg-red-50 rounded-md">{t("offDay", { defaultValue: "Closed" })}</span>
                                        ) : (
                                            <div className="flex items-center gap-1.5 text-gray-600 font-mono text-xs dir-ltr">
                                                <span>{schedule.openingTime}</span><span className="text-gray-400">-</span><span>{schedule.closingTime}</span>
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <p className="text-center text-sm text-gray-500 py-4">{t("noSchedulesFound", { defaultValue: "No schedule data available" })}</p>
                            )}
                        </div>
                        <div className="px-6 py-4 border-t bg-gray-50/50 flex justify-end">
                            <button type="button" onClick={() => setIsDialogOpen(false)} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-50 transition-colors">
                                {t("close", { defaultValue: "Close" })}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isStatusesDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden border mx-4">
                        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50/50">
                            <div className="flex items-center gap-2">
                                <BellRing className="w-5 h-5 text-blue-600" />
                                <h3 className="text-base font-semibold text-gray-900">
                                    {t("repeatNotificationStatuses", { defaultValue: "Repeat Statuses" })}
                                </h3>
                            </div>
                            <button
                                onClick={() => setIsStatusesDialogOpen(false)}
                                className="p-1 rounded-md hover:bg-gray-100 text-gray-500 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            {selectedStatuses.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {selectedStatuses.map((status, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-full text-sm font-medium capitalize"
                                        >
                                            <CheckCircle2 className="w-4 h-4" />
                                            {status.replace('_', ' ')}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-center text-sm text-gray-500 py-4">
                                    {t("noStatusesFound", { defaultValue: "No statuses selected." })}
                                </p>
                            )}
                        </div>

                        <div className="px-6 py-4 border-t bg-gray-50/50 flex justify-end">
                            <button
                                type="button"
                                onClick={() => setIsStatusesDialogOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
                            >
                                {t("close", { defaultValue: "Close" })}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}