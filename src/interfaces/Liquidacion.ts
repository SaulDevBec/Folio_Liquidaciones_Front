export interface Liquidacion {
  env: string;
  FolioLiquidacion?: string;
  idEjecutivoLiq?: number | null;
  EjecutivoLiq?: string | null;

  IdConductor?: string | null;
  Conductor?: string | null;

  idUnidadOrganizativa?: string | null;
  UnidadOrganizativa?: string | null;

  idCircuito?: number | null;
  Circuito?: string | null;

  Motivos?: string[] | null;

  idEjecutivoOper?: number | null;
  EjecutivoOper?: string | null;

  idEstatus?: number | null;
  Estatus?: string | null;

  Asistencia?: boolean | null;

  Km?: boolean | null;
  Diesel?: boolean | null;
  Transp?: boolean | null;
  Vales?: boolean | null;
  Drive?: boolean | null;
  CargosNoReconocidos?: boolean | null;
  DescuentosInfoFanc?: boolean | null;

  NoLiq?: string | null;
  EntregaDocumentos?: string | null;
  EntregaDocumentosFin?: string | null;

  Inicio?: string | null;
  PrevioLiq?: string | null;
  PrevioLiqFin?: string | null;
  TransferenciaFl?: string | null;
  ResultadoLiq?: string | null;

  FechaDepositoConductor?: string | null;
  RechaDepositoConductorFin?: string | null;

  TiempoTranscurrio?: number | null;

  Observaciones?: string | null;

  FechaOperacion?: string | null;
  FechaLiquidacion?: string | null;

  UsuarioOperacion?: string | null;
  UsuarioRegistro?: string | null;
  UsuarioLiquidacion?: string | null;

  Rechazos?: string | null;

  fechaInicio?: string | null;
  fechaFin?: string | null;
}

export interface Totales {
  TotalD: number;
  TotalP: number;
  TotalT: number;
  TotalCL: number;
  Base: string;
  FechaIni: string;
  FechaFin:string;
  Total: number;
}

export interface ReporteLiquidacion {
  liquidacion: Liquidacion[];
  totales: Totales;
}

export interface LiquidacionPayload{

  FolioLiquidacion?: string;
  idEjecutivoLiq?: number | null;
  EjecutivoLiq?: string | null;
  UsuarioLiq?: string | null;
  
}

