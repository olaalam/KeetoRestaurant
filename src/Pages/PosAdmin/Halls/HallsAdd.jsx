import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Loader2, MapPin } from "lucide-react";
import AddPage from "@/components/AddPage";
import MapComponent from "@/components/MapComponent";
import { useGet } from "@/hooks/useGet";
import { useTranslation } from "@/hooks/useTranslation";
import { HALLS_URL, getBranchId, isOn, toBranchOptions, toItem } from "./Halls";

const LocationSync = ({ methods, location, setLocation }) => {
  const lat = methods.watch("lat");
  const lng = methods.watch("lng");

  useEffect(() => {
    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lng);

    if (
      Number.isFinite(parsedLat) &&
      Number.isFinite(parsedLng) &&
      (parsedLat !== location.lat || parsedLng !== location.lng)
    ) {
      setLocation({ lat: parsedLat, lng: parsedLng });
    }
  }, [lat, lng, location.lat, location.lng, setLocation]);

  return null;
};

export default function HallsAdd() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isRTL } = useTranslation();
  const tr = (en, ar) => (isRTL ? ar : en);
  const [location, setLocation] = useState({ lat: 30.0444, lng: 31.2357 });

  const { data: branchesRes } = useGet("hall-branches", `${HALLS_URL}/branches`);
  const { data: hallRes, isLoading } = useGet(["halls", id], id ? `${HALLS_URL}/${id}` : null);

  const initialData = useMemo(() => {
    if (!id) return { status: true };
    const item = toItem(hallRes);
    const hall = item?.hall ?? item;
    if (!hall) return undefined;
    return {
      id,
      name: hall.name ?? "",
      nameAr: hall.nameAr ?? "",
      nameFr: hall.nameFr ?? "",
      branch_id: String(getBranchId(hall) ?? ""),
      branchLabel:
        hall.branch?.name ||
        hall.branch?.nameAr ||
        hall.branchName ||
        "",
      lat: hall.lat ?? "",
      lng: hall.lng ?? "",
      status: isOn(hall.status),
    };
  }, [id, hallRes]);

  useEffect(() => {
    const lat = parseFloat(initialData?.lat);
    const lng = parseFloat(initialData?.lng);

    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      setLocation({ lat, lng });
    }
  }, [initialData?.lat, initialData?.lng]);

  const fields = [
    { name: "name", label: tr("Name", "الاسم"), required: true },
    { name: "nameAr", label: tr("Arabic name", "الاسم بالعربية"), required: true },
    { name: "nameFr", label: tr("French name", "الاسم بالفرنسية") },
    {
      name: "branch_id",
      label: tr("Branch", "الفرع"),
      type: "select",
      required: true,
      options: (() => {
        const options = toBranchOptions(branchesRes, isRTL);
        const currentBranchId = initialData?.branch_id;

        if (
          currentBranchId &&
          !options.some((option) => option.value === currentBranchId)
        ) {
          options.push({
            value: currentBranchId,
            label: initialData.branchLabel || currentBranchId,
          });
        }

        return options;
      })(),
    },
    { name: "lat", label: tr("Latitude", "خط العرض") },
    { name: "lng", label: tr("Longitude", "خط الطول") },
    { name: "status", label: tr("Active", "مفعل"), type: "switch" },
  ];

  // Send only the fields the API expects, and skip empty optional ones
  const transformPayload = (form) =>
    Object.fromEntries(
      fields
        .map(({ name }) => [name, typeof form[name] === "string" ? form[name].trim() : form[name]])
        .filter(([, value]) => value !== "" && value != null)
    );

  if (id && isLoading) {
    return (
      <div className="flex justify-center p-12">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6">
      <AddPage
        title={tr("hall", "الصالة")}
        apiUrl={HALLS_URL}
        queryKey="halls"
        method={id ? "PUT" : "POST"}
        fields={fields}
        initialData={initialData}
        transformPayload={transformPayload}
        onSuccessAction={() => navigate("/halls")}
      >
        {(methods) => (
          <div className="space-y-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-semibold">{tr("Hall location", "موقع الصالة")}</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              {tr(
                "Click on the map or drag the marker to set the hall location.",
                "اضغط على الخريطة أو اسحب الدبوس لتحديد موقع الصالة."
              )}
            </p>
            <LocationSync methods={methods} location={location} setLocation={setLocation} />
            <div className="relative rounded-xl border p-1">
              <MapComponent
                form={methods}
                selectedLocation={location}
                setLocationState={setLocation}
                isMapClickEnabled
              />
            </div>
          </div>
        )}
      </AddPage>
    </div>
  );
}