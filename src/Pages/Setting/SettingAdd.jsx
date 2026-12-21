import React from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import AddPage from '@/components/AddPage';
import { useQuery } from '@tanstack/react-query';
import api from '@/api/axios';
import LoadingSpinner from '@/components/LoadingSpinner';
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Controller, useFieldArray } from 'react-hook-form';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

const ORDER_NOW_DEFAULTS = {
    hotline: true,
    branches: true,
    name: true,
    orderNow: true,
    eMenu: false,
    socialMedia: true,
    menuPdf: false,
    iosIcon: true,
    androidIcon: true,
};

const ORDER_NOW_LABELS = {
    hotline: 'Hotline',
    branches: 'Branches',
    name: 'Name',
    orderNow: 'Order Now',
    eMenu: 'E-Menu',
    socialMedia: 'Social Media',
    menuPdf: 'Menu PDF',
    iosIcon: 'iOS Icon',
    androidIcon: 'Android Icon',
};

// Merges the saved value (object or JSON string) over the defaults
const parseOrderNow = (value) => {
    let parsed = value;
    if (typeof parsed === 'string') {
        try { parsed = JSON.parse(parsed); } catch { parsed = {}; }
    }
    return Object.fromEntries(
        Object.entries(ORDER_NOW_DEFAULTS).map(([key, fallback]) => [key, parsed?.[key] ?? fallback])
    );
};

