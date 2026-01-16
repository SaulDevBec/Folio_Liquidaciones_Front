export interface EfosPagedReq {
  env: string;
  activoSap?: string;

  tipoEfo?: string;
  page: number;
  pageSize: number;

  fechaDesde?: string;
  fechaHasta?: string;

  sortBy?: string;
  sortDirection?: string;

  searchTerm?: string;
}
