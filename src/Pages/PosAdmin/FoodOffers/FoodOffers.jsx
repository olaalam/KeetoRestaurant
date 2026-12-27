import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, Check, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import GenericDataTable from "@/components/GenericDataTable";
import { useGet } from "@/hooks/useGet";

const API_URL = "/api/pos/offers";
const ROUTE = "/food-offers";
const QUERY_KEY = "food-offers";
const TITLE = "Food Offers";
const COLUMNS = [
  { name: "name", label: "Food" },
  { name: "offer_price", label: "Offer Price" },
  { name: "offer_days", label: "Offer Days" },
  { name: "offer_start", label: "Start" },
  { name: "offer_end", label: "End" },
];

export const DAYS = ["saturday", "sunday", "monday", "tuesday", "wednesday", "thursday", "friday"];

// The API may return the days as an array or as a JSON string
export const parseDays = (value) => {
  if (Array.isArray(value)) return value.map((day) => String(day).toLowerCase());
  try {
    return parseDays(JSON.parse(value || "[]"));
  } catch {
    return [];
  }
};

const findArray = (value) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;
  for (const item of Object.values(value)) {
    const result = findArray(item);
    if (result) return result;
  }
  return null;
};

const flattenRecord = (record) => {
  if (!record || typeof record !== "object") return record;
  const flattened = { ...record };
  Object.values(record).forEach((value) => {
    if (value && typeof value === "object" && !Array.isArray(value) && value.id != null) {
      Object.assign(flattened, value);
    }
  });
  return flattened;
};

export default function FoodOffers() {
  const navigate = useNavigate();
  const { data, isLoading } = useGet(QUERY_KEY, API_URL);
  const [viewOffer, setViewOffer] = useState(null);
  // Offers are read, updated and deleted by food id
  const rows = (findArray(data) || []).map((record) => {
    const row = flattenRecord(record);
    return { ...row, id: record.foodId ?? record.food?.id ?? row.id };
  });
  const selectedDays = parseDays(viewOffer?.offer_days);
  const columns = COLUMNS.map(({ name, label }) => ({
    accessorKey: name,
    header: label,
    ...(name === "offer_days" && {
      cell: ({ row }) => (
        <Button size="sm" variant="outline" onClick={() => setViewOffer(row.original)}>
          <Eye className="me-2 h-4 w-4" />
          View ({parseDays(row.original.offer_days).length})
        </Button>
      ),
    }),
  }));

  return (
    <div className="container mx-auto py-2">
      <GenericDataTable
        title={TITLE}
        columns={columns}
        data={rows}
        isLoading={isLoading}
        queryKey={QUERY_KEY}
        editApiUrl={API_URL}
        deleteApiUrl={API_URL}
        onAdd={() => navigate(`${ROUTE}/add`)}
        onEdit={(row) => navigate(`${ROUTE}/edit/${row.id}`)}
      />

      <Dialog open={!!viewOffer} onOpenChange={(open) => !open && setViewOffer(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" />
              Offer Days
            </DialogTitle>
            <DialogDescription>
              {viewOffer?.name} · {viewOffer?.offer_start} - {viewOffer?.offer_end}
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-2">
            {DAYS.map((day) => {
              const active = selectedDays.includes(day);
              return (
                <li
                  key={day}
                  className={`flex items-center justify-between rounded-lg border px-4 py-2 capitalize ${
                    active ? "border-primary bg-primary/10 font-medium" : "text-muted-foreground"
                  }`}
                >
                  {day}
                  {active ? <Check className="h-4 w-4 text-primary" /> : <span className="text-xs">No offer</span>}
                </li>
              );
            })}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}