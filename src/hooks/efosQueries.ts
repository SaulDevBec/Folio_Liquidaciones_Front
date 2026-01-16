import { useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/types/api.ts";
import type { Efos, EfosPagedResult } from "@/interfaces/Efos";
import { efosService } from "@/services/efosService";
import type { EfosPagedReq } from "@/Request/EfosPagedReq";
import type { DownloadFile } from "@/interfaces/DownloadExcel";

export const useGetEfosPagedQuery = (args: EfosPagedReq) => {
  return useQuery<ApiResponse<EfosPagedResult<Efos>>, Error>({
    queryKey: [
      "invoicesPaged",
      args.env,
      args.searchTerm,
      args.page,
      args.activoSap,
      args.tipoEfo,
      args.fechaDesde,
      args.fechaHasta,
    ],
    queryFn: () => efosService.getEfosPaged(args),
    staleTime: 1000 * 60 * 5,
  });
};
export const useDownloadEfosExcel = (args: EfosPagedReq) => {
  return useQuery<ApiResponse<DownloadFile>, Error>({
    queryKey: ["downloadEfosExcel", args.env],
    queryFn: () => efosService.downloadEfosExcel(args),
    staleTime: 0,
    enabled: false,
  });
};
