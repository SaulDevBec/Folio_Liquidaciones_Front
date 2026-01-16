export type PagedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

export interface Invoice {
  TimbreFiscalUUID: string;
  Serie: string;
  Folio: string;
  RFCEmisor: string;
  RFCReceptor: string;
  FechaTimbreFiscal: Date;
  FechaCFDIComprobante: Date;
  TipoComprobante: string;
  EstatusPagado: number;

  PagoRelacionado: number;
  Total: number;
  Subtotal: number;
  EstatusSAP: number;
  EstatusSAT: number;
  FechaConsultaSAT: Date;
  DocSAP: string;
  FechaCreacion: Date;
  FechaModificacion: Date;

  UsuarioSAP: string;

  Nombre: string;

  BSTNK: string;
  PedidoSAP: string;

  IDViaje: number;

  Retencion: number;

  IVA: number;
}

export interface InvoiceSapvSat extends Invoice {
  FolioFiscal?: string;
  IDEstatus?: number;
  EstatusProceso?: number;
  BFEstatusSAP?: number;
  BFEstatusSAT?: number;

  FechaDoc: string;
  TieneUUID?: number;
  EstatusFacturacion?: string;
  ResultadoMonitor?: string;
  PuntajeRiesgo?: number;
  NivelRiesgo?: string;
}
