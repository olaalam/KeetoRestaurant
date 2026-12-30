import React, { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, Loader2, Minus, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useTranslation } from "@/hooks/useTranslation";
import { toast } from "sonner";

const findArray = (value) => {
  if (Array.isArray(value)) return value;
  if (!value || typeof value !== "object") return null;
  for (const item of Object.values(value)) {
    const result = findArray(item);
    if (result) return result;
  }
  return null;
};

const unwrap = (value) => value?.data?.data?.data || value?.data?.data || value?.data || value;
const getItemId = (item) => item?.orderItemId || item?.id;
const getFoodId = (item) => item?.foodId || item?.food?.id;
const getItemName = (item) => item?.foodName || item?.food?.name || item?.name || "";
const getItemNameAr = (item) => item?.foodNameAr || item?.food?.nameAr || item?.nameAr || "";

const getErrorMessage = (error, fallback) => {
  const body = error?.response?.data;
  const reason = body?.error?.details?.reason || body?.details?.reason;
  const items = body?.error?.details?.items || body?.details?.items;

  if (Array.isArray(items) && items.length) {
    return `${reason || "INVALID_ITEMS"}: ${items.map((i) => i.message).filter(Boolean).join("; ")}`;
  }
  return body?.error?.message || body?.message || reason || fallback;
};

const DISCOUNT_OPTIONS = [
  { value: "keep", labelKey: "orderEdit_keepCurrent" },
  { value: "none", labelKey: "orderEdit_removeDiscount" },
  { value: "percentage", labelKey: "orderEdit_percentage" },
  { value: "fixed", labelKey: "orderEdit_fixedAmount" },
];

