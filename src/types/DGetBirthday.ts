import type { ApiResponse } from "@/types/api.ts";

export interface BirthdayData {
  idAhijado: string;
  nombre: string;
  fechaNacimiento: string;
  base: number;
  foto: string;
  diaCumpleanos: number;
}

// Tipo específico para la respuesta de bases
export type BirthdayResponse = ApiResponse<BirthdayData[]>;
