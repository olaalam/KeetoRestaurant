import { useGet } from "@/hooks/useGet";

const getApiPayload = (response) => {
  const candidates = [
    response?.data?.data?.data,
    response?.data?.data,
    response?.data,
    response,
  ];

  return candidates.find(
    (candidate) =>
      candidate !== undefined &&
      candidate !== null &&
      (Array.isArray(candidate) || typeof candidate === "object")
  );
};

const getItems = (payload) => {
  if (Array.isArray(payload)) return payload;

  const items =
    payload?.points ??
    payload?.customers ??
    payload?.users ??
    payload?.transactions ??
    payload?.items ??
    payload?.report ??
    payload?.data;

  return Array.isArray(items) ? items : [];
};

const normalizeResponse = (response, itemKey) => {
  const payload = getApiPayload(response);
  const container =
    payload?.data && !Array.isArray(payload.data) ? payload.data : payload;
  const items =
    itemKey && Array.isArray(container?.[itemKey])
      ? container[itemKey]
      : getItems(container);
  const pagination =
    container?.pagination ??
    payload?.pagination ??
    response?.data?.pagination ??
    response?.data?.data?.pagination ??
    response?.pagination ??
    {};

  return {
    items,
    summary: container?.summary ?? payload?.summary ?? {},
    pagination,
    totalPages:
      pagination?.totalPages ??
      pagination?.pages ??
      (pagination?.total && pagination?.limit
        ? Math.ceil(pagination.total / pagination.limit)
        : 1),
  };
};

export const usePointsReport = (params, options = {}) =>
  useGet(
    ["points-report"],
    "/api/restaurant/report/points",
    params,
    {
      ...options,
      select: (response) => normalizeResponse(response, "points"),
    }
  );

export const usePointsTransactions = (params, options = {}) =>
  useGet(
    ["points-report-transactions"],
    "/api/restaurant/report/points/transactions",
    params,
    {
      ...options,
      select: (response) => normalizeResponse(response, "transactions"),
    }
  );

export const usePointsBranches = () =>
  useGet(["points-report-branches"], "/api/restaurant/branches", {}, {
    select: (response) => {
      const payload = getApiPayload(response);
      const branches =
        payload?.branches ??
        payload?.activeBranches ??
        payload?.data ??
        payload;

      return Array.isArray(branches) ? branches : [];
    },
  });
