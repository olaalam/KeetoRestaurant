import React, { useState, useEffect } from "react";
import AddPage from "@/components/AddPage";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Controller, useFieldArray, useWatch } from "react-hook-form";
import { SearchableSelect } from "@/components/SearchableSelect";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import api from "@/api/axios";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useTranslation } from "@/hooks/useTranslation";

const toBase64 = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });

const serializeAllergens = (arr) => arr.join(" | ");

const cleanVariationsPayload = (variations = [], isWeightBased = false) => {
  return variations.map((variation) => {
    const { isWeightGroup, is_weight_group, options = [], ...restVariation } = variation;
    const activeWeightGroup = isWeightBased && Boolean(isWeightGroup);

    const cleanedOptions = options.map((opt) => {
      const { weightValue, weight_value, priceMode, price_mode, ...restOption } = opt;
      if (restOption.addons) {
        restOption.addons = restOption.addons.map((addon) => ({
          id: addon.addonId,
          name: addon.name,
          nameAr: addon.nameAr,
          price: Number(addon.price) || 0,
          isRequired: Boolean(addon.isRequired),
        }));
      }
      if (!activeWeightGroup) {
        return restOption;
      }
      return {
        ...restOption,
        weightValue,
        priceMode: priceMode || "fixed",
      };
    });

    return {
      ...restVariation,
      ...(isWeightBased ? { isWeightGroup: Boolean(isWeightGroup) } : {}),
      options: cleanedOptions,
    };
  });
};

