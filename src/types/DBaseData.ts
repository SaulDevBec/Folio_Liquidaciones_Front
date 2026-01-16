// Interface específico para los datos de bases
import type { ApiResponse } from "@/types/api.ts";

export interface BaseData {
  Base: string;
  Total: number;
}

// Tipo específico para la respuesta de bases
export type BasesResponse = ApiResponse<BaseData[]>;