const SettingPageAdd = () => {
    const { id } = useParams();
    const { state } = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation();

    const { data: fullData, isLoading: isFetching } = useQuery({
        queryKey: ['setting', id],
        queryFn: async () => {
            const { data } = await api.get(`/api/restaurant/restaurantsetting`);
            return data.data;
        },
        enabled: !!id && !state?.settingData,
    });

    const rawData = state?.settingData || fullData;

    const defaultInitialData = {
        foodManagement: false,
        isBusy: false,
        cashEnabled: true,
        enableOnlinePayment: true,
        productView: "normal",
        scheduledDelivery: false,
        reviewsSection: false,
        posSection: true,
        selfDelivery: false,
        homeDelivery: true,
        takeaway: true,
        orderSubscription: false,
        instantOrder: false,
        halalTagStatus: true,
        dineIn: true,
        vegType: "BOTH",
        canEditOrder: true,
        minOrderAmount: 50,
        minDeliveryTime: 15,
        maxDeliveryTime: 45,
        minTakeAwayTime: 10,
        maxTakeAwayTime: 30,
        weightMaxIncreasePercent: 10,
        weightRestaurantTimeoutMin: 10,
        weightCustomerTimeoutMin: 15,
        resetDailyOrderNumberTime: "00:00",
        isAlwaysOpen: false,
        isSameTimeEveryDay: false,
        isTemporarilyClosed: false,
        firstColor: "",
        secondColor: "",
        firstTextColor: "",
        secondTextColor: "",
        repeatNotification: false,
        repeatNotificationDuration: 5,
        repeatNotificationInterval: 60,
        autoDeliverEnabled: false,
        orderNowSetting: ORDER_NOW_DEFAULTS,
        metaPixelId: "",
        repeatNotificationStatuses: ["pending", "accepted", "preparing", "out_for_delivery"],
        schedules: [
            { dayOfWeek: 0, isOffDay: false, openingTime: "09:00", closingTime: "23:00" },
            { dayOfWeek: 1, isOffDay: false, openingTime: "09:00", closingTime: "23:00" },
            { dayOfWeek: 2, isOffDay: false, openingTime: "09:00", closingTime: "23:00" },
            { dayOfWeek: 3, isOffDay: false, openingTime: "09:00", closingTime: "23:00" },
            { dayOfWeek: 4, isOffDay: false, openingTime: "09:00", closingTime: "23:00" },
            { dayOfWeek: 5, isOffDay: true, openingTime: "", closingTime: "" },
            { dayOfWeek: 6, isOffDay: false, openingTime: "09:00", closingTime: "23:00" }
        ]
    };

    const initialData = React.useMemo(() => {
        if (!rawData) return null;

        const formattedSchedules = (rawData.schedules || []).map(s => ({
            dayOfWeek: Number(s.dayOfWeek),
            isOffDay: !!s.isOffDay,
            openingTime: s.openingTime ? s.openingTime.substring(0, 5) : "",
            closingTime: s.closingTime ? s.closingTime.substring(0, 5) : ""
        }));

        let parsedStatuses = ["pending", "accepted", "preparing", "out_for_delivery"];
        if (rawData.settings?.repeatNotificationStatuses) {
            if (typeof rawData.settings.repeatNotificationStatuses === 'string') {
                try {
                    parsedStatuses = JSON.parse(rawData.settings.repeatNotificationStatuses);
                } catch (e) {
                    parsedStatuses = [];
                }
            } else if (Array.isArray(rawData.settings.repeatNotificationStatuses)) {
                parsedStatuses = rawData.settings.repeatNotificationStatuses;
            }
        }

        return {
            id: rawData.settings?.id || rawData.id,
            foodManagement: rawData.settings?.foodManagement ?? false,
            isBusy: rawData.settings?.isBusy ?? false,
            cashEnabled: rawData.settings?.cashEnabled ?? true,
            enableOnlinePayment: rawData.settings?.enableOnlinePayment ?? true,
            productView: rawData.settings?.productView || "normal",
            scheduledDelivery: rawData.settings?.scheduledDelivery ?? false,
            reviewsSection: rawData.settings?.reviewsSection ?? false,
            posSection: rawData.settings?.posSection ?? true,
            selfDelivery: rawData.settings?.selfDelivery ?? false,
            homeDelivery: rawData.settings?.homeDelivery ?? true,
            takeaway: rawData.settings?.takeaway ?? true,
            orderSubscription: rawData.settings?.orderSubscription ?? false,
            instantOrder: rawData.settings?.instantOrder ?? false,
            halalTagStatus: rawData.settings?.halalTagStatus ?? true,
            dineIn: rawData.settings?.dineIn ?? true,
            vegType: rawData.settings?.vegType || "BOTH",
            canEditOrder: rawData.settings?.canEditOrder ?? true,
            minOrderAmount: rawData.settings?.minOrderAmount ?? 50,
            minDeliveryTime: rawData.settings?.minDeliveryTime ?? 15,
            maxDeliveryTime: rawData.settings?.maxDeliveryTime ?? 45,
            minTakeAwayTime: rawData.settings?.minTakeAwayTime ?? 10,
            maxTakeAwayTime: rawData.settings?.maxTakeAwayTime ?? 30,
            weightMaxIncreasePercent: rawData.settings?.weightMaxIncreasePercent ?? 10,
            weightRestaurantTimeoutMin: rawData.settings?.weightRestaurantTimeoutMin ?? 10,
            weightCustomerTimeoutMin: rawData.settings?.weightCustomerTimeoutMin ?? 15,
            resetDailyOrderNumberTime: rawData.settings?.resetDailyOrderNumberTime ? rawData.settings.resetDailyOrderNumberTime.substring(0, 5) : "00:00",
            isAlwaysOpen: rawData.settings?.isAlwaysOpen ?? false,
            isSameTimeEveryDay: rawData.settings?.isSameTimeEveryDay ?? false,
            isTemporarilyClosed: rawData.settings?.isTemporarilyClosed ?? false,
            firstColor: rawData.settings?.firstColor || "",
            secondColor: rawData.settings?.secondColor || "",
            firstTextColor: rawData.settings?.firstTextColor || "",
            secondTextColor: rawData.settings?.secondTextColor || "",
            repeatNotification: rawData.settings?.repeatNotification ?? false,
            repeatNotificationDuration: rawData.settings?.repeatNotificationDuration ?? 5,
            repeatNotificationStatuses: parsedStatuses,
            repeatNotificationInterval: rawData.settings?.repeatNotificationInterval ?? 60,
            autoDeliverEnabled: rawData.settings?.autoDeliverEnabled ?? false,
            orderNowSetting: parseOrderNow(rawData.settings?.orderNowSetting ?? rawData.orderNowSetting),
            metaPixelId: rawData.settings?.metaPixelId ?? rawData.metaPixelId ?? "",
            schedules: formattedSchedules.length > 0 ? formattedSchedules : defaultInitialData.schedules
        };
    }, [JSON.stringify(rawData)]);

    const daysOfWeekOptions = [
        { value: 0, label: t('sunday') },
        { value: 1, label: t('monday') },
        { value: 2, label: t('tuesday') },
        { value: 3, label: t('wednesday') },
        { value: 4, label: t('thursday') },
        { value: 5, label: t('friday') },
        { value: 6, label: t('saturday') }
    ];

    const handleTransformPayload = (data) => {
        return {
            settings: {
                foodManagement: data.foodManagement ?? false,
                isBusy: data.isBusy ?? false,
                cashEnabled: data.cashEnabled ?? true,
                enableOnlinePayment: data.enableOnlinePayment ?? true,
                productView: data.productView || "normal",
                scheduledDelivery: data.scheduledDelivery ?? false,
                reviewsSection: data.reviewsSection ?? false,
                posSection: data.posSection ?? true,
                selfDelivery: data.selfDelivery ?? false,
                homeDelivery: data.homeDelivery ?? true,
                takeaway: data.takeaway ?? true,
                orderSubscription: data.orderSubscription ?? false,
                instantOrder: data.instantOrder ?? false,
                halalTagStatus: data.halalTagStatus ?? true,
                dineIn: data.dineIn ?? true,
                vegType: data.vegType || "BOTH",
                canEditOrder: data.canEditOrder ?? true,
                minOrderAmount: Number(data.minOrderAmount) || 50,
                minDeliveryTime: Number(data.minDeliveryTime) || 15,
                maxDeliveryTime: Number(data.maxDeliveryTime) || 45,
                minTakeAwayTime: Number(data.minTakeAwayTime) || 10,
                maxTakeAwayTime: Number(data.maxTakeAwayTime) || 30,
                weightMaxIncreasePercent: Number(data.weightMaxIncreasePercent) || 10,
                weightRestaurantTimeoutMin: Number(data.weightRestaurantTimeoutMin) || 10,
                weightCustomerTimeoutMin: Number(data.weightCustomerTimeoutMin) || 15,
                resetDailyOrderNumberTime: data.resetDailyOrderNumberTime || "00:00",
                isAlwaysOpen: data.isAlwaysOpen ?? false,
                isSameTimeEveryDay: data.isSameTimeEveryDay ?? false,
                isTemporarilyClosed: data.isTemporarilyClosed ?? false,
                firstColor: data.firstColor || "",
                secondColor: data.secondColor || "",
                firstTextColor: data.firstTextColor || "",
                secondTextColor: data.secondTextColor || "",
                repeatNotification: data.repeatNotification ?? false,
                repeatNotificationDuration: data.repeatNotification ? Number(data.repeatNotificationDuration) : 0,
                repeatNotificationStatuses: data.repeatNotification ? JSON.stringify(data.repeatNotificationStatuses || []) : JSON.stringify([]),
                repeatNotificationInterval: data.repeatNotification ? Number(data.repeatNotificationInterval) || 60 : 0,
                autoDeliverEnabled: data.autoDeliverEnabled ?? false,
                orderNowSetting: parseOrderNow(data.orderNowSetting),
                metaPixelId: String(data.metaPixelId ?? "").trim(),
            },
            schedules: (data.schedules || []).map(schedule => ({
                dayOfWeek: Number(schedule.dayOfWeek),
                isOffDay: schedule.isOffDay ?? false,
                openingTime: schedule.isOffDay ? null : (schedule.openingTime || null),
                closingTime: schedule.isOffDay ? null : (schedule.closingTime || null)
            }))
        };
    };

    if (id && isFetching) return <LoadingSpinner />;

    const switchItems = [
        { name: "foodManagement", label: t('foodManagementLabel', { defaultValue: 'Food Management' }) },
        { name: "isBusy", label: t('isBusy', { defaultValue: 'Is Busy' }) },
        { name: "cashEnabled", label: t('cashEnabled', { defaultValue: 'Cash Enabled' }) },
        { name: "enableOnlinePayment", label: t('enableOnlinePayment', { defaultValue: 'Online Payment' }) },
        { name: "scheduledDelivery", label: t('scheduledDeliveryLabel', { defaultValue: 'Scheduled Delivery' }) },
        { name: "reviewsSection", label: t('reviewsSectionLabel', { defaultValue: 'Reviews Section' }) },
        { name: "posSection", label: t('posSectionLabel', { defaultValue: 'POS Section' }) },
        { name: "selfDelivery", label: t('selfDeliveryLabel', { defaultValue: 'Self Delivery' }) },
        { name: "homeDelivery", label: t('homeDeliveryLabel', { defaultValue: 'Home Delivery' }) },
        { name: "takeaway", label: t('takeawayLabel', { defaultValue: 'Takeaway' }) },
        { name: "orderSubscription", label: t('orderSubscriptionLabel', { defaultValue: 'Order Subscription' }) },
        { name: "instantOrder", label: t('instantOrderLabel', { defaultValue: 'Instant Order' }) },
        { name: "halalTagStatus", label: t('halalTagStatusLabel', { defaultValue: 'Halal Tag Status' }) },
        { name: "dineIn", label: t('dineInLabel', { defaultValue: 'Dine In' }) },
        { name: "canEditOrder", label: t('canEditOrderLabel', { defaultValue: 'Can Edit Order' }) },
        { name: "isAlwaysOpen", label: t('isAlwaysOpenLabel', { defaultValue: 'Is Always Open' }) },
        { name: "isSameTimeEveryDay", label: t('sameTimeEveryDayLabel', { defaultValue: 'Same Time Every Day' }) },
        { name: "isTemporarilyClosed", label: t('isTemporarilyClosedLabel', { defaultValue: 'Temporarily Closed' }) },
        { name: "repeatNotification", label: t('repeatNotificationLabel', { defaultValue: 'Repeat Notification' }) },
        { name: "autoDeliverEnabled", label: t('autoDeliverEnabledLabel', { defaultValue: 'Auto Deliver' }) },
    ];

    return (
        <AddPage
            title={t('storeSettings')}
            apiUrl="/api/restaurant/restaurantsetting"
            queryKey={['setting']}
            method="PUT"
            bypassIdInEdit={true}
            transformPayload={handleTransformPayload}
            initialData={initialData || defaultInitialData}
            onSuccessAction={() => {
                navigate("/setting");
            }}
        >
            {(methods) => {
                const { control, register, watch, setValue } = methods;

                const { fields, append, remove } = useFieldArray({
                    control,
                    name: "schedules"
                });

                const schedulesWatch = watch("schedules") || [];
                const isRepeatNotificationEnabled = watch("repeatNotification");

                return (
                    <div className="space-y-8 mt-6 border-t pt-6 col-span-full">

                        <div>
                            <h3 className="text-lg font-bold mb-4 text-primary">{t('generalSettings')}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-muted/20 p-4 rounded-lg">

                                {switchItems.map((sw) => (
                                    <div key={sw.name} className="flex items-center justify-between p-3 border rounded bg-white shadow-sm">
                                        <Label htmlFor={sw.name} className="cursor-pointer font-medium text-sm text-gray-700">{sw.label}</Label>
                                        <Controller
                                            name={sw.name}
                                            control={control}
                                            render={({ field: { onChange, value } }) => (
                                                <Switch checked={!!value} onCheckedChange={onChange} id={sw.name} />
                                            )}
                                        />
                                    </div>
                                ))}

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('productViewLabel', { defaultValue: 'Product View' })}</Label>
                                    <select
                                        {...register("productView")}
                                        className="w-full p-2 border border-input rounded-md text-sm h-10 bg-white focus:outline-none focus:ring-2 focus:ring-ring"
                                    >
                                        <option value="normal">normal</option>
                                        <option value="select">select</option>
                                    </select>
                                </div>

                                {isRepeatNotificationEnabled && (
                                    <>
                                        <div className="space-y-2">
                                            <Label className="text-gray-700 font-medium">{t('repeatNotificationDuration')}</Label>
                                            <Input type="number" {...register("repeatNotificationDuration", { valueAsNumber: true })} />
                                        </div>

                                        <div className="space-y-2">
                                            <Label className="text-gray-700 font-medium">{t('repeatNotificationIntervalLabel', { defaultValue: 'Repeat Interval' })}</Label>
                                            <Input type="number" {...register("repeatNotificationInterval", { valueAsNumber: true })} />
                                        </div>

                                        <div className="space-y-2 md:col-span-3">
                                            <Label className="text-gray-700 font-medium">{t('targetStatusesLabel')}</Label>
                                            <div className="flex flex-wrap gap-2 mt-2">
                                                {["pending", "accepted", "preparing", "out_for_delivery"].map(status => (
                                                    <label key={status} className="relative cursor-pointer group">
                                                        <input
                                                            type="checkbox"
                                                            value={status}
                                                            {...register("repeatNotificationStatuses")}
                                                            className="peer sr-only"
                                                        />
                                                        <div className="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 border border-transparent rounded-full select-none transition-all duration-200 peer-checked:bg-blue-50 peer-checked:text-blue-700 peer-checked:border-blue-200 peer-checked:shadow-sm hover:bg-gray-200 peer-focus-visible:ring-2 peer-focus-visible:ring-ring">
                                                            {status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                                        </div>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="metaPixelId" className="text-gray-700 font-medium">{t('metaPixelId', { defaultValue: 'Meta Pixel ID' })}</Label>
                                    <Input id="metaPixelId" type="text" inputMode="numeric" dir="ltr" {...register("metaPixelId")} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('resetDailyOrderTime')}</Label>
                                    <Input type="time" {...register("resetDailyOrderNumberTime")} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('firstColorLabel')}</Label>
                                    <Input type="input" {...register("firstColor")} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('secondColorLabel')}</Label>
                                    <Input type="input" {...register("secondColor")} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('firstTextColorLabel')}</Label>
                                    <Input type="input" {...register("firstTextColor")} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('secondTextColorLabel')}</Label>
                                    <Input type="input" {...register("secondTextColor")} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('minOrderAmountLabel')}</Label>
                                    <Input type="number" {...register("minOrderAmount", { valueAsNumber: true })} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('minDeliveryTimeLabel')}</Label>
                                    <Input type="number" {...register("minDeliveryTime", { valueAsNumber: true })} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('maxDeliveryTimeLabel')}</Label>
                                    <Input type="number" {...register("maxDeliveryTime", { valueAsNumber: true })} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('minTakeAwayTimeLabel')}</Label>
                                    <Input type="number" {...register("minTakeAwayTime", { valueAsNumber: true })} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('maxTakeAwayTimeLabel')}</Label>
                                    <Input type="number" {...register("maxTakeAwayTime", { valueAsNumber: true })} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('weightMaxIncreasePercentLabel', { defaultValue: 'Weight Max Increase %' })}</Label>
                                    <Input type="number" {...register("weightMaxIncreasePercent", { valueAsNumber: true })} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('weightRestaurantTimeoutMinLabel', { defaultValue: 'Restaurant Timeout (min)' })}</Label>
                                    <Input type="number" {...register("weightRestaurantTimeoutMin", { valueAsNumber: true })} />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">{t('weightCustomerTimeoutMinLabel', { defaultValue: 'Customer Timeout (min)' })}</Label>
                                    <Input type="number" {...register("weightCustomerTimeoutMin", { valueAsNumber: true })} />
                                </div>
                            </div>
                        </div>

                        <hr className="my-6" />

                        <div>
                            <h3 className="text-lg font-bold mb-4 text-primary">{t('orderNowSetting', { defaultValue: 'Order Now Settings' })}</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-muted/20 p-4 rounded-lg">
                                {Object.keys(ORDER_NOW_DEFAULTS).map((key) => (
                                    <div key={key} className="flex items-center justify-between p-3 border rounded bg-white shadow-sm">
                                        <Label htmlFor={`orderNow-${key}`} className="cursor-pointer font-medium text-sm text-gray-700">
                                            {t(`orderNowSetting_${key}`, { defaultValue: ORDER_NOW_LABELS[key] })}
                                        </Label>
                                        <Controller
                                            name={`orderNowSetting.${key}`}
                                            control={control}
                                            render={({ field: { onChange, value } }) => (
                                                <Switch id={`orderNow-${key}`} checked={!!value} onCheckedChange={onChange} />
                                            )}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <hr className="my-6" />

                        <div>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-primary">{t('workingHours')}</h3>
                                <button
                                    type="button"
                                    onClick={() => append({ dayOfWeek: 0, isOffDay: false, openingTime: "09:00", closingTime: "23:00" })}
                                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-primary hover:bg-primary/90 rounded-lg transition-colors shadow-sm"
                                >
                                    <Plus className="w-4 h-4" />
                                    {t('addNewShift')}
                                </button>
                            </div>

                            <div className="space-y-4 bg-muted/10 p-4 rounded-lg">
                                {fields.map((field, index) => {
                                    const isOff = schedulesWatch[index]?.isOffDay;
                                    return (
                                        <div key={field.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center p-3 border rounded bg-white shadow-sm relative group">

                                            <div className="flex flex-col gap-1">
                                                <Label className="text-xs text-gray-500 md:hidden">{t('dayLabel')}</Label>
                                                <select
                                                    {...register(`schedules.${index}.dayOfWeek`, { valueAsNumber: true })}
                                                    className="w-full p-2 border rounded-md text-sm h-9 bg-white"
                                                >
                                                    {daysOfWeekOptions.map(option => (
                                                        <option key={option.value} value={option.value}>{option.label}</option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div className="flex items-center gap-2 pt-2 md:pt-0">
                                                <Controller
                                                    name={`schedules.${index}.isOffDay`}
                                                    control={control}
                                                    render={({ field: { onChange, value } }) => (
                                                        <Switch
                                                            checked={!!value}
                                                            onCheckedChange={(checked) => {
                                                                onChange(checked);
                                                                if (checked) {
                                                                    setValue(`schedules.${index}.openingTime`, "");
                                                                    setValue(`schedules.${index}.closingTime`, "");
                                                                } else {
                                                                    setValue(`schedules.${index}.openingTime`, "09:00");
                                                                    setValue(`schedules.${index}.closingTime`, "23:00");
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                />
                                                <Label className="text-xs font-medium text-gray-600">{t('offDayClosed')}</Label>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <Label className="text-xs text-gray-500 shrink-0">{t('fromLabel')}</Label>
                                                <Input
                                                    type="time"
                                                    disabled={isOff}
                                                    {...register(`schedules.${index}.openingTime`)}
                                                    className="h-9"
                                                />
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <Label className="text-xs text-gray-500 shrink-0">{t('toLabel')}</Label>
                                                <Input
                                                    type="time"
                                                    disabled={isOff}
                                                    {...register(`schedules.${index}.closingTime`)}
                                                    className="h-9"
                                                />
                                            </div>

                                            <div className="flex justify-end pt-2 md:pt-0">
                                                <button
                                                    type="button"
                                                    onClick={() => remove(index)}
                                                    className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                                                    title={t('removeShiftTitle')}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}

                                {fields.length === 0 && (
                                    <p className="text-center text-sm text-gray-500 py-4">{t('noSchedulesMsg')}</p>
                                )}
                            </div>
                        </div>

                    </div>
                );
            }}
        </AddPage>
    );
};

export default SettingPageAdd;