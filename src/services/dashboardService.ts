import { createApiClient } from "@/config/axiosConfig.ts";
import type { ApiResponse } from "@/types/api";

const apiClient = createApiClient("prod-boveda");

export const dashboardService = {
  getFirstSections: async (args: { env: string }) => {
    try {
      const response = await apiClient.get<ApiResponse<any>>(
        `api/Dashboard/getIngresosEgresos/${args.env}`,
      );
      return response.data;
    } catch (_) {
      throw new Error("getFirstSections reset failed");
    }
  },

  getEfosKpis: async (args: { env: string }) => {
    try {
      const response = await apiClient.get<ApiResponse<any>>(
        `api/Dashboard/getEfosKpis/${args.env}`,
      );
      return response.data;
    } catch (_) {
      throw new Error("getEfosKpis reset failed");
    }
  },

  getNoTimbradasKpi: async (args: { env: string }) => {
    try {
      const response = await apiClient.get<ApiResponse<any>>(
        `api/Dashboard/getNoTimbradasKpi/${args.env}`,
      );
      return response.data;
    } catch (_) {
      throw new Error("getNoTimbradasKpi reset failed");
    }
  },
};
