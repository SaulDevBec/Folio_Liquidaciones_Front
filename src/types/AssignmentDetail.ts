import type {ApiResponse} from "@/types/api.ts";


export interface AssignmentDetail {
    IDAhijado: number;
    NombreAhijado: string;
    EstatusAhijado: number;
    TelAhijado: string;
    Puntos: number;
    Experiencia: string;
    EstatusSeguimiento: string;
    EstatusPunto: string;
    FechaExperiencia: string;
    Observaciones: string;
    FechaAsignacion: string;
    UltimaSesion: string;
    IDPadrino: number;
    NombrePadrino: string;
    EstatusPadrino: number;
    TelPadrino: string;
    FotoPadrino: string;
    FotoAhijado: string;
    UltimoComentario: string;

    BaseAhijado: string;

    BasePadrino: string;
}

export type AssignmentDetailResponse = ApiResponse<AssignmentDetail>;
