import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "@/api/axios";
import LoadingSpinner from "@/components/LoadingSpinner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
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

const getDeliveryStatus = (value) => {
  if (typeof value === "boolean") return value;
  if (!value || typeof value !== "object") return undefined;

  if (typeof value.delivery === "boolean") return value.delivery;
  if (value.delivery?.status != null) {
    return (
      value.delivery.status === true ||
      value.delivery.status === "active"
    );
  }
  if (value.status != null) {
    return value.status === true || value.status === "active";
  }

  for (const item of Object.values(value)) {
    const result = getDeliveryStatus(item);
    if (result !== undefined) return result;
  }
  return undefined;
};

export default function Modules() {
  const queryClient = useQueryClient();
  const [branchId, setBranchId] = useState("");

  const branchesQuery = useQuery({
    queryKey: ["branches"],
    queryFn: async () => {
      const response = await api.get("/api/restaurant/branches");
      return findArray(response.data) || [];
    },
  });

  useEffect(() => {
    if (!branchId && branchesQuery.data?.length) {
      setBranchId(String(branchesQuery.data[0].id));
    }
  }, [branchId, branchesQuery.data]);

  const modulesQuery = useQuery({
    queryKey: ["pos-admin-modules", branchId],
    queryFn: async () => {
      const response = await api.get("/api/restaurant/modules", {
        params: { id: branchId },
      });
      return response.data;
    },
    enabled: !!branchId,
  });

  const toggleMutation = useMutation({
    mutationFn: (status) =>
      api.put("/api/restaurant/modules/delivery", {
        id: branchId,
        status,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["pos-admin-modules", branchId],
      });
      toast.success("Delivery module updated");
    },
    onError: () => toast.error("Unable to update delivery module"),
  });

  if (branchesQuery.isLoading) return <LoadingSpinner />;

  const branches = branchesQuery.data || [];
  const enabled = getDeliveryStatus(modulesQuery.data) === true;

  return (
    <div className="container mx-auto py-2">
      <Card>
        <CardHeader>
          <CardTitle>Delivery Module</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="max-w-sm space-y-2">
            <label className="text-sm font-medium">Branch</label>
            <Select value={branchId} onValueChange={setBranchId}>
              <SelectTrigger>
                <SelectValue placeholder="Select branch" />
              </SelectTrigger>
              <SelectContent>
                {branches.map((branch) => (
                  <SelectItem key={branch.id} value={String(branch.id)}>
                    {branch.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {modulesQuery.isLoading ? (
            <LoadingSpinner />
          ) : (
            <div className="flex items-center justify-between rounded-lg border p-4">
              <div>
                <p className="font-medium">Delivery</p>
                <p className="text-sm text-muted-foreground">
                  Enable or disable delivery for this branch
                </p>
              </div>
              <Switch
                checked={enabled}
                disabled={toggleMutation.isPending}
                onCheckedChange={(checked) =>
                  toggleMutation.mutate(checked ? "active" : "inactive")
                }
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
