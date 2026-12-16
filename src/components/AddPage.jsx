import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { usePost } from '@/hooks/usePost';
import { useUpdate } from '@/hooks/useUpdate';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2, Save, Check, ChevronsUpDown } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";

const AddPage = ({
    title,
    apiUrl,
    queryKey,
    method,
    fields = [],
    initialData,
    onSuccessAction,
    children,
    transformPayload,
    bypassIdInEdit = false,
}) => {
    const isEdit = method === 'PUT' || !!initialData?.id;
    const navigate = useNavigate();
    const location = useLocation();
    const formMethods = useForm({
        defaultValues: initialData || {}
    });
    const { control, handleSubmit, register, reset, watch, setValue, formState: { errors } } = formMethods;
    const postMutation = usePost(apiUrl, 'post', queryKey);
    const updateMutation = useUpdate(apiUrl, queryKey);
    const { t } = useTranslation();
    const [openCombobox, setOpenCombobox] = useState({});

    // حالة محلية للكميات داخل الـ AddPage
    const [foodQuantities, setFoodQuantities] = useState({});

    useEffect(() => {
        if (initialData?.foods && Array.isArray(initialData.foods)) {
            const qtyMap = {};
            initialData.foods.forEach(f => {
                if (typeof f === 'object' && f !== null) {
                    qtyMap[String(f.foodId || f.id)] = f.quantity || 1;
                }
            });
            setFoodQuantities(qtyMap);
        }
    }, [initialData]);

    const handleCancel = () => {
        const editMatch = location.pathname.match(/^(\/.*?)\/edit\/([^/]+)$/);
        if (editMatch) {
            navigate(editMatch[1], {
                state: {
                    highlightedId: initialData?.id || editMatch[2],
                    pageIndex: location.state?.fromPage,
                    category: location.state?.category,
                    subCategory: location.state?.subCategory,
                },
            });
            return;
        }

        const addMatch = location.pathname.match(/^(\/.*?)\/add$/);
        if (addMatch) {
            navigate(addMatch[1], {
                state: {
                    pageIndex: location.state?.fromPage,
                    category: location.state?.category,
                    subCategory: location.state?.subCategory,
                },
            });
            return;
        }

        if (window.history.length <= 2) {
            navigate("/");
        } else {
            navigate(-1);
        }
    };

    const fieldsRef = useRef(fields);
    useEffect(() => {
        fieldsRef.current = fields;
    }, [fields]);

    const toBase64 = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });

    const initialDataString = JSON.stringify(initialData);

    useEffect(() => {
        if (initialData) {
            const formattedData = { ...initialData };

            fieldsRef.current.forEach(field => {
                if (field.type === 'date' && initialData[field.name]) {
                    try {
                        formattedData[field.name] = new Date(initialData[field.name])
                            .toISOString()
                            .split('T')[0];
                    } catch (e) {
                        console.error("Error formatting date:", e);
                    }
                }
            });

            reset(formattedData, { keepDirtyValues: true });
        }
    }, [initialDataString, reset]);

    const onSubmit = (data) => {
        if (data.selectedFoods && Array.isArray(data.selectedFoods)) {
            data.selectedFoodsWithQuantities = data.selectedFoods.map(foodId => ({
                foodId,
                quantity: foodQuantities[foodId] || 1,
                variations: []
            }));
        }

        const payloadToSend = transformPayload ? transformPayload(data) : data;

        if (isEdit && method?.toUpperCase() === 'POST') {
            postMutation.mutate(payloadToSend, {
                onSuccess: (res) => {
                    onSuccessAction?.(res);
                }
            });
        } else if (isEdit) {
            const customUrl = bypassIdInEdit ? apiUrl : null;
            updateMutation.mutate(
                {
                    id: initialData?.id || data?.id,
                    payload: payloadToSend,
                    customUrl: customUrl
                },
                {
                    onSuccess: (res) => {
                        onSuccessAction?.(res);
                    }
                }
            );
        } else {
            postMutation.mutate(payloadToSend, {
                onSuccess: (res) => {
                    onSuccessAction?.(res);
                }
            });
        }
    };

    const isLoading = postMutation.isPending || updateMutation.isPending;

    return (
        <Card className="mx-auto shadow-lg border-none">
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl font-bold tracking-tight text-capitalize">
                    {isEdit ? `${t("editTitle")} ${title}` : `${t("addTitle")} ${title}`}
                </CardTitle>
                <CardDescription>
                    {t("fillRequired")}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {fields.map((fieldItem) => (
                            <div key={fieldItem.name} className="space-y-2">
                                <Label htmlFor={fieldItem.name}>
                                    {fieldItem.label} {fieldItem.required && <span className="text-destructive">*</span>}
                                </Label>

                                {(fieldItem.type === 'select' || fieldItem.type === 'combobox') ? (
                                    <Controller
                                        name={fieldItem.name}
                                        control={control}
                                        defaultValue={initialData?.[fieldItem.name] || ""}
                                        rules={{ required: fieldItem.required }}
                                        render={({ field: { onChange: formOnChange, value } }) => {
                                            const stringVal = value != null ? String(value) : "";
                                            const [searchVal, setSearchVal] = React.useState("");
                                            const filteredOptions = searchVal.trim()
                                                ? fieldItem.options?.filter(o => o.label.toLowerCase().includes(searchVal.toLowerCase()))
                                                : fieldItem.options;
                                            return (
                                                <Popover
                                                    open={openCombobox[fieldItem.name] || false}
                                                    onOpenChange={(isOpen) => {
                                                        setOpenCombobox(prev => ({ ...prev, [fieldItem.name]: isOpen }));
                                                        if (!isOpen) setSearchVal("");
                                                    }}
                                                >
                                                    <PopoverTrigger asChild>
                                                        <Button
                                                            variant="outline"
                                                            role="combobox"
                                                            className={cn(
                                                                "w-full justify-between font-normal text-left h-10 bg-white border-input",
                                                                errors[fieldItem.name] ? "border-destructive text-destructive" : ""
                                                            )}
                                                        >
                                                            {stringVal
                                                                ? fieldItem.options?.find((option) => String(option.value) === stringVal)?.label
                                                                : `${t("selectField")} ${fieldItem.label}...`}
                                                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                        </Button>
                                                    </PopoverTrigger>
                                                    <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 PopoverContent" align="start">
                                                        <Command shouldFilter={false}>
                                                            <CommandInput
                                                                placeholder={`${t("searchField")} ${fieldItem.label}...`}
                                                                value={searchVal}
                                                                onValueChange={setSearchVal}
                                                            />
                                                            <CommandList>
                                                                <CommandEmpty>{t("noResultsFound")}</CommandEmpty>
                                                                <CommandGroup>
                                                                    {filteredOptions?.map((option) => (
                                                                        <CommandItem
                                                                            key={option.value}
                                                                            value={String(option.value)}
                                                                            onSelect={() => {
                                                                                const selectedValue = String(option.value);
                                                                                formOnChange(selectedValue);
                                                                                if (fieldItem.onChange) {
                                                                                    fieldItem.onChange(selectedValue);
                                                                                }
                                                                                setOpenCombobox(prev => ({ ...prev, [fieldItem.name]: false }));
                                                                                setSearchVal("");
                                                                            }}
                                                                        >
                                                                            <Check
                                                                                className={cn(
                                                                                    "mr-2 h-4 w-4",
                                                                                    stringVal === String(option.value) ? "opacity-100" : "opacity-0"
                                                                                )}
                                                                            />
                                                                            {option.label}
                                                                        </CommandItem>
                                                                    ))}
                                                                </CommandGroup>
                                                            </CommandList>
                                                        </Command>
                                                    </PopoverContent>
                                                </Popover>
                                            );
                                        }}
                                    />
                                ) : fieldItem.type === 'multi-select' ? (
                                    <Controller
                                        name={fieldItem.name}
                                        control={control}
                                        defaultValue={initialData?.[fieldItem.name] || []}
                                        rules={{ required: fieldItem.required }}
                                        render={({ field: { onChange: formOnChange, value = [] } }) => {
                                            const safeValue = Array.isArray(value) ? value : [];
                                            const [searchVal, setSearchVal] = React.useState("");

                                            const handleToggleOption = (optionValue) => {
                                                const stringValue = String(optionValue);
                                                let updatedValue = [];

                                                if (safeValue.includes(stringValue)) {
                                                    updatedValue = safeValue.filter(v => v !== stringValue);
                                                } else {
                                                    updatedValue = [...safeValue, stringValue];
                                                }

                                                formOnChange(updatedValue);
                                                if (fieldItem.onChange) {
                                                    fieldItem.onChange(updatedValue);
                                                }
                                            };

                                            const filteredOptions = searchVal.trim()
                                                ? fieldItem.options?.filter(o => o.label.toLowerCase().includes(searchVal.toLowerCase()))
                                                : fieldItem.options;

                                            return (
                                                <div className="space-y-2">
                                                    <Popover
                                                        open={openCombobox[fieldItem.name] || false}
                                                        onOpenChange={(isOpen) => {
                                                            setOpenCombobox(prev => ({ ...prev, [fieldItem.name]: isOpen }));
                                                            if (!isOpen) setSearchVal("");
                                                        }}
                                                    >
                                                        <PopoverTrigger asChild>
                                                            <Button
                                                                variant="outline"
                                                                role="combobox"
                                                                className={cn(
                                                                    "w-full justify-between font-normal text-left h-10 bg-white border-input",
                                                                    errors[fieldItem.name] ? "border-destructive text-destructive" : ""
                                                                )}
                                                            >
                                                                {safeValue.length > 0
                                                                    ? `${safeValue.length} ${t("selected") || "selected"}`
                                                                    : `${t("selectField")} ${fieldItem.label}...`}
                                                                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                                            </Button>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 PopoverContent" align="start">
                                                            <Command shouldFilter={false}>
                                                                <CommandInput
                                                                    placeholder={`${t("searchField")} ${fieldItem.label}...`}
                                                                    value={searchVal}
                                                                    onValueChange={setSearchVal}
                                                                />
                                                                <CommandList>
                                                                    <CommandEmpty>{t("noResultsFound")}</CommandEmpty>
                                                                    <CommandGroup>
                                                                        {filteredOptions?.map((option) => {
                                                                            const isSelected = safeValue.includes(String(option.value));
                                                                            return (
                                                                                <CommandItem
                                                                                    key={option.value}
                                                                                    value={String(option.value)}
                                                                                    onSelect={() => handleToggleOption(option.value)}
                                                                                >
                                                                                    <div className="flex items-center gap-2 w-full cursor-pointer">
                                                                                        <input
                                                                                            type="checkbox"
                                                                                            checked={isSelected}
                                                                                            onChange={() => {}}
                                                                                            className="rounded border-gray-300 text-primary focus:ring-primary h-4 w-4"
                                                                                        />
                                                                                        <span>{option.label}</span>
                                                                                    </div>
                                                                                </CommandItem>
                                                                            );
                                                                        })}
                                                                    </CommandGroup>
                                                                </CommandList>
                                                            </Command>
                                                        </PopoverContent>
                                                    </Popover>

                                                    {/* إذا كان الحقل هو selectedFoods، استبدل الـ Tags التقليدية بصندوق العدادات والكميات */}
                                                    {fieldItem.name === 'selectedFoods' && !fieldItem.hideSelectedValues && safeValue.length > 0 ? (
                                                        <div className="mt-2 space-y-2 border p-3 rounded-md bg-muted/20">
                                                            <div className="space-y-2">
                                                                {safeValue.map((val) => {
                                                                    const option = fieldItem.options?.find(o => String(o.value) === String(val));
                                                                    const currentQty = foodQuantities[val] || 1;

                                                                    const updateQty = (delta) => {
                                                                        const newQty = Math.max(1, currentQty + delta);
                                                                        setFoodQuantities(prev => ({ ...prev, [val]: newQty }));
                                                                    };

                                                                    return (
                                                                        <div key={val} className="flex items-center justify-between bg-white p-2 border rounded shadow-sm">
                                                                            <span className="text-sm font-medium">{option ? option.label : val}</span>
                                                                            <div className="flex items-center gap-2">
                                                                                <div className="flex items-center border rounded bg-gray-100">
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => updateQty(-1)}
                                                                                        className="w-7 h-7 flex items-center justify-center bg-white hover:bg-gray-200 text-xs font-bold border-r"
                                                                                    >
                                                                                        -
                                                                                    </button>
                                                                                    <span className="w-8 text-center text-xs font-semibold">
                                                                                        {currentQty}
                                                                                    </span>
                                                                                    <button
                                                                                        type="button"
                                                                                        onClick={() => updateQty(1)}
                                                                                        className="w-7 h-7 flex items-center justify-center bg-white hover:bg-gray-200 text-xs font-bold border-l"
                                                                                    >
                                                                                        +
                                                                                    </button>
                                                                                </div>
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => {
                                                                                        const filtered = safeValue.filter(v => v !== val);
                                                                                        formOnChange(filtered);
                                                                                        if (fieldItem.onChange) fieldItem.onChange(filtered);
                                                                                    }}
                                                                                    className="text-red-500 hover:text-red-700 text-xs font-bold px-1.5 py-1"
                                                                                    title="حذف"
                                                                                >
                                                                                    ✕
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        /* العرض العادي للباقي مثل الـ branches */
                                                        !fieldItem.hideSelectedValues && safeValue.length > 0 && (
                                                            <div className="flex flex-wrap gap-1.5 p-2 border rounded-md bg-muted/30 max-h-32 overflow-y-auto">
                                                                {safeValue.map((val) => {
                                                                    const option = fieldItem.options?.find(o => String(o.value) === String(val));
                                                                    return (
                                                                        <span
                                                                            key={val}
                                                                            className="inline-flex items-center gap-1 bg-primary text-primary-foreground text-xs font-medium px-2 py-1 rounded-sm shadow-sm"
                                                                        >
                                                                            {option ? option.label : val}
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => {
                                                                                    const filtered = safeValue.filter(v => v !== val);
                                                                                    formOnChange(filtered);
                                                                                    if (fieldItem.onChange) fieldItem.onChange(filtered);
                                                                                }}
                                                                                className="hover:bg-primary-foreground/20 rounded-full w-3 h-3 inline-flex items-center justify-center text-[10px] font-bold"
                                                                            >
                                                                                ×
                                                                            </button>
                                                                        </span>
                                                                    );
                                                                })}
                                                            </div>
                                                        )
                                                    )}
                                                </div>
                                            );
                                        }}
                                    />
                                ) : fieldItem.type === 'file' ? (
                                    <Controller
                                        name={fieldItem.name}
                                        control={control}
                                        rules={{ required: isEdit ? false : fieldItem.required }}
                                        render={({ field: { onChange: formOnChange, value } }) => (
                                            <div className="space-y-3">
                                                <Input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={async (e) => {
                                                        const file = e.target.files[0];
                                                        if (file) {
                                                            const base64 = await toBase64(file);
                                                            formOnChange(base64);
                                                            if (fieldItem.onChange) fieldItem.onChange(base64);
                                                        }
                                                    }}
                                                    className={errors[fieldItem.name] ? "border-destructive" : ""}
                                                />
                                                {value && (
                                                    <div className="relative w-32 h-32 border rounded-lg overflow-hidden bg-gray-50">
                                                        <img
                                                            src={value}
                                                            alt="Preview"
                                                            className="w-full h-full object-cover"
                                                        />
                                                        <div className="absolute top-0 right-0 bg-primary text-white text-[10px] px-2 py-1">
                                                            {t("currentImage")}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    />
                                ) : fieldItem.type === 'switch' ? (
                                    <Controller
                                        name={fieldItem.name}
                                        control={control}
                                        defaultValue={fieldItem.defaultValue ?? false}
                                        render={({ field: { onChange: formOnChange, value } }) => (
                                            <Switch
                                                checked={!!value}
                                                onCheckedChange={(checked) => {
                                                    formOnChange(checked);
                                                    if (fieldItem.onChange) fieldItem.onChange(checked);
                                                }}
                                            />
                                        )}
                                    />
                                ) : (
                                    <Input
                                        id={fieldItem.name}
                                        type={fieldItem.type || 'text'}
                                        step={fieldItem.type === 'number' ? "any" : undefined}
                                        {...register(fieldItem.name, {
                                            required: fieldItem.required,
                                            valueAsNumber: fieldItem.type === 'number',
                                            onChange: (e) => {
                                                if (fieldItem.onChange) {
                                                    fieldItem.onChange(e.target.value);
                                                }
                                            }
                                        })}
                                        className={errors[fieldItem.name] ? "border-destructive" : ""}
                                    />
                                )}

                                {errors[fieldItem.name] && <p className="text-destructive text-xs">{t("required")}</p>}
                            </div>
                        ))}
                        {children && (
                            <div className="col-span-full">
                                {typeof children === 'function'
                                    ? children(formMethods)
                                    : children}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end gap-4 pt-4 border-t">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                            className="w-full md:w-32"
                        >
                            {t("cancel") || "إلغاء"}
                        </Button>
                        <Button type="submit" disabled={isLoading} className="w-full md:w-32">
                            {isLoading ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t("savingBtn")}</>
                            ) : (
                                <><Save className="mr-2 h-4 w-4" /> {isEdit ? t("updateBtn") : t("saveBtn")}</>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};

export default AddPage;