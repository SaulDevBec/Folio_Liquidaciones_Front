import type { ApiResponse } from "./api";

export interface Assignment {
  IDAhijado: number;
  IDAsignacion: number;
  NombreAhijado: string;
  Base: string;
  Seguimiento: string;
  EstatusAhijado: string;
  Estabilidad: string;
  Puntos: number;
  FechaIngreso: string;
  FechaTermino: string;
  FechaAsignacion: string;
  IDPadrino: number;
  NombrePadrino: string;
  EstatusPadrino: string;
  UltimaFecha: string;
  Notas: string;
}

export type AssignmentResponse = ApiResponse<Assignment[]>;
