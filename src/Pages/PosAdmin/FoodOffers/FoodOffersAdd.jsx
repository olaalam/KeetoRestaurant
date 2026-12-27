import React from "react";
import { Controller } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarDays, Tag } from "lucide-react";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useGet } from "@/hooks/useGet";
import { DAYS, parseDays } from "./FoodOffers";

const API_URL = "/api/pos/offers";
const ROUTE = "/food-offers";
const QUERY_KEY = "food-offers";

const findArray = (value) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;
  for (const item of Object.values(value)) {
    const result = findArray(item);
    if (result) return result;
  }
  return null;
};

const findOffer = (value) => {
  if (!value || typeof value !== "object") return null;
  if (value.offer_price !== undefined) return value;
  for (const item of Object.values(value)) {
    const result = findOffer(item);
    if (result) return result;
  }
  return null;
};

function DaysPicker({ control }) {
  return (
    <Controller
      name="offer_days"
      control={control}
      defaultValue={[]}
      rules={{ validate: (value) => value?.length > 0 || "Select at least one day" }}
      render={({ field: { value = [], onChange }, fieldState: { error } }) => (
        <div className="space-y-4 rounded-xl border bg-muted/30 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <CalendarDays className="h-5 w-5 text-primary" />
              Offer Days <span className="text-destructive">*</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(value.length === DAYS.length ? [] : DAYS)}
            >
              {value.length === DAYS.length ? "Clear all" : "Select all"}
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
            {DAYS.map((day) => {
              const active = value.includes(day);
              return (
                <Button
                  key={day}
                  type="button"
                  variant={active ? "default" : "outline"}
                  aria-pressed={active}
                  className="capitalize"
                  onClick={() => onChange(active ? value.filter((d) => d !== day) : [...value, day])}
                >
                  {day}
                </Button>
              );
            })}
          </div>
          {error && <p className="text-xs text-destructive">{error.message}</p>}
        </div>
      )}
    />
  );
}

export default function FoodOffersAdd() {
  const { id } = useParams(); // food id
  const navigate = useNavigate();

  const detailQuery = useGet([QUERY_KEY, id], id ? `${API_URL}/${id}` : null);
  // New offers can only use foods that have no offer yet
  const foodsQuery = useGet("offer-available-foods", id ? null : `${API_URL}/available-foods`);

  if (id && detailQuery.isLoading) return <LoadingSpinner />;

  const offer = id ? findOffer(detailQuery.data) : null;
  const foodName = offer?.food?.name ?? offer?.name;

  const initialData = id
    ? offer && {
        id,
        offer_price: offer.offer_price,
        offer_days: parseDays(offer.offer_days),
        offer_start: offer.offer_start?.slice(0, 5),
        offer_end: offer.offer_end?.slice(0, 5),
      }
    : { offer_days: [] };

  const fields = [
    ...(!id
      ? [{
          name: "foodId",
          label: "Food",
          type: "combobox",
          required: true,
          options: (findArray(foodsQuery.data) || []).map((food) => ({ value: food.id, label: food.name })),
        }]
      : []),
    { name: "offer_price", label: "Offer Price", type: "number", required: true },
    { name: "offer_start", label: "Start Time", type: "time", required: true },
    { name: "offer_end", label: "End Time", type: "time", required: true },
  ];

  const transformPayload = ({ foodId, offer_price, offer_days, offer_start, offer_end }) => ({
    ...(!id && { foodId }),
    offer_price,
    offer_days,
    offer_start,
    offer_end,
  });

  return (
    <div className="mx-auto max-w-4xl space-y-4 p-4 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary/10 p-3">
          <Tag className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-bold">{foodName || "Food Offer"}</h1>
          <p className="text-sm text-muted-foreground">Set the offer price, days and hours.</p>
        </div>
      </div>

      <AddPage
        title="Food Offer"
        apiUrl={API_URL}
        queryKey={QUERY_KEY}
        method={id ? "PUT" : "POST"}
        fields={fields}
        initialData={initialData}
        transformPayload={transformPayload}
        onSuccessAction={() => navigate(ROUTE)}
      >
        {({ control }) => <DaysPicker control={control} />}
      </AddPage>
    </div>
  );
}