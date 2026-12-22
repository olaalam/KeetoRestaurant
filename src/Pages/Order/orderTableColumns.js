const humanizeKey = (key) =>
  key
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const formatOrderValue = (value) => {
  if (value === null || value === undefined || value === "") return "-";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
};

export const createMissingOrderColumns = (orders, existingColumns, t) => {
  const existingKeys = new Set(
    existingColumns
      .map((column) => column.accessorKey)
      .filter(Boolean),
  );
  const allKeys = new Set();

  orders.forEach((order) => {
    if (!order || typeof order !== "object") return;
    Object.keys(order).forEach((key) => allKeys.add(key));
  });

  return [...allKeys]
    .filter((key) => !existingKeys.has(key))
    .map((key) => ({
      accessorKey: key,
      header: key === "id" ? "ID" : (t?.(key) || humanizeKey(key)),
      cell: ({ row }) => formatOrderValue(row.original[key]),
    }));
};
