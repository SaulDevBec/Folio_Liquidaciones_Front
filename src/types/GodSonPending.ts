import type { ApiResponse } from "@/types/api.ts";

export interface GodSonPending {
  FechaIngreso: string;
  IDAhijado: number;
  IDMovPertenece: number;
  IDMovTipo: number;
  Nombre: string;
  Base: string;
}

export type GodSonPendingResponse = ApiResponse<GodSonPending[]>;
