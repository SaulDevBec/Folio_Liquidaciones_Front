export interface UnsignedInvoicesReq {
  env: string;
  page: number;
  pageSize: number;

  fechaDesde?: string;
  fechaHasta?: string;

  docSap?: string;
  sortDias?: string;

  searchTerm?: string;
}
