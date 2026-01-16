export type EfosPagedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

export interface Efos {
  IDEfo?: number;
  RFC?: string;
  NombreContribuyente?: string;
  SituacionContribuyente?: string;
  RelacionComercial?: string;

  TipoRelacion?: string;
  CFDIValido?: string;
  Riesgo?: string;
  FechaPresunto_DOF?: string;
  FechaPresunto_SAT?: string;
  FechaDesvirtuado_DOF?: null;
  FechaDesvirtuado_SAT?: null;
  FechaDefinitivo_DOF?: string;
  FechaDefinitivo_SAT?: string;
  FechaSentenciaFavorable_DOF?: null;
  FechaSentenciaFavorable_SAT?: null;
  UltimaActualizacion?: string;
  ActivoSAP: number;
}
