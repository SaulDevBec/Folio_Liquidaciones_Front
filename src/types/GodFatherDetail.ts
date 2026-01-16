import type { ApiResponse } from "@/types/api.ts";

export type GodFatherDetail = {
  dataGodSon: DataGodSon[];
  dataGodFather: DataGodFather;
  points: number[];
};

export type points = {
  idAsignacion: number;
};

export type DataGodFather = {
  IDPadrino: number;
  Puntostotal: number;
  TotalAhijados: number;
  AhijadosProceso: number;
};

export type DataGodSon = {
  IDAsignacion: number;
  IDAhijado: number;
  IDPadrino: number;
  FechaAsignacion: string;
  Estabilidad: string;
  IDEstatusSeguimiento: number;
  Nombre: string;
  Seguimiento: string;
  FechaIngreso: string;
  Descripcion: string;
  Puesto: string;
  TelFijo1: string;
  Sesiones: number;
  Foto: string;
  Sexo: string;
  UltimaSesion: string;
  IDEstatusPunto: number;
};

export type GodFatherDetailResponse = ApiResponse<GodFatherDetail>;
