export interface InvoiceDetailResponse {
  comprobante: InvoiceDetail;
  conciliacionData: ConciliationData;

  materialesSAP: SAPMaterials[];

  primeraConciliacionRecibidos?: PrimeraConciliacionRecibidos;
  segundaConciliacionRecibidos?: SegundaConciliacionRecibido[];
}

export interface InvoiceDetail {
  version?: string;
  serie?: string;
  folio?: string;
  fecha?: string;
  sello?: string;
  noCertificado?: string;
  certificado?: string;
  subTotal?: number;
  descuento?: number;
  moneda?: string;
  tipoCambio?: number;
  total?: number;
  tipoDeComprobante?: string;
  exportacion?: string;
  metodoPago?: string;
  formaPago?: string;
  lugarExpedicion?: string;
  emisor?: Emisor;
  receptor?: Receptor;
  conceptos?: Concepto[];
  impuestos?: Impuestos;
  complemento?: Complemento;
}

export interface Complemento {
  timbreFiscalDigital?: TimbreFiscalDigital;
  nomina?: PayrollComplement | null;
  pagos?: PaymentComplement | null;
}

export interface TimbreFiscalDigital {
  version?: string;
  uuid?: string;
  fechaTimbrado?: string;
  rfcProvCertif?: string;
  selloCFD?: string;
  noCertificadoSAT?: string;
  selloSAT?: string;
}

export interface Concepto {
  claveProdServ?: string;
  noIdentificacion?: null;
  cantidad?: number;
  claveUnidad?: string;
  unidad?: string;
  descripcion?: string;
  valorUnitario?: number;
  importe?: number;
  descuento?: number;
  objetoImp?: string;
}

export interface Emisor {
  rfc?: string;
  nombre?: string;
  regimenFiscal?: string;
}

export interface Impuestos {
  totalImpuestosRetenidos?: number;
  totalImpuestosTrasladados?: number;
}

export interface Receptor {
  rfc?: string;
  nombre?: string;
  domicilioFiscalReceptor?: string;
  regimenFiscalReceptor?: string;
  usoCFDI?: string;
}

export interface PaymentComplement {
  version?: string;
  totales?: PaymentTotals;
  pago?: PaymentItem[]; // en el XML es <pago>*, aquí lo modelas como array
}

export interface PaymentTotals {
  montoTotalPagos?: number;
  totalRetencionesIVA?: number;
  totalRetencionesISR?: number;
  totalRetencionesIEPS?: number;
  totalTrasladosBaseIVA16?: number;
  totalTrasladosImpuestoIVA16?: number;
  // si después manejas otros campos del estándar (IVA 8, 0, exento), los agregas aquí
}

export interface PaymentItem {
  fechaPago?: string; // viene como string ISO
  formaDePagoP?: string;
  monedaP?: string;

  tipoCambioP?: number;
  monto?: number;
  rfcEmisorCtaOrd?: string | null;
  ctaOrdenante?: string | null;
  // si luego ocupas más atributos del nodo Pago (tipoCambioP, ctaBeneficiario, etc.) los agregas
  doctoRelacionado?: RelatedDocument[];
}

export interface RelatedDocument {
  idDocumento?: string;
  serie?: string;
  folio?: string;
  monedaDR?: string;
  equivalenciaDR?: number;
  numParcialidad?: number;
  impSaldoAnt?: number;
  impPagado?: number;
  impSaldoInsoluto?: number;
  // ObjetoImpDR, impuestosDR, etc., si los necesitas después
}

export interface PayrollComplement {
  version?: string;
  tipoNomina?: string;
  fechaPago?: string;
  fechaInicialPago?: string;
  fechaFinalPago?: string;
  numDiasPagados?: number;
  totalPercepciones?: number;
  totalDeducciones?: number;
  totalOtrosPagos?: number;

  emisor?: PayrollIssuer;
  receptor?: PayrollReceiver;

  // En caso de ocupar mas nodos
  // percepciones?: PayrollPerceptions;
  // deducciones?: PayrollDeductions;
  // otrosPagos?: PayrollOtherPayments;
  // incapacidades?: PayrollIncapacities;
}

export interface PayrollIssuer {
  registroPatronal?: string;
}

export interface PayrollReceiver {
  curp?: string;
  numSeguridadSocial?: string;
  numEmpleado?: string;
  departamento?: string;
  puesto?: string;
  antiguedad?: string;
}

export interface ConciliationData {
  DocSAP?: string;
  NumClienteSAP?: string;
  DocContable?: string;
  VKORG?: string;
  Base?: string;
  VTWEG?: string;
  Circuito?: string;

  DocAnulacionSAP: string;
  FechaAnulacionSAP: string;
  CuentaMayor: string;
}

export interface SAPMaterials {
  IDRegistroConcepto?: number;
  Descripcion?: string;
  MaterialSAP?: string;

  IDViaje: string;

  PedidoSAP: string;
}

export interface PrimeraConciliacionRecibidos {
  IdRegistro?: number;
  EBELN?: string;
  BUKRS?: string;
  LIFNR?: string;
  Moneda?: string;
  MIRO_BELNR?: string;
  MIRO_GJAHR?: string;
  FI_BELNR?: string;
  FI_GJAHR?: string;
  IMPORTE_FACTURA?: number;
  IMPORTE_PAGADO?: number;
  SALDO_PENDIENTE?: number;
  ESTATUS_PAGO_SAP?: string;
  FechaConciliacion?: string;
  NumeroPagos?: number;
  FechaUltimoPago?: string;
  EstatusPagoTexto?: string;
  MensajeInformativo?: string;
}

export interface SegundaConciliacionRecibido {
  TIPO_PAGO?: string;
  PAGO_BELNR?: string;
  PAGO_GJAHR?: string;
  BLART?: string;
  FechaPago?: string;
  FechaContable?: string;
  MONTO_APLICADO?: number;
  WAERS?: string;
  DocumentoPagoTexto?: string;
  FechaPagoTexto?: string;
  OrdenTipoPago?: number;
  TipoPagoTexto?: string;
}
