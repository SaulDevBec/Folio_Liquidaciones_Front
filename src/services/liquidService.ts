import { createApiClient } from "@/config/axiosConfig.ts";
import type { ApiResponse } from "@/types/api";
import type {
  Liquidacion,
  Totales,
  ReporteLiquidacion,
  LiquidacionPayload,
} from "@/interfaces/Liquidacion";
import type { Catalogos, CatalogosFilter } from "@/interfaces/Catalogos";
import type { Empleado } from "@/interfaces/Empleado";

const apiClient = createApiClient("local-liquid");

export const liquidService = {
    getReport: async (args: Liquidacion): Promise<ApiResponse<ReporteLiquidacion>> => {
        try {
            const response = await apiClient.post<ApiResponse<ReporteLiquidacion>>(
                `/api/Liquidacion/ReporteGeneral`,
               { ...args },
            );
            return response.data;
        } catch (error) {
            console.error(error);
            throw new Error("Error al consultar el reporte");
        }
    },
    generateTicket: async (args: Liquidacion): Promise<ApiResponse<Liquidacion>> => {
        try {
            const response = await apiClient.post<ApiResponse<Liquidacion>>(
                `/api/Liquidacion/GetTicket`,
               { ...args },
            );
            return response.data;
        } catch (error) {
            console.error(error);
            throw new Error("Error al generar folio");
        }
    },
    rejectTicket:async (args: Liquidacion): Promise<ApiResponse<Liquidacion>> => {
        try {
            const response = await apiClient.post<ApiResponse<Liquidacion>>(
                `/api/Liquidacion/ActualizarRechazos`,
               { ...args },
            );
            return response.data;
        } catch (error) {
            console.error(error);
            throw new Error("Error al registrar rechazos");
        }
    },

    getBases :async (args: CatalogosFilter): Promise<ApiResponse<Catalogos[]>> => {
        try {
            const response = await apiClient.post<ApiResponse<Catalogos[]>>(
                `/api/Liquidacion/GetCatalogos`,
               { ...args },
            );
            return response.data;
        } catch (error) {
            console.error(error);
            throw new Error("Error al registrar rechazos");
        }
    },
    getConductor :async (args: Liquidacion): Promise<ApiResponse<Empleado>> => {
        try {
            const response = await apiClient.post<ApiResponse<Empleado>>(
                `/api/Liquidacion/GetConductor`,
               { ...args },
            );
            return response.data;
        } catch (error) {
            console.error(error);
            throw new Error("Error al consultar conductor");
        }
    },
    getEstatus :async (): Promise<ApiResponse<Catalogos>> => {
        try {
            const response = await apiClient.get<ApiResponse<Catalogos>>(
                `/api/Liquidacion/GetEstatus`
            );
            return response.data;
        } catch (error) {
            throw new Error("Error al consultar conductor");
        }
    },
    startLiq:async (args: LiquidacionPayload): Promise<ApiResponse<boolean>> => {
        try {
            const response = await apiClient.post<ApiResponse<boolean>>(
                `/api/Liquidacion/IniciarLiquidacion`,
                {...args}
            );
            return response.data;
        } catch (error) {
            throw new Error("Error al iniciar la liquidación");
        }
    },

}