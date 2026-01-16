import { createApiClient } from "@/config/axiosConfig.ts";
import type { ApiResponse } from "@/types/api.ts";
import type { EfosPagedReq } from "@/Request/EfosPagedReq.ts";
import type { Efos, EfosPagedResult } from "@/interfaces/Efos.ts";

const apiClient = createApiClient("prod-boveda");

export const efosService = {
  getEfosPaged: async (
    args: EfosPagedReq,
  ): Promise<ApiResponse<EfosPagedResult<Efos>>> => {
    try {
      const response = await apiClient.post<ApiResponse<EfosPagedResult<Efos>>>(
        `/api/Efos/getEfosPaged`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("getEfosPaged failed");
    }
  },

  downloadEfosExcel: async (args: EfosPagedReq) => {
    try {
      const response = await apiClient.post<ApiResponse<any>>(
        `/api/Efos/downloadEfosExcel`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("downloadEfosExcel failed");
    }
  },
};
