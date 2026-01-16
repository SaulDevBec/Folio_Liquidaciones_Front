import type { ApiResponse } from "@/types/api.ts";

export interface RankingUser {
  idEmpleado: string;
  nombre: string;
  porcentajeExito: string;
  enProceso: number;
  foto: string;
  base: string;
  totalAsignaciones: number;
  totalGraduados: number;
}

// Tipo específico para la respuesta de bases
export type RankingUserResponse = ApiResponse<RankingUser[]>;
