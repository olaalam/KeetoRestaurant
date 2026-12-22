import React, { useState, useMemo, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import {
  useReactTable,
  getCoreRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  flexRender,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Pencil,
  Trash2,
  Plus,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  X
} from "lucide-react";
import DeleteDialog from "./DeleteDialog";
import LoadingSpinner from "./LoadingSpinner";
import { useTranslation } from "@/hooks/useTranslation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/axios";
import { toast } from "sonner";

// دالة مخصصة لإنشاء مدى الترقيم بشكل منظم ومختصر
const getPaginationRange = (currentPage, totalPages) => {
  const current = currentPage + 1;

  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  if (current <= 3) {
    return [1, 2, 3, 4, "...", totalPages];
  }

  if (current >= totalPages - 2) {
    return [1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }

  return [1, "...", current - 1, current, current + 1, "...", totalPages];
};

// دالة صغيرة لجلب الـ pageSize المحفوظ في المتصفح أو استخدام 15 كقيمة افتراضية
const getSavedPageSize = () => {
  const savedSize = localStorage.getItem("tablePageSize");
  return savedSize ? Number(savedSize) : 15;
};

// Sticky header with a horizontal scrollbar right under it.
// The header is a separate table so CSS "sticky" can work; its column widths are copied from the body table.
const useStickyTableHeader = () => {
  const boxRef = useRef(null);
  const headRef = useRef(null);
  const barRef = useRef(null);
  const bodyRef = useRef(null);
  const [sizes, setSizes] = useState({ columns: [], width: 0, head: 0, overflow: false, top: 0 });

  useEffect(() => {
    const box = boxRef.current;
    const body = bodyRef.current;
    const tableEl = body?.querySelector("table");
    if (!box || !tableEl) return;
    const changed = new Map();

    const measure = () => {
      // "overflow: hidden" on a parent breaks CSS sticky, "clip" looks the same and does not
      let top = 0;
      let el = box.parentElement;
      while (el && el !== document.body && el !== document.documentElement) {
        const style = window.getComputedStyle(el);
        if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 1) {
          top = -parseFloat(style.paddingTop) || 0;
          break;
        }
        if (style.overflowX === "hidden" || style.overflowY === "hidden") {
          if (!changed.has(el)) changed.set(el, el.style.overflow);
          el.style.overflow = "clip";
        }
        el = el.parentElement;
      }

      const cells = Array.from(tableEl.tHead?.rows[0]?.cells ?? []);
      setSizes({
        columns: cells.map((cell) => cell.getBoundingClientRect().width),
        width: tableEl.getBoundingClientRect().width,
        head: tableEl.tHead?.offsetHeight ?? 0,
        overflow: body.scrollWidth > body.clientWidth + 1,
        top,
      });
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(body);
    observer.observe(tableEl);
    tableEl.querySelectorAll("thead th").forEach((th) => observer.observe(th));

    return () => {
      observer.disconnect();
      changed.forEach((value, el) => (el.style.overflow = value));
    };
  }, []);

  const syncScroll = (e) => {
    const { scrollLeft } = e.currentTarget;
    [headRef.current, barRef.current, bodyRef.current].forEach((el) => {
      if (el && el !== e.currentTarget && Math.abs(el.scrollLeft - scrollLeft) > 1) {
        el.scrollLeft = scrollLeft;
      }
    });
  };

  // Keep the scrollbar in place when it first appears
  useEffect(() => {
    if (sizes.overflow) barRef.current.scrollLeft = bodyRef.current.scrollLeft;
  }, [sizes.overflow]);

  return { boxRef, headRef, barRef, bodyRef, sizes, syncScroll };
};

export default function GenericDataTable({
  columns,
  data = [],
  title,
  onAdd,
  onEdit,
  editApiUrl,
  deleteApiUrl,
  queryKey,
  isLoading,
  actions = true,
  highlightedId,
  pagination: controlledPagination,
  setPagination: setControlledPagination,
  requireInactiveReason = false,
  deleteWithoutId = false,
  pageCount: controlledPageCount,
  statusWithoutId = false,
  hideSearch = false, // <-- خاصية إخفاء البحث المحلي
}) {
  const { boxRef, headRef, barRef, bodyRef, sizes, syncScroll } = useStickyTableHeader();
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState([]);
  const [deleteId, setDeleteId] = useState(null);

  const [inactiveDialog, setInactiveDialog] = useState({
    isOpen: false,
    rowId: null,
    keyName: null,
    newStatus: null,
  });
  const [inactiveReason, setInactiveReason] = useState("");

  const { t, isRTL } = useTranslation();
  const location = useLocation();
  const queryClient = useQueryClient();
  const activeHighlightedId = highlightedId ?? location.state?.highlightedId;

  const [internalPagination, setInternalPagination] = useState({
    pageIndex: location.state?.pageIndex ?? location.state?.fromPage ?? 0,
    pageSize: getSavedPageSize(),
  });
  const pagination = controlledPagination ?? internalPagination;
  const setPagination = setControlledPagination ?? setInternalPagination;

  useEffect(() => {
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  }, [globalFilter, setPagination]);

  const sortedData = useMemo(() => {
    if (!Array.isArray(data)) return [];
    return [...data].sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bTime - aTime;
    });
  }, [data]);

  // الانتقال التلقائي لصفحة العنصر المُراد تمييزه أو الصفحة السابقة عند توفر البيانات
  useEffect(() => {
    if (activeHighlightedId && sortedData.length) {
      const index = sortedData.findIndex(
        (item) => String(item.id || item.menuItemId || item.pointId || item.expenseId) === String(activeHighlightedId)
      );
      if (index !== -1) {
        const targetPageIndex = Math.floor(index / pagination.pageSize);
        setPagination((prev) =>
          prev.pageIndex === targetPageIndex
            ? prev
            : { ...prev, pageIndex: targetPageIndex },
        );
      }
    } else if (location.state?.pageIndex !== undefined && sortedData.length) {
      setPagination((prev) =>
        prev.pageIndex === location.state.pageIndex
          ? prev
          : { ...prev, pageIndex: location.state.pageIndex },
      );
    }
  }, [activeHighlightedId, sortedData, pagination.pageSize, setPagination, location.state?.pageIndex]);

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, newStatus, keyName, reason }) => {
        const isBundle = editApiUrl?.includes("bundles");
        const isDiscount = editApiUrl?.includes("discounts");
        const isFreeDelivery = editApiUrl?.includes("free-delivery");

        const shouldIncludeId = !statusWithoutId && !(isFreeDelivery && deleteWithoutId);

        let url = editApiUrl;
        if (isBundle || isDiscount) {
            url = `${editApiUrl}/${id}/toggle-status`;
        } else if (shouldIncludeId && id) {
            url = `${editApiUrl}/${id}`;
        }

        const requestBody = {};
        requestBody[keyName] = newStatus;

        if (reason) {
            requestBody.inactiveReason = reason;
        }

        if (isBundle) {
            return await api.patch(url, requestBody);
        }
        if (isFreeDelivery) {
            return await api.post(url, requestBody);
        }
        return await api.put(url, requestBody);
    },
    onSuccess: () => {
      if (queryKey) {
        queryClient.invalidateQueries([queryKey]);
      }
      toast.success(t("updateStatusSuccessfully"));
      closeInactiveDialog();
    },
    onError: (error) => {
      console.error("Failed to update status:", error);
      toast.error(t("updateStatusError"));
    }
  });

  const closeInactiveDialog = () => {
    setInactiveDialog({ isOpen: false, rowId: null, keyName: null, newStatus: null });
    setInactiveReason("");
  };

  const submitInactiveReason = () => {
    updateStatusMutation.mutate({
      id: inactiveDialog.rowId,
      newStatus: inactiveDialog.newStatus,
      keyName: inactiveDialog.keyName,
      reason: inactiveReason
    });
  };

  const tableColumns = useMemo(() => {
    const baseColumns = [
      {
        id: "rowNumber",
        header: "#",
        cell: ({ row, table }) => {
          const pageIndex = table.getState().pagination.pageIndex;
          const pageSize = table.getState().pagination.pageSize;
          const indexInCurrentPage = table.getRowModel().rows.findIndex((r) => r.id === row.id);

          return (
            <span className="font-mono text-xs font-semibold text-slate-400">
              {pageIndex * pageSize + indexInCurrentPage + 1}
            </span>
          );
        },
        size: 60,
      },
    ];

    columns.forEach((col) => {
      if (col.cell) {
        baseColumns.push(col);
        return;
      }

      const isStatusField = col.accessorKey === "status" || col.accessorKey === "isActive";

      if (isStatusField && editApiUrl) {
        baseColumns.push({
          ...col,
          cell: ({ row }) => {
            const currentStatus = row.getValue(col.accessorKey);
            const isActive = currentStatus === "active" || currentStatus === true || currentStatus === 1;
            const isBlocked = currentStatus === "blocked";
            const rowId = row.original.id || row.original.menuItemId;

            return (
              <div className="flex items-center justify-center gap-2">
                <Switch
                  checked={isActive}
                  disabled={updateStatusMutation.isPending}
                  onCheckedChange={(checked) => {
                    const newStatus = checked ? "active" : "inactive";
                    if (!checked && requireInactiveReason) {
                      setInactiveDialog({
                        isOpen: true,
                        rowId: rowId,
                        keyName: col.accessorKey,
                        newStatus: newStatus
                      });
                    } else {
                      updateStatusMutation.mutate({ id: rowId, newStatus, keyName: col.accessorKey });
                    }
                  }}
                />
                <span className={cn(
                  "text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full",
                  isActive
                    ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400"
                    : isBlocked
                      ? "bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400"
                      : "bg-slate-100 text-slate-500"
                )}>
                  {isActive ? t("active") : isBlocked ? (t("blocked") || "blocked") : t("inactive")}
                </span>
              </div>
            );
          }
        });
      } else {
        baseColumns.push(col);
      }
    });

    if (actions) {
      baseColumns.push({
        id: "actions",
        header: t("actionsCol"),
        cell: ({ row }) => (
          <div className="flex items-center justify-center gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  try {
                    window.history.replaceState(
                      {
                        ...window.history.state,
                        usr: {
                          ...window.history.state?.usr,
                          highlightedId: row.original.id || row.original.menuItemId || row.original.pointId || row.original.expenseId,
                          pageIndex: pagination.pageIndex,
                        },
                      },
                      document.title
                    );
                  } catch (e) {
                    console.error("Error saving history state:", e);
                  }
                  onEdit(row.original);
                }}
                className="h-8 w-8 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded-lg transition-colors"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {deleteApiUrl && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setDeleteId(deleteWithoutId ? "single" : (row.original.id || row.original.menuItemId))}
                className="h-8 w-8 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
      });
    }

    return baseColumns;
  }, [columns, onEdit, deleteApiUrl, actions, editApiUrl, updateStatusMutation.isPending, t, requireInactiveReason, deleteWithoutId, pagination.pageIndex]);

  const table = useReactTable({
    data: sortedData,
    columns: tableColumns,
    state: {
      globalFilter,
      pagination,
      sorting,
    },
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onSortingChange: setSorting,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: controlledPageCount ? undefined : getPaginationRowModel(),
    manualPagination: !!controlledPageCount,
    pageCount: controlledPageCount ?? undefined,
    initialState: {
      pagination: {
        pageSize: getSavedPageSize(),
      },
    },
  });

  const currentPage = table.getState().pagination.pageIndex;
  const totalPages = controlledPageCount ?? table.getPageCount();
  const paginationRange = useMemo(() => getPaginationRange(currentPage, totalPages), [currentPage, totalPages]);

  const renderHeaderRows = () =>
    table.getHeaderGroups().map((headerGroup) => (
      <TableRow key={headerGroup.id} className="hover:bg-transparent border-none">
        {headerGroup.headers.map((header) => (
          <TableHead
            key={header.id}
            className="h-12 px-6 align-middle text-center text-[13px] font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap"
          >
            {flexRender(header.column.columnDef.header, header.getContext())}
          </TableHead>
        ))}
      </TableRow>
    ));

  return (
    <div className="relative w-full min-w-0 space-y-4 sm:space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-100">
        <div className="flex items-center gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/20 to-primary/5 text-primary shadow-sm sm:h-12 sm:w-12">
            <span className="text-xl font-black uppercase">{title?.[0]}</span>
          </div>

          <div className="space-y-0.5">
            <h2 className="truncate text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100 sm:text-xl">
              {title}
            </h2>
            <p className="text-xs text-slate-400 font-medium">
              {t("manageAndMonitor")}{" "}
              <span className="font-semibold text-primary">{title}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-end sm:self-center w-full sm:w-auto">
          <div className="flex items-center gap-2">
            <Select
              value={String(pagination.pageSize)}
              onValueChange={(value) => {
                const newSize = Number(value);
                localStorage.setItem("tablePageSize", newSize);
                setPagination((prev) => ({
                  ...prev,
                  pageSize: newSize,
                  pageIndex: 0,
                }));
              }}
            >
              <SelectTrigger className="w-[75px] h-10 text-xs rounded-xl bg-white shadow-sm border-slate-200">
                <SelectValue placeholder={pagination.pageSize} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15</SelectItem>
                <SelectItem value="20">20</SelectItem>
                <SelectItem value="50">50</SelectItem>
                <SelectItem value="100">100</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* إخفاء مربع البحث المحلي بناءً على الخاصية hideSearch */}
          {!hideSearch && (
            <div className="relative w-full sm:w-64">
              <Search className={cn(
                "absolute top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400",
                isRTL ? "right-3" : "left-3"
              )} />
              <Input
                placeholder={t("searchPlaceholder")}
                value={globalFilter ?? ""}
                onChange={(e) => setGlobalFilter(e.target.value)}
                className={cn(
                  "h-10 rounded-xl border-slate-200 bg-white shadow-sm focus-visible:ring-primary transition-all text-sm",
                  isRTL ? "pr-9 pl-4" : "pl-9 pr-4"
                )}
              />
            </div>
          )}

          {onAdd && (
            <Button
              onClick={() => {
                try {
                  window.history.replaceState(
                    {
                      ...window.history.state,
                      usr: {
                        ...window.history.state?.usr,
                        pageIndex: pagination.pageIndex,
                      },
                    },
                    document.title
                  );
                } catch (e) {
                  console.error("Error saving history state:", e);
                }
                onAdd();
              }}
              className="h-10 rounded-xl font-medium shadow-sm hover:opacity-95 bg-primary text-primary-foreground gap-2 shrink-0 transition-all"
            >
              <Plus className="h-4 w-4" />
              <span>{t("addNew")}</span>
            </Button>
          )}
        </div>
      </div>

      {/* TABLE BOX */}
      <div ref={boxRef} className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-sm">
        {/* STICKY HEADER + SCROLLBAR */}
        <div className="sticky z-20 rounded-t-2xl bg-slate-50 dark:bg-slate-900" style={{ top: sizes.top }}>
          <div ref={headRef} className="overflow-hidden rounded-t-2xl [&>div]:overflow-visible">
            <table className="table-fixed border-collapse text-sm" style={{ width: sizes.width }}>
              <colgroup>
                {sizes.columns.map((width, i) => (
                  <col key={i} style={{ width }} />
                ))}
              </colgroup>
              <thead>{renderHeaderRows()}</thead>
            </table>
          </div>

          <div
            ref={barRef}
            onScroll={syncScroll}
            className={cn(
              "overflow-x-auto overflow-y-hidden border-b border-slate-200 dark:border-slate-800 px-3",
              "[&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-transparent",
              "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-primary/50",
              "[&::-webkit-scrollbar-thumb:hover]:bg-primary",
              !sizes.overflow && "hidden"
            )}
          >
            <div className="h-px" style={{ width: Math.max(sizes.width - 24, 0) }} />
          </div>
        </div>

        {/* BODY (its own header is hidden under the sticky one and only sets column widths) */}
        <div
          ref={bodyRef}
          onScroll={syncScroll}
          style={{ marginTop: -sizes.head }}
          className="overflow-x-auto rounded-b-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>div]:overflow-visible"
        >
          <Table className="min-w-[680px]">
            <TableHeader className="invisible" aria-hidden="true">
              {renderHeaderRows()}
            </TableHeader>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={tableColumns.length} className="text-center h-48">
                    <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                      <LoadingSpinner className="h-6 w-6 text-primary" />
                    </div>
                  </TableCell>
                </TableRow>
              ) : table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => {
                  const rowId = row.original.id || row.original.menuItemId || row.original.pointId || row.original.expenseId;
                  const isHighlighted = String(rowId) === String(activeHighlightedId);
                  return (
                    <TableRow
                      key={row.id}
                      className={cn(
                        "group border-b border-slate-50 dark:border-slate-900 transition-all duration-500",
                        isHighlighted
                          ? "bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100/70 border-l-4 border-l-amber-500 font-semibold"
                          : "hover:bg-slate-50/40 dark:hover:bg-slate-900/30"
                      )}
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className="py-4 px-6 align-middle text-sm text-slate-600 dark:text-slate-300 font-medium text-center"
                        >
                          <div className="flex items-center justify-center w-full">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                          </div>
                        </TableCell>
                      ))}
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={tableColumns.length} className="text-center h-48 text-sm text-slate-400 font-medium">
                    {t("noDataFound")}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <div className="flex items-center gap-1.5 flex-wrap justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
              className="h-9 w-9 p-0 rounded-lg border-slate-200"
            >
              {isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
            </Button>

            {paginationRange.map((page, index) => {
              if (page === "...") {
                return (
                  <span
                    key={`dots-${index}`}
                    className="h-9 w-7 flex items-center justify-center text-slate-400 text-xs font-bold select-none"
                  >
                    ...
                  </span>
                );
              }

              const pageIndex = page - 1;
              const isSelected = currentPage === pageIndex;

              return (
                <Button
                  key={page}
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  onClick={() => table.setPageIndex(pageIndex)}
                  className={cn(
                    "h-9 w-9 p-0 rounded-lg border-slate-200 font-semibold text-xs transition-all",
                    isSelected
                      ? "bg-primary text-white shadow-sm"
                      : "hover:bg-slate-50 text-slate-600 dark:text-slate-300"
                  )}
                >
                  {page}
                </Button>
              );
            })}

            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
              className="h-9 w-9 p-0 rounded-lg border-slate-200"
            >
              {isRTL ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      )}

      {/* INACTIVE REASON DIALOG */}
      {inactiveDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm transition-opacity">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl w-[90%] max-w-md p-6 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={closeInactiveDialog}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-orange-100 text-orange-600 rounded-full">
                <AlertCircle size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100">
                {t("inactiveReasonTitle") || "سبب الإيقاف"}
              </h3>
            </div>

            <p className="text-sm text-slate-500 mb-4">
              {t("inactiveReasonDesc") || "يرجى كتابة سبب تحويل الحالة إلى غير مفعل/موقوف للمتابعة."}
            </p>

            <Input
              value={inactiveReason}
              onChange={(e) => setInactiveReason(e.target.value)}
              placeholder={t("reasonPlaceholder") || "أدخل السبب هنا..."}
              className="mb-6 h-12"
              autoFocus
            />

            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={closeInactiveDialog}>
                {t("cancel") || "إلغاء"}
              </Button>
              <Button
                onClick={submitInactiveReason}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                {updateStatusMutation.isPending ? <LoadingSpinner className="h-4 w-4 mr-2" /> : null}
                {t("confirm") || "تأكيد الإيقاف"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE DIALOG */}
      <DeleteDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        apiUrl={deleteApiUrl}
        onSuccessKey={queryKey}
        id={deleteWithoutId ? null : deleteId}
      />
    </div>
  );
}