const FoodAdd = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { t, language } = useTranslation();

  const { data: selectOptions, isLoading: isSelectLoading } = useQuery({
    queryKey: ["food-select-options", language],
    // Keep the old options on screen while the other language loads
    placeholderData: (previous) => previous,
    queryFn: async () => {
      const response = await api.get("/api/restaurant/food/select", { params: { lang: language } });
      return response.data?.data?.data || {};
    },
  });

  const { data: foodData, isLoading: isFetching } = useQuery({
    queryKey: ["food", id],
    queryFn: async () => {
      const { data } = await api.get(`/api/restaurant/food/${id}`);
      const raw = data.data.data;
      return {
        id: raw.id,
        name: raw.name || "",
        nameAr: raw.nameAr || raw.name_ar || "",
        nameFr: raw.nameFr || raw.name_fr || "",
        description: raw.description || "",
        descriptionAr: raw.descriptionAr || raw.description_ar || "",
        descriptionFr: raw.descriptionFr || raw.description_fr || "",
        image: raw.image || "",
        categoryid: String(raw.categoryid || raw.categories?.id || raw.category?.id || ""),
        subcategoryid: String(raw.subcategoryid || raw.subcategories?.id || raw.subcategory?.id || ""),
        foodtype: raw.foodtype || "",
        Nutrition: raw.Nutrition || raw.nutrition || "",
        is_Halal: Boolean(raw.is_Halal),
        startTime: raw.startTime || raw.start_time || "",
        endTime: raw.endTime || raw.end_time || "",
        search_tags: raw.search_tags || "",
        price: raw.price ? Number(raw.price) : "",
        hiddenprice: raw.hiddenprice === undefined ? true : Boolean(raw.hiddenprice),
        sold_by: raw.sold_by || "unit",
        weight_unit: raw.weight_unit || "kg",
        allow_custom_weight: Boolean(raw.allow_custom_weight),
        points: raw.points != null ? Number(raw.points) : "",
        order_level: raw.order_level != null ? Number(raw.order_level) : "",
        discount_type: raw.discount_type || "none",
        discount_value: raw.discount_value ? Number(raw.discount_value) : "",
        Maximum_Purchase: raw.Maximum_Purchase ? Number(raw.Maximum_Purchase) : 5,
        stock_type: raw.stock_type || "unlimited",
        status: raw.status || "active",

        branches: "all",

        variations:
          raw.variations?.map((v) => ({
            id: v.id,
            name: v.name || "",
            nameAr: v.nameAr || "",
            nameFr: v.nameFr || "",
            isRequired: Boolean(v.isRequired),
            selectionType: v.selectionType || "single",
            min: v.min ? Number(v.min) : 1,
            max: v.max ? Number(v.max) : 1,
            isWeightGroup: Boolean(v.isWeightGroup),
            options:
              v.options?.map((o) => ({
                id: o.id,
                optionName: o.optionName || "",
                optionNameAr: o.optionNameAr || "",
                optionNameFr: o.optionNameFr || "",
                additionalPrice: o.additionalPrice ? Number(o.additionalPrice) : 0,
                priceMode: o.priceMode || "fixed",
                weightValue: o.weightValue || "",
                status: o.status !== undefined ? Boolean(o.status) : true,
                addons:
                  o.addons?.map((a) => ({
                    addonId: String(a.id || a.addonId || a.addonsId || ""),
                    name: a.name || "",
                    nameAr: a.nameAr || a.name_ar || "",
                    price: Number(a.price) || 0,
                    isRequired: Boolean(a.isRequired),
                  })) || [],
              })) || [],
          })) || [],

        addonsId:
          (raw.addonsId || raw.addonsDetails || raw.addon)?.map((addon) => ({
            addonsId: typeof addon === "string" ? String(addon) : String(addon.id || addon.addonsId || ""),
            status: addon.status || "active",
          })) || [],
      };
    },
    enabled: !!id && !state?.foodData,
  });

  const initialData = foodData;

  if (isSelectLoading || (id && (isFetching || !foodData))) {
    return <LoadingSpinner />;
  }

  const transformBeforeSubmit = (formData) => {
    const {
      addonsId: addonsArr,
      branches,
      price,
      discount_type,
      discount_value,
      sold_by,
      weight_unit,
      allow_custom_weight,
      ...rest
    } = formData;

    const hasDiscount = discount_type && discount_type !== "none" && Number(discount_value) > 0;
    const isWeightBased = sold_by === "weight";

    let formattedBranches = undefined;

    if (branches && branches !== "all") {
      let selectedIds = [];
      if (Array.isArray(branches)) {
        selectedIds = branches
          .map((b) => (typeof b === "object" ? b.value || b.id || b.branchId : b))
          .filter((v) => v && v !== "all");
      } else if (typeof branches === "string") {
        selectedIds = [branches].filter((v) => v && v !== "all");
      }

      const allAvailableBranches = selectOptions?.branches || [];

      const unselectedBranches = allAvailableBranches.filter((b) => {
        const bId = String(b.id || b.branchId);
        return !selectedIds.includes(bId);
      });

      if (unselectedBranches.length > 0) {
        formattedBranches = unselectedBranches.map((b) => ({
          branchId: String(b.id || b.branchId),
          price: Number(price) || 0,
          status: "inactive",
        }));
      }
    }

    return {
      ...rest,
      hiddenprice: Boolean(formData.hiddenprice),
      price,
      sold_by: sold_by || "unit",
      ...(isWeightBased
        ? {
            weight_unit: weight_unit || "kg",
            allow_custom_weight: Boolean(allow_custom_weight),
          }
        : {}),
      ...(rest.variations != null
        ? { variations: cleanVariationsPayload(rest.variations, isWeightBased) }
        : {}),
      discount_type: hasDiscount ? discount_type : "none",
      discount_value: hasDiscount ? Number(discount_value) : null,
      ...(formattedBranches ? { branches: formattedBranches } : {}),
      allergen_ingredients: Array.isArray(formData.allergen_ingredients)
        ? serializeAllergens(formData.allergen_ingredients)
        : formData.allergen_ingredients,
      addonsId: addonsArr?.map((a) => String(a.addonsId || "")).filter(Boolean) || [],
    };
  };

  return (
    <AddPage
      title={t("foodItem")}
      apiUrl="/api/restaurant/food"
      queryKey={["foods"]}
      fields={[]}
      initialData={initialData}
      transformPayload={transformBeforeSubmit}
      onSuccessAction={(res) => {
        const targetId = String(res?.data?.data?.id || res?.data?.id || res?.id || id);
        navigate("/foods", {
          state: {
            highlightedId: targetId,
            category: state?.category,
            subCategory: state?.subCategory,
            pageIndex: state?.fromPage,
          },
        });
      }}
    >
      {({ register, control, formState: { errors, submitCount }, setValue, watch }) => {
        const imagePreview = watch("image");
        const selectedCategoryId = watch("categoryid");
        const soldByValue = watch("sold_by") || "unit";

        const [activeTab, setActiveTab] = useState("basic");

        const fieldsByTab = {
          basic: ["name", "description", "categoryid"],
          details: ["startTime", "endTime"],
          pricing: ["price", "sold_by"],
          variations: ["variations"],
          addon: ["addonsId"],
        };

        const tabHasError = (tabKey) =>
          fieldsByTab[tabKey]?.some((fieldName) => errors[fieldName]);

        useEffect(() => {
          if (submitCount > 0) {
            const erroredTab = Object.keys(fieldsByTab).find((key) =>
              tabHasError(key),
            );
            if (erroredTab) setActiveTab(erroredTab);
          }
        }, [submitCount, errors]);

        return (
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full mt-4">
            <TabsList className="grid w-full grid-cols-5 mb-6">
              <TabsTrigger value="basic" className="relative">
                {t("basicInfo_tab")}
                {tabHasError("basic") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
              <TabsTrigger value="details" className="relative">
                {t("details_tab")}
                {tabHasError("details") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
              <TabsTrigger value="pricing" className="relative">
                {t("pricingStock_tab")}
                {tabHasError("pricing") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
              <TabsTrigger value="variations" className="relative">
                {t("variations_tab")}
                {tabHasError("variations") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
              <TabsTrigger value="addon" className="relative">
                {t("addons_tab2")}
                {tabHasError("addon") && (
                  <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500" />
                )}
              </TabsTrigger>
            </TabsList>

            {/* Tab 1: Basic Info */}
            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{t("foodNameLabel")} *</Label>
                  <Input
                    {...register("name", { required: t("nameRequired") })}
                    placeholder="e.g. Cheese Burger"
                    className={errors.name ? "border-destructive" : ""}
                  />
                  {errors.name && (
                    <span className="text-destructive text-xs">{errors.name.message}</span>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>{t("foodNameAr")}</Label>
                  <Input {...register("nameAr", { required: false })} placeholder="مثال: برجر بالجبنة" />
                </div>

                <div className="space-y-2">
                  <Label>{t("foodNameFr")}</Label>
                  <Input {...register("nameFr", { required: false })} placeholder="e.g. Burger au fromage" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>{t("descriptionLabel")} *</Label>
                  <Input
                    {...register("description", { required: t("descriptionRequired") })}
                    placeholder="Brief description..."
                    className={errors.description ? "border-destructive" : ""}
                  />
                  {errors.description && (
                    <span className="text-destructive text-xs">{errors.description.message}</span>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>{t("descriptionAr")}</Label>
                  <Input {...register("descriptionAr", { required: false })} placeholder="وصف قصير..." />
                </div>

                <div className="space-y-2">
                  <Label>{t("descriptionFr")}</Label>
                  <Input {...register("descriptionFr", { required: false })} placeholder="Description brève..." />
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t("foodImageLabel")}</Label>
                <div className="flex items-center gap-4">
                  <Input
                    type="file"
                    accept="image/*"
                    onChange={async (e) => {
                      const file = e.target.files[0];
                      if (file) {
                        const base = await toBase64(file);
                        setValue("image", base);
                      }
                    }}
                  />
                  {imagePreview && (
                    <div className="w-16 h-16 border rounded overflow-hidden shrink-0">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("categoryLabel")} *</Label>
                  <Controller
                    name="categoryid"
                    control={control}
                    rules={{ required: t("categoryRequired") }}
                    render={({ field }) => (
                      <SearchableSelect
                        options={selectOptions?.categories?.map((cat) => ({ value: String(cat.id), label: cat.name })) || []}
                        value={field.value}
                        onChange={(val) => {
                          field.onChange(val);
                          setValue("subcategoryid", "");
                        }}
                        placeholder={t("selectCategory")}
                      />
                    )}
                  />
                  {errors.categoryid && (
                    <span className="text-destructive text-xs">{errors.categoryid.message}</span>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>{t("subCategoryLabel")}</Label>
                  <Controller
                    name="subcategoryid"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={
                          selectOptions?.subcategories
                            ?.filter((sub) => {
                              const subCatId = sub.categoryId ?? sub.category_id ?? sub.category?.id;
                              return String(subCatId) === String(selectedCategoryId);
                            })
                            ?.map((sub) => ({ value: String(sub.id), label: sub.name })) || []
                        }
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("selectSubCategory")}
                      />
                    )}
                  />
                </div>
              </div>
            </TabsContent>

            {/* Tab 2: Details */}
            <TabsContent value="details" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("foodTypeLabel")}</Label>
                  <Controller
                    name="foodtype"
                    control={control}
                    defaultValue="none"
                    render={({ field }) => (
                      <SearchableSelect
                        options={[
                          { value: "none", label: t("none_foodtype") },
                          { value: "veg", label: t("veg") },
                          { value: "non-veg", label: t("nonVeg") },
                        ]}
                        value={field.value || "none"}
                        onChange={field.onChange}
                        placeholder={t("selectFoodType")}
                      />
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t("nutritionLabel")}</Label>
                  <Input {...register("Nutrition")} placeholder="e.g. 500 kcal - 20g Protein" />
                </div>

                <div className="space-y-2">
                  <Label>{t("searchTagsLabel")}</Label>
                  <Input {...register("search_tags")} placeholder="burger beef fastfood" />
                </div>

                <div className="space-y-2">
                  <Label>{t("startTimeLabel")} *</Label>
                  <Input
                    type="time"
                    {...register("startTime", { required: false })}
                    className={errors.startTime ? "border-destructive" : ""}
                  />
                  {errors.startTime && (
                    <span className="text-destructive text-xs">{errors.startTime.message}</span>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>{t("endTimeLabel")} *</Label>
                  <Input
                    type="time"
                    {...register("endTime", { required: false })}
                    className={errors.endTime ? "border-destructive" : ""}
                  />
                  {errors.endTime && (
                    <span className="text-destructive text-xs">{errors.endTime.message}</span>
                  )}
                </div>

                <div className="space-y-2 flex items-center pt-8 gap-3">
                  <Controller
                    name="is_Halal"
                    control={control}
                    render={({ field }) => (
                      <Switch checked={!!field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                  <Label>{t("isHalalLabel")}</Label>
                </div>
              </div>

              <div className="space-y-2">
                <Label>{t("allergenLabel")}</Label>
                <Input {...register("allergen_ingredients")} placeholder="Dairy | Gluten" />
              </div>
            </TabsContent>

            {/* Tab 3: Pricing & Stock */}
            <TabsContent value="pricing" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>{t("basePriceLabel")} *</Label>
                  <Input
                    type="number"
                    step="any"
                    {...register("price", { required: t("priceRequired"), valueAsNumber: true })}
                    className={errors.price ? "border-destructive" : ""}
                  />
                  {errors.price && (
                    <span className="text-destructive text-xs">{errors.price.message}</span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <Controller
                    name="hiddenprice"
                    control={control}
                    defaultValue={true}
                    render={({ field }) => (
                      <Switch checked={!!field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                  <Label>{t("hiddenPrice")}</Label>
                </div>

                {/* Sold By */}
                <div className="space-y-2">
                  <Label>{t("soldBy") || "Sold By"} *</Label>
                  <Controller
                    name="sold_by"
                    control={control}
                    defaultValue="unit"
                    render={({ field }) => (
                      <SearchableSelect
                        options={[
                          { value: "unit", label: t("unit") || "By Unit (قطعة)" },
                          { value: "weight", label: t("weight") || "By Weight (بالوزن)" },
                        ]}
                        value={field.value || "unit"}
                        onChange={field.onChange}
                        placeholder={t("selectSoldBy") || "Select Sold By"}
                      />
                    )}
                  />
                </div>

                {/* Weight Unit & Allow Custom Weight (Conditional if sold_by === weight) */}
                {soldByValue === "weight" && (
                  <>
                    <div className="space-y-2">
                      <Label>{t("weightUnit") || "Weight Unit"} *</Label>
                      <Controller
                        name="weight_unit"
                        control={control}
                        defaultValue="kg"
                        render={({ field }) => (
                          <SearchableSelect
                            options={[
                              { value: "kg", label: "Kilogram (kg)" },
                              { value: "gm", label: "Gram (gm)" },
                            ]}
                            value={field.value || "kg"}
                            onChange={field.onChange}
                            placeholder={t("selectWeightUnit") || "Select Weight Unit"}
                          />
                        )}
                      />
                    </div>

                    <div className="space-y-2 flex items-center pt-8 gap-3 col-span-2 bg-slate-50 p-3 rounded-lg border">
                      <Controller
                        name="allow_custom_weight"
                        control={control}
                        defaultValue={false}
                        render={({ field }) => (
                          <Switch checked={!!field.value} onCheckedChange={field.onChange} />
                        )}
                      />
                      <div>
                        <Label className="font-semibold">{t("allowCustomWeight") || "السماح بوزن مخصص (Allow Custom Weight)"}</Label>
                        <p className="text-xs text-muted-foreground">السماح للعميل بإدخال وزن مخصص أثناء الطلب</p>
                      </div>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label>{t("branchesLabel") || "Branches"}</Label>
                  <Controller
                    name="branches"
                    control={control}
                    defaultValue="all"
                    render={({ field }) => (
                      <SearchableSelect
                        isMulti
                        options={[
                          { value: "all", label: t("allBranches") || "All Branches" },
                          ...(selectOptions?.branches?.map((b) => ({
                            value: String(b.id || b.branchId),
                            label: b.name,
                          })) || []),
                        ]}
                        value={field.value}
                        onChange={(val) => {
                          if (!val || (Array.isArray(val) && val.length === 0)) {
                            field.onChange("all");
                            return;
                          }
                          const hasAll = Array.isArray(val)
                            ? val.some((v) => (typeof v === "object" ? v.value === "all" : v === "all"))
                            : val === "all";

                          if (hasAll) {
                            field.onChange("all");
                          } else {
                            field.onChange(val);
                          }
                        }}
                        placeholder={t("selectBranches") || "Select Branches"}
                      />
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t("discountTypeLabel")}</Label>
                  <Controller
                    name="discount_type"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={[
                          { value: "none", label: t("none") },
                          { value: "percentage", label: t("percentage") },
                          { value: "amount", label: t("fixedAmount") },
                        ]}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("noDiscount")}
                      />
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t("discountValueLabel")}</Label>
                  <Input type="number" step="any" {...register("discount_value", { valueAsNumber: true })} />
                </div>

                <div className="space-y-2">
                  <Label>{t("points")}</Label>
                  <Input type="number" {...register("points", { valueAsNumber: true })} />
                </div>

                <div className="space-y-2">
                  <Label>{t("orderLevel") || "Order Level (ترتيب العرض)"}</Label>
                  <Input type="number" {...register("order_level", { valueAsNumber: true })} placeholder="0" />
                </div>

                <div className="space-y-2">
                  <Label>{t("maxPurchaseLabel")}</Label>
                  <Input type="number" {...register("Maximum_Purchase", { valueAsNumber: true })} />
                </div>

                <div className="space-y-2">
                  <Label>{t("stockTypeLabel")}</Label>
                  <Controller
                    name="stock_type"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={[
                          { value: "unlimited", label: t("unlimited") },
                          { value: "limited", label: t("limited") },
                        ]}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("selectStockType")}
                      />
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label>{t("statusLabel")}</Label>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <SearchableSelect
                        options={[
                          { value: "active", label: t("active") },
                          { value: "inactive", label: t("inactive") },
                        ]}
                        value={field.value}
                        onChange={field.onChange}
                        placeholder={t("selectStatusPlaceholder")}
                      />
                    )}
                  />
                </div>
              </div>
            </TabsContent>

            {/* Tab 4: Variations */}
            <TabsContent value="variations">
              <VariationsSection
                control={control}
                register={register}
                setValue={setValue}
                watch={watch}
                isWeightBased={soldByValue === "weight"}
                addonsList={selectOptions?.addons || []}
              />
            </TabsContent>

            {/* Tab 5: Addons */}
            <TabsContent value="addon">
              <AddonsSection control={control} register={register} selectOptions={selectOptions} />
            </TabsContent>
          </Tabs>
        );
      }}
    </AddPage>
  );
};

const VariationsSection = ({ control, register, setValue, watch, isWeightBased, addonsList }) => {
  const { fields, append, remove } = useFieldArray({ control, name: "variations" });
  const { t } = useTranslation();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b pb-4">
        <h3 className="text-lg font-semibold">{t("productVariationsTitle2")}</h3>
        <Button
          type="button"
          onClick={() =>
            append({
              name: "",
              nameAr: "",
              nameFr: "",
              isRequired: false,
              selectionType: "single",
              min: 1,
              max: 1,
              isWeightGroup: false,
              options: [
                {
                  optionName: "",
                  optionNameAr: "",
                  optionNameFr: "",
                  weightValue: "",
                  additionalPrice: 0,
                  priceMode: "fixed",
                  status: true,
                },
              ],
            })
          }
          className="bg-orange-500 hover:bg-orange-600"
        >
          {t("addVariationBtn")}
        </Button>
      </div>

      {fields.map((item, index) => {
        const selectionType = watch(`variations.${index}.selectionType`);
        const isWeightGroup = Boolean(watch(`variations.${index}.isWeightGroup`));
        const showWeightOptionFields = isWeightBased && isWeightGroup;

        return (
          <div key={item.id} className="p-6 border-2 rounded-xl bg-white relative space-y-4 shadow-sm">
            <input type="hidden" {...register(`variations.${index}.id`)} />

            <Button
              type="button"
              variant="ghost"
              onClick={() => remove(index)}
              className="absolute top-2 right-2 text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </Button>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>{t("variationNameEn2")}</Label>
                <Input {...register(`variations.${index}.name`)} placeholder="e.g. Size" />
              </div>
              <div className="space-y-2">
                <Label>{t("variationNameAr2")}</Label>
                <Input {...register(`variations.${index}.nameAr`)} placeholder="مثال: الحجم" />
              </div>
              <div className="space-y-2">
                <Label>{t("variationNameFr2")}</Label>
                <Input {...register(`variations.${index}.nameFr`)} placeholder="e.g. Taille" />
              </div>

              <div className="space-y-2">
                <Label>{t("selectionTypeLabel")}</Label>
                <Controller
                  name={`variations.${index}.selectionType`}
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      options={[
                        { value: "single", label: t("single") },
                        { value: "multiple", label: t("multiple") },
                      ]}
                      value={field.value}
                      onChange={(val) => {
                        field.onChange(val);
                        if (val === "single") {
                          setValue(`variations.${index}.min`, 1);
                          setValue(`variations.${index}.max`, 1);
                        }
                      }}
                      placeholder={t("selectType")}
                    />
                  )}
                />
              </div>

              <div className="flex items-center space-x-2 pt-8">
                <Controller
                  name={`variations.${index}.isRequired`}
                  control={control}
                  render={({ field }) => (
                    <Switch checked={!!field.value} onCheckedChange={field.onChange} />
                  )}
                />
                <Label>{t("requiredLabel")}</Label>
              </div>

              {/* Is Weight Group Switch */}
              {isWeightBased && (
                <div className="flex items-center space-x-2 pt-8">
                  <Controller
                    name={`variations.${index}.isWeightGroup`}
                    control={control}
                    render={({ field }) => (
                      <Switch checked={!!field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                  <Label>{t("isWeightGroup") || "مجموعة أوزان (Is Weight Group)"}</Label>
                </div>
              )}
            </div>

            {selectionType === "multiple" && (
              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                <div className="space-y-2">
                  <Label>{t("minSelectionLabel")}</Label>
                  <Input type="number" {...register(`variations.${index}.min`, { valueAsNumber: true })} />
                </div>
                <div className="space-y-2">
                  <Label>{t("maxSelectionLabel")}</Label>
                  <Input type="number" {...register(`variations.${index}.max`, { valueAsNumber: true })} />
                </div>
              </div>
            )}

            <div className="mt-4 pt-4 border-t">
              <OptionsSection
                nestIndex={index}
                control={control}
                register={register}
                showWeightOptionFields={showWeightOptionFields}
                addonsList={addonsList}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

const OptionsSection = ({ nestIndex, control, register, showWeightOptionFields, addonsList }) => {
  const { fields, append, remove } = useFieldArray({ control, name: `variations.${nestIndex}.options` });
  const { t } = useTranslation();

  return (
    <div className="space-y-3">
      <Label className="text-primary font-bold">{t("optionsPricingLabel")}</Label>

      {fields.map((item, k) => (
        <div key={item.id} className="flex flex-wrap items-end gap-3 bg-slate-50 p-3 rounded-lg">
          <input type="hidden" {...register(`variations.${nestIndex}.options.${k}.id`)} />

          <div className="flex-1 min-w-[140px] space-y-1">
            <Label className="text-xs">{t("optionNameLabel")}</Label>
            <Input {...register(`variations.${nestIndex}.options.${k}.optionName`)} className="bg-white" />
          </div>
          <div className="flex-1 min-w-[140px] space-y-1">
            <Label className="text-xs">{t("optionNameAr")}</Label>
            <Input {...register(`variations.${nestIndex}.options.${k}.optionNameAr`)} className="bg-white" />
          </div>
          <div className="flex-1 min-w-[140px] space-y-1">
            <Label className="text-xs">{t("optionNameFr")}</Label>
            <Input {...register(`variations.${nestIndex}.options.${k}.optionNameFr`)} className="bg-white" />
          </div>

          {showWeightOptionFields && (
            <div className="w-28 space-y-1">
              <Label className="text-xs">{t("weightValue") || "الوزن (كجم)"}</Label>
              <Input
                type="text"
                {...register(`variations.${nestIndex}.options.${k}.weightValue`)}
                placeholder="0.250"
                className="bg-white"
              />
            </div>
          )}

          <div className="w-28 space-y-1">
            <Label className="text-xs">{t("extraPriceLabel")}</Label>
            <Input
              type="number"
              {...register(`variations.${nestIndex}.options.${k}.additionalPrice`, { valueAsNumber: true })}
              className="bg-white"
            />
          </div>

          {showWeightOptionFields && (
            <div className="w-36 space-y-1">
              <Label className="text-xs">{t("priceMode") || "Price Mode"}</Label>
              <Controller
                name={`variations.${nestIndex}.options.${k}.priceMode`}
                control={control}
                defaultValue="fixed"
                render={({ field }) => (
                  <SearchableSelect
                    options={[
                      { value: "fixed", label: t("fixed") || "Fixed (ثابت)" },
                      { value: "per_weight", label: t("perWeight") || "Per Weight (حسب الوزن)" },
                    ]}
                    value={field.value || "fixed"}
                    onChange={field.onChange}
                    placeholder={t("selectPriceMode") || "Select Mode"}
                  />
                )}
              />
            </div>
          )}

          <div className="flex flex-col items-center justify-center space-y-1 pb-1">
            <Label className="text-xs">{t("statusLabel") || "Status"}</Label>
            <Controller
              name={`variations.${nestIndex}.options.${k}.status`}
              control={control}
              defaultValue={true}
              render={({ field }) => (
                <Switch checked={!!field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

        <Button
          type="button"
          variant="destructive"
          size="icon"
          onClick={() => remove(k)}
          disabled={fields.length === 1}
        >
          <Trash2 className="h-4 w-4" />
        </Button>

        <OptionAddons
          name={`variations.${nestIndex}.options.${k}.addons`}
          control={control}
          register={register}
          addonsList={addonsList}
        />
      </div>
    ))}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() =>
          append({
            optionName: "",
            optionNameAr: "",
            optionNameFr: "",
            weightValue: "",
            additionalPrice: 0,
            priceMode: "fixed",
            status: true,
          })
        }
        className="mt-2 text-primary border-primary"
      >
        {t("addOptionBtn")}
      </Button>
    </div>
  );
};

// Addons that belong to one option
const OptionAddons = ({ name, control, register, addonsList }) => {
  const { fields, append, remove } = useFieldArray({ control, name });
  const { t } = useTranslation();

  const available = addonsList.filter(
    (a) => !fields.some((f) => String(f.addonId) === String(a.id)),
  );

  const handleSelect = (value) => {
    const addon = available.find((a) => String(a.id) === String(value));
    if (!addon) return;
    append({
      addonId: String(addon.id),
      name: addon.name || "",
      nameAr: addon.nameAr || addon.name_ar || "",
      price: Number(addon.price) || 0,
      isRequired: false,
    });
  };

  return (
    <div className="w-full border-t pt-3 space-y-2">
      <Label className="text-xs font-semibold">{t("productAddonsTitle")}</Label>

      <div className="md:w-1/2">
        <SearchableSelect
          options={available.map((a) => ({ value: String(a.id), label: a.name }))}
          value=""
          onChange={handleSelect}
          placeholder={t("selectAddon")}
        />
      </div>

      {fields.map((item, k) => (
        <div key={item.id} className="flex flex-wrap items-center gap-4 bg-white border p-3 rounded-lg">
          <span className="flex-1 min-w-[140px] font-medium">{item.name}</span>

          <div className="w-32 space-y-1">
            <Label className="text-xs">{t("price") || "Price"}</Label>
            <Input
              type="number"
              step="any"
              min="0"
              {...register(`${name}.${k}.price`, { valueAsNumber: true })}
              className="bg-white"
            />
          </div>

          <div className="flex items-center gap-2">
            <Controller
              name={`${name}.${k}.isRequired`}
              control={control}
              render={({ field }) => (
                <Switch checked={!!field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label className="text-xs">{t("requiredLabel")}</Label>
          </div>

          <Button type="button" variant="destructive" size="icon" onClick={() => remove(k)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
    </div>
  );
};

const AddonsSection = ({ control, selectOptions }) => {
  const { fields, append, remove } = useFieldArray({ control, name: "addonsId" });
  const { t } = useTranslation();

  const watchedAddons = useWatch({
    control,
    name: "addonsId",
  });

  const selectedIds = watchedAddons?.map((item) => String(item?.addonsId)).filter(Boolean) || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center border-b pb-4">
        <h3 className="text-lg font-semibold">{t("productAddonsTitle")}</h3>
        <Button
          type="button"
          onClick={() => append({ addonsId: "", status: "active" })}
          className="bg-primary hover:bg-primary/90 text-white"
        >
          {t("addAddonBtn")}
        </Button>
      </div>

      {fields.length === 0 && (
        <p className="text-sm text-muted-foreground text-center py-4">{t("noAddonsYet")}</p>
      )}

      <div className="space-y-3">
        {fields.map((item, index) => (
          <div
            key={item.id}
            className="flex flex-col md:flex-row items-end gap-4 bg-slate-50 p-4 border rounded-xl relative shadow-sm"
          >
            <div className="flex-1 space-y-1">
              <Label className="text-xs font-semibold">{t("addonLabel")}</Label>
              <Controller
                name={`addonsId.${index}.addonsId`}
                control={control}
                rules={{ required: t("pleaseSelectAddon") }}
                render={({ field, fieldState }) => {
                  const filteredOptions =
                    selectOptions?.addons
                      ?.filter((a) => {
                        const addonIdStr = String(a.id);
                        const isSelectedElsewhere =
                          selectedIds.includes(addonIdStr) && addonIdStr !== String(field.value);
                        return !isSelectedElsewhere;
                      })
                      .map((a) => ({ value: String(a.id), label: a.name })) || [];

                  return (
                    <>
                      <SearchableSelect
                        options={filteredOptions}
                        value={field.value ? String(field.value) : ""}
                        onChange={field.onChange}
                        placeholder={t("selectAddon")}
                      />
                      {fieldState.error && (
                        <span className="text-destructive text-xs">{fieldState.error.message}</span>
                      )}
                    </>
                  );
                }}
              />
            </div>

            <div className="w-full md:w-36 space-y-1">
              <Label className="text-xs font-semibold">{t("statusLabel")}</Label>
              <Controller
                name={`addonsId.${index}.status`}
                control={control}
                defaultValue="active"
                render={({ field }) => (
                  <SearchableSelect
                    options={[
                      { value: "active", label: t("active") },
                      { value: "inactive", label: t("inactive") },
                    ]}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={t("selectStatusPlaceholder")}
                  />
                )}
              />
            </div>

            <Button
              type="button"
              variant="destructive"
              size="icon"
              onClick={() => remove(index)}
              className="shrink-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FoodAdd;