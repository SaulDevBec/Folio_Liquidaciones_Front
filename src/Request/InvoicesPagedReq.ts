export interface InvoicesPagedReq {
  env: string;
  page: number;
  pageSize: number;
  tipoFactura: string;
  tipoComprobante?: string;

  estatusPagado?: string;
  rfcEmisor?: string;
  rfcReceptor?: string;
  estatusSap?: number;
  estatusSat?: number;
  fechaDesde?: string;
  fechaHasta?: string;
  uuid?: string;
  docSap?: string;
  sortBy?: string;
  sortDirection?: string;

  searchTerm?: string;
}
