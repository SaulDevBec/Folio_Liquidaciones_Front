import type { ApiResponse } from "./api";

export interface DetailGodSon {
  IDEmpleado: number;
  Nombre: string;
  Telefono: string;
  Estatus: string;
  Foto: string;
  Area: string;
}

export type DetailGodSonResponse = ApiResponse<DetailGodSon>;
