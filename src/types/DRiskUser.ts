import type {ApiResponse} from "@/types/api.ts";

export interface RiskUser {
    BaseAhijado: string;
    Estabilidad: string;
    FechaAsignacion: string;
    IdAhijado: number;
    IdPadrino: number;
    IDEstatusSeguimiento: number;
    NombreAhijado: string;
    NombrePadrino: string;

}

// Tipo específico para la respuesta de bases
export type RiskUserResponse = ApiResponse<RiskUser[]>;
