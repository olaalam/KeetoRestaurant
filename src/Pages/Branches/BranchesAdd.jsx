import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/api/axios';
import AddPage from '@/components/AddPage';
import LoadingSpinner from '@/components/LoadingSpinner';
import MapComponent from '@/components/MapComponent';
import { useTranslation } from "@/hooks/useTranslation";
import { MapPin, StepBack } from "lucide-react";
const LocationSync = ({ methods, location, setLocation }) => {
    const latVal = methods.watch('lat');
    const lngVal = methods.watch('lng');

    useEffect(() => {
        const lat = parseFloat(latVal);
        const lng = parseFloat(lngVal);
        if (!isNaN(lat) && !isNaN(lng) && (lat !== location.lat || lng !== location.lng)) {
            setLocation({ lat, lng });
        }
    }, [latVal, lngVal]);

    return null;
};

const MODULES = ['delivery', 'takeaway', 'dine_in'];
const MODULE_LABELS = { delivery: 'Delivery', takeaway: 'Takeaway', dine_in: 'Dine In' };

// Accepts an array, a JSON string, or "all" from the API
const normalizeModules = (value) => {
    let list = value;
    if (typeof list === 'string') {
        try { list = JSON.parse(list); } catch { list = list.split(',').map(v => v.trim()); }
    }
    if (!Array.isArray(list)) list = list ? [list] : [];
    return list.includes('all') ? MODULES : list.filter(v => MODULES.includes(v));
};

const ModulesSelect = ({ methods, t }) => {
    methods.register('modules', {
        validate: v => v?.length > 0 || t('selectAtLeastOneModule') || 'Select at least one module',
    });
    const selected = methods.watch('modules') || [];
    const allSelected = MODULES.every(m => selected.includes(m));
    const error = methods.formState.errors.modules;

    const update = (next) =>
        methods.setValue('modules', next, { shouldDirty: true, shouldValidate: true });

    const toggle = (module) =>
        update(selected.includes(module)
            ? selected.filter(m => m !== module)
            : [...selected, module]);

    const options = [
        { value: 'all', label: t('all') || 'All', checked: allSelected, onChange: () => update(allSelected ? [] : MODULES) },
        ...MODULES.map(m => ({ value: m, label: t(m) || MODULE_LABELS[m], checked: selected.includes(m), onChange: () => toggle(m) })),
    ];

    return (
        <fieldset className="space-y-2">
            <legend className="text-sm font-medium mb-2">{t('modules') || 'Modules'}</legend>
            <div className="flex flex-wrap gap-3">
                {options.map(option => (
                    <label key={option.value} className="flex items-center gap-2 border rounded-lg px-3 py-2 text-sm cursor-pointer hover:bg-muted">
                        <input type="checkbox" className="accent-primary" checked={option.checked} onChange={option.onChange} />
                        {option.label}
                    </label>
                ))}
            </div>
            {error && <p className="text-sm text-red-500">{error.message}</p>}
        </fieldset>
    );
};