const FIELD =
  "w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export default function OrderEditDialog({ order, open, onOpenChange, onSaved }) {
  const { t, isRTL } = useTranslation();
  const [draftItems, setDraftItems] = useState([]);
  const [note, setNote] = useState("");
  const [discountMode, setDiscountMode] = useState("keep");
  const [discountValue, setDiscountValue] = useState("");
  const [removeCoupon, setRemoveCoupon] = useState(false);
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState(null);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { data: foodsResponse, isLoading: foodsLoading } = useQuery({
    queryKey: ["order-edit-foods"],
    queryFn: async () => (await api.get("/api/restaurant/food")).data,
    enabled: open,
  });

  const foods = useMemo(() => findArray(foodsResponse) || [], [foodsResponse]);
  const matches = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return [];
    return foods.filter((f) => `${f.name ?? ""} ${f.nameAr ?? ""}`.toLowerCase().includes(term));
  }, [foods, search]);

  useEffect(() => {
    if (!open || !order) return;
    setDraftItems(
      (order.items || []).map((item, index) => ({
        key: `existing-${getItemId(item) || index}`,
        orderItemId: getItemId(item),
        foodId: getFoodId(item),
        name: getItemName(item),
        nameAr: getItemNameAr(item),
        quantity: Number(item.quantity || item.qty || 1),
        removed: false,
      })),
    );
    setNote(order.note || "");
    setDiscountMode("keep");
    setDiscountValue("");
    setRemoveCoupon(false);
    setSearch("");
    setPreview(null);
  }, [open, order]);

  const buildBody = () => {
    const body = {
      items: draftItems
        .filter((item) => !item.removed)
        .map((item) =>
          item.orderItemId
            ? { orderItemId: item.orderItemId, quantity: Number(item.quantity) }
            : { foodId: item.foodId, quantity: Number(item.quantity) },
        ),
      note,
      removeCoupon,
    };
    if (discountMode === "none") {
      body.discount = null;
    } else if (discountMode === "percentage" || discountMode === "fixed") {
      body.discount = {
        type: discountMode === "percentage" ? "percentage" : "fixed_amount",
        value: Number(discountValue),
      };
    }
    return body;
  };

  const previewEdit = async () => {
    setIsPreviewing(true);
    setPreview(null);
    try {
      const response = await api.post(`/api/restaurant/order/${order.id}/edit/preview`, buildBody());
      setPreview(unwrap(response.data));
    } catch (error) {
      toast.error(getErrorMessage(error, t("orderEdit_error")));
    } finally {
      setIsPreviewing(false);
    }
  };

  const saveEdit = async () => {
    if (preview?.after?.totalAmount == null) {
      toast.error(t("orderEdit_previewFirst"));
      return;
    }
    setIsSaving(true);
    try {
      await api.put(`/api/restaurant/order/${order.id}/edit`, {
        ...buildBody(),
        expectedTotal: Number(preview.after.totalAmount),
      });
      toast.success(t("orderEdit_success"));
      onOpenChange(false);
      onSaved?.();
    } catch (error) {
      toast.error(getErrorMessage(error, t("orderEdit_error")));
    } finally {
      setIsSaving(false);
    }
  };

  // Any change makes the current preview out of date
  const change = (setter) => (value) => {
    setter(value);
    setPreview(null);
  };

  const patchItem = (key, patch) =>
    change(setDraftItems)((items) => items.map((i) => (i.key === key ? { ...i, ...patch } : i)));

  const addFood = (food) => {
    change(setDraftItems)((items) => [
      ...items,
      {
        key: `new-${food.id}-${Date.now()}`,
        foodId: food.id,
        name: food.name || "",
        nameAr: food.nameAr || "",
        quantity: 1,
        removed: false,
      },
    ]);
    setSearch("");
  };

  // Show the name in the current language, falling back to the other one
  const displayName = (entry) =>
    (isRTL ? entry.nameAr || entry.name : entry.name || entry.nameAr) || t("orderEdit_item");

  const activeCount = draftItems.filter((i) => !i.removed).length;
  const busy = isPreviewing || isSaving;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir={isRTL ? "rtl" : "ltr"} className="flex max-h-[92vh] w-[95vw] max-w-5xl flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-5xl">
        <DialogHeader className="border-b py-4 pl-6 pr-14 text-start">
          <DialogTitle className="flex items-center gap-3 text-xl font-bold">
            {t("orderEdit_title")}
            <span className="rounded-md bg-primary/15 px-2 py-1 text-sm font-semibold">
              #{order?.orderNumber || order?.id}
            </span>
          </DialogTitle>
          <DialogDescription>{t("orderEdit_description")}</DialogDescription>
        </DialogHeader>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[1fr_360px] lg:overflow-hidden">
          {/* Items */}
          <div className="space-y-4 p-6 lg:overflow-y-auto">
            <div className="relative">
              <Search className="absolute start-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t(foodsLoading ? "orderEdit_loadingFoods" : "orderEdit_searchFood")}
                aria-label={t("orderEdit_searchFood")}
                className={`${FIELD} h-11 ps-9`}
              />
              {search.trim() && (
                <ul className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border bg-white p-1 shadow-lg">
                  {matches.map((food) => (
                    <li key={food.id}>
                      <button
                        type="button"
                        onClick={() => addFood(food)}
                        className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2 text-start text-sm hover:bg-primary/10 focus-visible:bg-primary/10"
                      >
                        <span className="truncate">{displayName(food)}</span>
                        <Plus className="h-4 w-4 shrink-0" />
                      </button>
                    </li>
                  ))}
                  {!matches.length && <li className="px-3 py-2 text-sm text-slate-500">{t("orderEdit_noFood")}</li>}
                </ul>
              )}
            </div>

            <h3 className="text-sm font-semibold text-slate-500">{t("orderEdit_items")} ({activeCount})</h3>

            <ul className="divide-y rounded-xl border">
              {draftItems.map((item) => (
                <li key={item.key} className={`flex items-center gap-3 p-3 ${item.removed ? "bg-red-50" : ""}`}>
                  <div className="min-w-0 flex-1">
                    <p className={`truncate font-medium ${item.removed ? "text-slate-400 line-through" : ""}`}>
                      {displayName(item)}
                    </p>
                    {!item.orderItemId && (
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-700">
                        {t("orderEdit_new")}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center rounded-full border">
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-full"
                      aria-label={t("orderEdit_decrease")}
                      disabled={item.removed || item.quantity <= 1}
                      onClick={() => patchItem(item.key, { quantity: item.quantity - 1 })}>
                      <Minus className="h-4 w-4" />
                    </Button>
                    <input
                      type="number"
                      min="1"
                      aria-label={`${t("orderEdit_quantityOf")} ${displayName(item)}`}
                      value={item.quantity}
                      disabled={item.removed}
                      onChange={(e) => patchItem(item.key, { quantity: Math.max(1, Number(e.target.value) || 1) })}
                      className="w-10 bg-transparent text-center text-sm font-bold outline-none [appearance:textfield]"
                    />
                    <Button type="button" variant="ghost" size="icon" className="h-8 w-8 rounded-full"
                      aria-label={t("orderEdit_increase")}
                      disabled={item.removed}
                      onClick={() => patchItem(item.key, { quantity: item.quantity + 1 })}>
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>

                  <Button type="button" variant="ghost" size="icon"
                    className={item.removed ? "text-slate-700" : "text-red-500 hover:bg-red-50 hover:text-red-600"}
                    aria-label={t(item.removed ? "orderEdit_restoreItem" : "orderEdit_removeItem")}
                    onClick={() => patchItem(item.key, { removed: !item.removed })}>
                    {item.removed ? <RotateCcw className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
                  </Button>
                </li>
              ))}
              {!draftItems.length && <li className="p-6 text-center text-sm text-slate-500">{t("orderEdit_noItems")}</li>}
            </ul>
          </div>

          {/* Adjustments and summary */}
          <aside className="flex min-h-0 flex-col border-t bg-slate-50 lg:border-s lg:border-t-0">
            <div className="space-y-5 p-6 lg:flex-1 lg:overflow-y-auto">
              <div className="space-y-2">
                <p className="text-sm font-semibold">{t("orderEdit_discount")}</p>
                <div className="grid grid-cols-2 gap-2">
                  {DISCOUNT_OPTIONS.map((option) => (
                    <Button key={option.value} type="button" size="sm"
                      variant={discountMode === option.value ? "default" : "outline"}
                      aria-pressed={discountMode === option.value}
                      onClick={() => change(setDiscountMode)(option.value)}>
                      {t(option.labelKey)}
                    </Button>
                  ))}
                </div>
                {(discountMode === "percentage" || discountMode === "fixed") && (
                  <input type="number" min="0" step="0.01" value={discountValue}
                    onChange={(e) => change(setDiscountValue)(e.target.value)}
                    placeholder={t(discountMode === "percentage" ? "orderEdit_percentageHint" : "orderEdit_fixedAmount")}
                    aria-label={t("orderEdit_discountValue")}
                    className={`${FIELD} h-10`} />
                )}
                <label className="flex items-center gap-2 pt-1 text-sm">
                  <input type="checkbox" checked={removeCoupon}
                    onChange={(e) => change(setRemoveCoupon)(e.target.checked)}
                    className="h-4 w-4 accent-primary" />
                  {t("orderEdit_removeCoupon")}
                </label>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-semibold">{t("orderEdit_note")}</span>
                <textarea value={note} onChange={(e) => change(setNote)(e.target.value)}
                  placeholder={t("orderEdit_notePlaceholder")}
                  className={`${FIELD} min-h-20 py-2`} />
              </label>
            </div>

            <div className="space-y-3 border-t bg-white p-6" aria-live="polite">
              {preview ? (
                <dl className="space-y-2 text-sm">
                  <div className="flex justify-between text-slate-500">
                    <dt>{t("orderEdit_currentTotal")}</dt>
                    <dd>{preview.before?.totalAmount ?? "-"}</dd>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <dt className="font-semibold">{t("orderEdit_newTotal")}</dt>
                    <dd className="text-2xl font-bold">{preview.after?.totalAmount ?? "-"}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800">
                    <dt className="flex items-center gap-1.5 capitalize">
                      <CheckCircle2 className="h-4 w-4" />
                      {isRTL
                        ? t("orderEdit_paymentDifference")
                        : preview.payment?.action?.replace(/_/g, " ").toLowerCase() || t("orderEdit_payment")}
                    </dt>
                    <dd className="font-semibold">{preview.payment?.difference ?? 0}</dd>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-slate-500">{t("orderEdit_previewHint")}</p>
              )}

              <div className="grid grid-cols-2 gap-2">
                <Button type="button" variant="outline" onClick={previewEdit} disabled={busy}>
                  {isPreviewing && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                  {t("orderEdit_preview")}
                </Button>
                <Button type="button" onClick={saveEdit} disabled={!preview || busy}>
                  {isSaving && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
                  {t("orderEdit_save")}
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}