export interface UnsignedInvoice {
  IDRegistro: number;
  DocSAP: string;
  DocContable: string;
  FechaContable: Date | string;

  DiasTranscurridos: number;
  Base: string;

  UsuarioSAP: string;

  Nombre: string;

  BSTNK: string;
  PedidoSAP: string;

  IDViaje: number;

  SubTotal: number;

  Retencion: number;

  IVA: number;
  Circuito: string;
}
