// Hook para tarjetas ahijados
import { useQuery } from "@tanstack/react-query";
import { dashboardService } from "@/services/dashboardService.ts";
import type { ApiResponse } from "@/types/api.ts";

export const useGetDashboardFirstSection = (env: string) => {
  return useQuery<ApiResponse<any>, Error>({
    queryKey: ["dashboardFS", env], // La clave única para caché
    queryFn: () => dashboardService.getFirstSections({ env }),
    // Opcional: evitar re-fetching automático si no es necesario
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
};

export const useGetEfosKpi = (env: string) => {
  return useQuery<ApiResponse<any>, Error>({
    queryKey: ["getEfosKpis", env],
    queryFn: () => dashboardService.getEfosKpis({ env }),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetUnsignedInvoicesKpi = (env: string) => {
  return useQuery<ApiResponse<any>, Error>({
    queryKey: ["getUnsignedKpis", env],
    queryFn: () => dashboardService.getNoTimbradasKpi({ env }),
    staleTime: 1000 * 60 * 5,
  });
};
