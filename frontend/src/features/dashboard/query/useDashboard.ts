import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "../api/DashboardService";
import { dashboardKeys } from "@/src/services/keys";
import type { RequestOptions } from "@/src/services/apiClient";

export const dashboardQueries = {
  stats: (options?: RequestOptions) => ({
    queryKey: dashboardKeys.stats(),
    queryFn: () => dashboardService.getLearningStats(options),
  }),
};

export function useLearningStats() {
  return useQuery(dashboardQueries.stats());
}