const RestaurantAdd = () => {
    const { id } = useParams();
    const { state } = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const isEdit = !!id;

    const [selectedCityId, setSelectedCityId] = useState('');
    // تعريف الـ State الخاص بالموقع الجغرافي لتفادي أخطاء عدم التعريف
    const [location, setLocation] = useState({ lat: 30.0444, lng: 31.2357 }); // قيم افتراضية (مثال: القاهرة)

    // جلب قائمة المدن والمناطق من الـ API
    const { data: selectionData = { zones: [], cities: [] }, isLoading: isLoadingZones } = useQuery({
        queryKey: ['DeliveryZonesSelect'],
        queryFn: async () => {
            const res = await api.get('/api/restaurant/restaurant-zone-delivery-fees/select');
            const responseData = res.data?.data?.data || {};
            return {
                zones: responseData.zonesselect || [],
                cities: responseData.citiesselect || []
            };
        }
    });

    const { data: zones = [], isLoading: isLoadingSelect } = useQuery({
        queryKey: ['branchSelectData'],
        queryFn: async () => {
            const res = await api.get('/api/restaurant/branches/zone');
            return res.data.data.data || [];
        }
    });

    const { data: fetchedData, isLoading: isFetching } = useQuery({
        queryKey: ['branch', id],
        queryFn: async () => {
            const { data } = await api.get(`/api/restaurant/branches/${id}`);
            const raw = data.data.data;
            return {
                ...raw,
                cuisineId: String(raw.cuisineId),
                zoneId: String(raw.zoneId),
                tags: Array.isArray(raw.tags) ? raw.tags.join(', ') : raw.tags,
            };
        },
        enabled: !!id && !state?.branchData,
    });

    const rawData = state?.zoneDeliveryData || fetchedData;

    // تحويل البيانات (Mapping) واستخراج cityId في حالة التعديل
    const initialData = useMemo(() => {
        if (!rawData) return null;

        const zoneId = rawData.zone?.id || rawData.zoneId;
        const zone = selectionData.zones.find(z => String(z.id) === String(zoneId));
        const cityId = zone?.cityId || rawData.cityId || '';

        return {
            ...rawData,
            cityId: String(cityId),
            zoneId: String(zoneId),
            modules: normalizeModules(rawData.modules),
            deliveryFee: rawData.deliveryFee,
            deliveryRadiusKm: rawData.deliveryRadiusKm,
            lat: String(rawData.lat || ""),
            lng: String(rawData.lng || ""),
        };
    }, [rawData, selectionData.zones]);

    // تعيين المدينة كقيمة افتراضية عند تحميل بيانات التعديل
    useEffect(() => {
        if (initialData?.cityId && !selectedCityId) {
            setSelectedCityId(initialData.cityId);
        }
    }, [initialData, selectedCityId]);

    // تصفية المناطق بناءً على المدينة المختارة
    const filteredZones = useMemo(() => {
        if (!selectedCityId) return [];
        return selectionData.zones.filter(z =>
            String(z.cityId) === String(selectedCityId)
        );
    }, [selectedCityId, selectionData.zones]);

    // تحديث موقع الخريطة عند تحميل البيانات
    useEffect(() => {
        if (fetchedData?.lat && fetchedData?.lng) {
            setLocation({
                lat: parseFloat(fetchedData.lat),
                lng: parseFloat(fetchedData.lng)
            });
        }
    }, [fetchedData]);

    useEffect(() => {
        if (initialData?.lat && initialData?.lng) {
            setLocation({
                lat: parseFloat(initialData.lat),
                lng: parseFloat(initialData.lng)
            });
        }
    }, [initialData]);

    if (id && (isFetching || isLoadingSelect || isLoadingZones)) return <LoadingSpinner />;

    // بناء مصفوفة الحقول وتمرير الـ methods للتحكم بها عند الحاجة
    const getFields = (methods) => [
        { name: 'name', label: t('branchName'), required: true },
        { name: 'nameAr', label: t('nameAr'), required: true },
        { name: 'nameFr', label: t('nameFr'), required: true },
        { name: 'phoneNumber', label: t('phoneNumberLabel'), type: 'text', required: true },
        { name: 'deliveryRadiusKm', label: t('deliveryRadiusKm'), type: 'number', step: "0.1", required: true, },
        { name: 'address', label: t('addressLabel'), type: 'text', required: true },
        { name: 'addressAr', label: t('addressLabelAr'), type: 'text', required: true },
        {
            name: 'cityId',
            label: t('city'),
            required: true,
            type: 'select',
            options: selectionData.cities.map(c => ({
                value: String(c.id),
                label: c.name
            })),
            onChange: (e) => {
                const value = e?.target?.value !== undefined ? e.target.value : e;
                setSelectedCityId(value);

                // تصفير قيمة المنطقة في الفورم عند تغيير المدينة لضمان عدم إرسال داتا متضاربة
                if (methods) {
                    methods.setValue('zoneId', '', { shouldDirty: true, shouldValidate: true });
                }
            }
        },
        {
            name: 'zoneId',
            label: t('zone'),
            required: true,
            type: 'select',
            options: filteredZones.map(z => ({
                value: String(z.id),
                label: z.name
            })),
            disabled: !selectedCityId
        },
        // 🟢 إضافة حقول الـ lat و lng هنا لتظهر داخل الفورم وتُرسل للـ API
        {
            name: 'lat',
            label: t('latitude') || 'Latitude',
            required: true,
            type: 'text',
            disabled: false // معطلة حتى لا يقوم المستخدم بتعديلها يدوياً بل عبر الخريطة فقط
        },
        {
            name: 'lng',
            label: t('longitude') || 'Longitude',
            required: true,
            type: 'text',
            disabled: false // معطلة حتى لا يقوم المستخدم بتعديلها يدوياً بل عبر الخريطة فقط
        },
    ];

    return (
        <AddPage
            title={t('branchTitle')}
            apiUrl="/api/restaurant/branches"
            queryKey="branches"
            fields={getFields()}
            initialData={initialData}
            onSuccessAction={() => navigate(-1)}
        >
            {(methods) => {
                // --- جديد: مراقبة قيمة حقل الكيلومترات لحظياً ---
                const currentRadiusKm = methods.watch('deliveryRadiusKm');

                return (
                    <div className="space-y-4 pt-4 border-t">
                        <ModulesSelect methods={methods} t={t} />
                        <div className="flex items-center gap-2">
                            <MapPin className="text-primary w-5 h-5" />
                            <h3 className="text-lg font-semibold">Zone Location</h3>
                        </div>
                        <p className="text-sm text-gray-500 mb-4">Click on the map or drag the marker to set the zone's exact location.</p>
                        <LocationSync methods={methods} location={location} setLocation={setLocation} />
                        <div className="border rounded-xl p-1 relative">
                            <MapComponent
                                form={methods}
                                selectedLocation={location}
                                setLocationState={setLocation}
                                isMapClickEnabled={true}
                                // --- جديد: تمرير قيمة الريدياس للخريطة ---
                                radiusKm={currentRadiusKm}
                                handleMapClick={(e) => {
                                    const { lat, lng } = e.latlng;
                                    setLocation({ lat, lng });

                                    methods.setValue('lat', String(lat), { shouldDirty: true, shouldValidate: true });
                                    methods.setValue('lng', String(lng), { shouldDirty: true, shouldValidate: true });
                                }}
                                onMarkerDragEnd={(e) => {
                                    const { lat, lng } = e.target.getLatLng();
                                    setLocation({ lat, lng });

                                    methods.setValue('lat', String(lat), { shouldDirty: true, shouldValidate: true });
                                    methods.setValue('lng', String(lng), { shouldDirty: true, shouldValidate: true });
                                }}
                            />
                        </div>
                    </div>
                );
            }}
        </AddPage>
    );
};

export default RestaurantAdd;