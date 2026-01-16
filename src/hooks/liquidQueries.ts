import { useMutation, useQuery } from "@tanstack/react-query";
import { liquidService } from "@/services/liquidService";
import type { ApiResponse } from "@/types/api";
import type {
  Liquidacion,
  LiquidacionPayload,
  ReporteLiquidacion,
} from "@/interfaces/Liquidacion";
import type {  Catalogos, CatalogosFilter } from "@/interfaces/Catalogos";
import type { Empleado } from "@/interfaces/Empleado";

export const useGetLiquidacionQuery = (args: Liquidacion) => {
  return useQuery<ApiResponse<ReporteLiquidacion>, Error>({
    queryKey: ["liquid",
        args.env,
        args.Circuito,
        args.EntregaDocumentos,
        args.EntregaDocumentosFin,
        args.UnidadOrganizativa,
        args.idUnidadOrganizativa,
        args.Rechazos
        ], // La clave única para caché
    queryFn: () => liquidService.getReport(args),
    // Opcional: evitar re-fetching automático si no es necesario
    staleTime: 0, // 5 minutos
  });
};


export const useGetBasesQuery = (args: CatalogosFilter) => {
  return useQuery<ApiResponse<Catalogos[]>, Error>({
    queryKey: ["bases",
        
        args.UnidadesOrganizativas
        ], // La clave única para caché
    queryFn: () => liquidService.getBases(args),
    // Opcional: evitar re-fetching automático si no es necesario
    staleTime: 0, // 5 minutos
  });
};


export const useGetEstatusQuery = () => {
  return useQuery<ApiResponse<Catalogos>, Error>({
    queryKey: ["estatus"
        ], // La clave única para caché
    queryFn: () => liquidService.getEstatus(),
    // Opcional: evitar re-fetching automático si no es necesario
    staleTime: 0, // 5 minutos
  });
};


export const useGetConductorMutation = () => {
  return useMutation<ApiResponse<Empleado>, Error, Catalogos>({
    mutationFn: (payload) =>
      {
      return liquidService.getConductor(payload);
    },
  });
};

export const useGenerateTicketMutation = () => {
  return useMutation<ApiResponse<Liquidacion>, Error, Liquidacion>({
    mutationFn: (payload) =>
      {
      
      return liquidService.generateTicket(payload);
    },
  });
};

export const useRejectTicketMutation = () => {
  return useMutation<ApiResponse<Liquidacion>, Error, Liquidacion>({
    mutationFn: (payload) =>
      {
      return liquidService.rejectTicket(payload);
    },
  });
};

export const useStartLiqMutation = () => {
  return useMutation<ApiResponse<boolean>, Error, LiquidacionPayload>({
    mutationFn: (payload) =>
      {
      return liquidService.startLiq(payload);
    },
  });
};


export const useGenerateTicketQuery = (args: Liquidacion) => {
  return useQuery<ApiResponse<Liquidacion>, Error>({
    queryKey: ["Ticket",
        args.env,
        args.FolioLiquidacion,
        args.Observaciones,
        args.UnidadOrganizativa,
        args.IdConductor,
        ], // La clave única para caché
    queryFn: () => liquidService.generateTicket(args),
    // Opcional: evitar re-fetching automático si no es necesario
    staleTime: 0, // 5 minutos
  });
};