import type { ApiResponse } from "@/types/api.ts";

export interface StatusCount {
  total: number;
  ultimoMes: number;
}

export interface GodSonsData {
  activo: StatusCount;
  inactivo: StatusCount;
  pendiente: StatusCount;
}

// Para usar con la estructura de API genérica
export type GodSonsResponse = ApiResponse<GodSonsData>;

// Valores por defecto
export const defaultStatusCount: StatusCount = {
  total: 0,
  ultimoMes: 0,
};

export const defaultGodSonsData: GodSonsData = {
  activo: defaultStatusCount,
  inactivo: defaultStatusCount,
  pendiente: defaultStatusCount,
};
