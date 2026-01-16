import { useDownloadInvoice } from "@/hooks/invoiceQueries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  ChevronDown,
  Download,
  FileText,
  Package,
  Shield,
} from "lucide-react";
import { useState } from "react";
import type {
  ConciliationData,
  InvoiceDetail,
  PrimeraConciliacionRecibidos,
  SAPMaterials,
  SegundaConciliacionRecibido,
} from "@/interfaces/InvoiceDetail";
import { CopyButton } from "@/pages/main/components/CopyButton";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  metodoPagoMap,
  regimenFiscalMap,
  usoCFDIMap,
} from "@/utils/catalogosSAT";
import { SapConciliationCard } from "@/pages/main/components/SapConciliationCard";

type Props = {
  invoiceData: InvoiceDetail;
  conciliationData?: ConciliationData | null;
  sapMaterials: SAPMaterials[];
  primeraConciliacionRecibidos?: PrimeraConciliacionRecibidos;
  segundaConciliacionRecibidos?: SegundaConciliacionRecibido[];
};

export const IncomeDetail = ({
  invoiceData,
  conciliationData,
  sapMaterials,
  primeraConciliacionRecibidos,
  segundaConciliacionRecibidos,
}: Props) => {
  const { mutateAsync: downloadInvoice, isPending: isDownloadingInvoice } =
    useDownloadInvoice();

  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    technical: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "";
    return new Intl.DateTimeFormat("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  };

  const currencyCode = (invoiceData.moneda || "MXN").trim() || "MXN";

  const formatCurrency = (value?: number | null) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: currencyCode,
    }).format(Number(value ?? 0));
  };

  const getTipoComprobanteLabel = (tipo = "") => {
    const tipos: Record<string, string> = {
      I: "Ingreso",
      E: "Egreso",
      N: "Nómina",
      P: "Pago",
      T: "Traslado",
    };
    return tipos[tipo] || "Desconocido";
  };

  const uuid = invoiceData.complemento?.timbreFiscalDigital?.uuid ?? "";

  const handleDownloadInvoice = async (uuidToDownload: string) => {
    try {
      const response = await downloadInvoice({
        env: "PRD",
        uuid: uuidToDownload,
      });
      const { fileData, contentType, fileName } = response.data;

      if (fileData) {
        const link = document.createElement("a");
        link.href = `data:${contentType};base64,${fileData}`;
        link.download = fileName || `factura_${uuidToDownload}.pdf`;
        link.click();
      }
    } catch (err) {
      console.error("Error al descargar factura:", err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-border/50 bg-pp-bg rounded-xl border p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 p-3">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {invoiceData.serie}-{invoiceData.folio}
              </h1>
              <p className="text-muted-foreground mt-1 text-sm">
                Comprobante Fiscal Digital por Internet v{invoiceData.version}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="border-emerald-200 bg-emerald-500/10 text-emerald-700 dark:border-emerald-800 dark:text-emerald-400"
            >
              <CheckCircle className="mr-1 h-4 w-4" />
              Timbrado
            </Badge>
          </div>
        </div>

        {/* Fecha y detalles principales */}
        <div className="border-border/50 bg-pp-bg grid grid-cols-2 gap-4 border-t pt-6 sm:grid-cols-4">
          <div>
            <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Fecha Emisión
            </p>
            <p className="mt-1 text-sm font-medium">
              {formatDate(invoiceData.fecha)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Moneda
            </p>
            <p className="mt-1 text-sm font-medium">{invoiceData.moneda}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Tipo Comprobante
            </p>
            <p className="mt-1 text-sm font-medium">
              {getTipoComprobanteLabel(invoiceData.tipoDeComprobante)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Exportación
            </p>
            <p className="mt-1 text-sm font-medium">
              {invoiceData.exportacion === "01" ? "No" : "Sí"}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Método de Pago</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {metodoPagoMap[invoiceData.metodoPago || ""] ?? "—"}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              Código:{invoiceData.metodoPago || "—"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Forma de Pago</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {metodoPagoMap[invoiceData.formaPago || ""] ?? "—"}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              Código:{invoiceData.formaPago || "—"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Lugar Expedición</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {invoiceData.lugarExpedicion}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">Código postal</p>
          </CardContent>
        </Card>
      </div>

      {/* Emisor y Receptor */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Emisor */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="h-6 w-1 rounded-full bg-blue-500" />
              Emisor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Nombre
              </p>
              <p className="mt-1 text-sm font-medium">
                {invoiceData.emisor?.nombre}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                RFC
              </p>
              <p className="mt-1 text-sm">{invoiceData.emisor?.rfc}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Régimen Fiscal
              </p>
              <p className="mt-1 text-sm">
                {invoiceData.emisor?.regimenFiscal} -{" "}
                {regimenFiscalMap[invoiceData.emisor?.regimenFiscal || ""] ??
                  "—"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Receptor */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="h-6 w-1 rounded-full bg-emerald-500" />
              Receptor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Nombre
              </p>
              <p className="mt-1 text-sm font-medium">
                {invoiceData.receptor?.nombre}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                RFC
              </p>
              <p className="mt-1 text-sm">{invoiceData.receptor?.rfc}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Código Postal
              </p>
              <p className="mt-1 text-sm">
                {invoiceData.receptor?.domicilioFiscalReceptor}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Régimen Fiscal
              </p>
              <p className="mt-1 text-sm">
                {invoiceData.receptor?.regimenFiscalReceptor} -{" "}
                {regimenFiscalMap[
                  invoiceData.receptor?.regimenFiscalReceptor || ""
                ] ?? "—"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Uso CFDI
              </p>
              <p className="mt-1 text-sm">
                {invoiceData.receptor?.usoCFDI} -{" "}
                {usoCFDIMap[invoiceData.receptor?.usoCFDI || ""] ?? "—"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Información de Timbrado */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Información de Timbrado</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                UUID
              </p>
              <div className="mt-2 flex items-center gap-2">
                <p className="truncate text-xs">{uuid || "—"}</p>
                {uuid ? <CopyButton textToCopy={uuid} /> : null}
              </div>
            </div>

            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Fecha Timbrado
              </p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(
                  invoiceData.complemento?.timbreFiscalDigital?.fechaTimbrado,
                )}
              </p>
            </div>

            <Button
              disabled={isDownloadingInvoice || !uuid}
              className="mt-4 w-full"
              size="sm"
              onClick={() => handleDownloadInvoice(uuid)}
            >
              {isDownloadingInvoice ? (
                <Spinner className="mr-2 h-4 w-4" />
              ) : (
                <Download className="mr-2 h-4 w-4" />
              )}
              Descargar
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Conceptos */}
      <Card className="border-border/50 bg-pp-bg shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Package className="h-5 w-5" />
            Conceptos / Productos o Servicios
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {invoiceData.conceptos?.map((concepto, idx: number) => (
              <div
                key={idx}
                className="border-border/50 bg-pp-bg-alt/80 rounded-lg border p-4 transition-colors"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold">{concepto.descripcion}</h4>
                    <p className="text-muted-foreground mt-1 text-xs">
                      Clave Producto/Servicio: {concepto.claveProdServ}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-5">
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold uppercase">
                      Cantidad
                    </p>
                    <p className="mt-1 font-medium">
                      {concepto.cantidad} {concepto.unidad}
                    </p>
                  </div>

                  <div>
                    <p className="text-muted-foreground text-xs font-semibold uppercase">
                      Clave Unidad
                    </p>
                    <p className="mt-1">{concepto.claveUnidad}</p>
                  </div>

                  <div>
                    <p className="text-muted-foreground text-xs font-semibold uppercase">
                      Valor Unitario
                    </p>
                    <p className="mt-1 font-medium">
                      {formatCurrency(concepto.valorUnitario)}
                    </p>
                  </div>

                  <div>
                    <p className="text-muted-foreground text-xs font-semibold uppercase">
                      Descuento
                    </p>
                    <p className="mt-1 font-medium">
                      {formatCurrency(concepto.descuento ?? 0)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-muted-foreground text-xs font-semibold uppercase">
                      Importe
                    </p>
                    <p className="mt-1 text-lg font-bold">
                      {formatCurrency(concepto.importe)}
                    </p>
                  </div>
                </div>

                {concepto.objetoImp && (
                  <p className="text-muted-foreground mt-3 text-xs">
                    Objeto Impuesto: {concepto.objetoImp}
                  </p>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Totales e Impuestos */}
      <div className="grid gap-6">
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Resumen de Pago</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-3">
                <span className="text-secondary-foreground">Subtotal</span>
                <span className="font-semibold">
                  {formatCurrency(invoiceData.subTotal)}
                </span>
              </div>

              <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-3">
                <span className="text-secondary-foreground">Descuento</span>
                <span className="font-semibold">
                  {formatCurrency(invoiceData.descuento ?? 0)}
                </span>
              </div>

              <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-3">
                <span className="text-secondary-foreground">
                  Impuestos Trasladados
                </span>
                <span className="font-semibold">
                  +
                  {formatCurrency(
                    invoiceData.impuestos?.totalImpuestosTrasladados ?? 0,
                  )}
                </span>
              </div>

              <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-3">
                <span className="text-secondary-foreground">
                  Impuestos Retenidos
                </span>
                <span className="font-semibold">
                  -
                  {formatCurrency(
                    invoiceData.impuestos?.totalImpuestosRetenidos ?? 0,
                  )}
                </span>
              </div>

              {Number(invoiceData.tipoCambio ?? 0) > 0 && (
                <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-3">
                  <span className="text-secondary-foreground">
                    Tipo de Cambio
                  </span>
                  <span className="font-semibold">
                    {invoiceData.tipoCambio}
                  </span>
                </div>
              )}

              <div className="mt-4 flex items-center justify-between rounded-lg border px-4 py-4">
                <span className="text-primary font-bold">Total a Pagar</span>
                <span className="text-2xl font-bold text-blue-500 dark:text-blue-300">
                  {formatCurrency(invoiceData.total)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {conciliationData ? (
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">
              Información de Conciliación
            </CardTitle>
          </CardHeader>

          <CardContent className="border-border/50 bg-pp-bg border-t pt-0">
            <div>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Número de Factura
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData.DocSAP}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Cliente SAP
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData.NumClienteSAP}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Documento FI
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData.DocContable}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Organización de Ventas
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData.VKORG} - {conciliationData.Base}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Canal de Distribución
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData.VTWEG} - {conciliationData.Circuito}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Documento de Anulación
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData.DocAnulacionSAP || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Fecha de Anulación
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {formatDate(conciliationData.FechaAnulacionSAP) || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Cuenta de Mayor
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData.CuentaMayor || "N/A"}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="mb-4 flex items-center gap-2 font-semibold">
                  <div className="h-6 w-1 rounded-full bg-emerald-500" />
                  Materiales SAP
                </h4>

                {sapMaterials.map((material, idx: number) => (
                  <div
                    key={idx}
                    className="border-border/50 bg-pp-bg-alt/80 rounded-lg border p-4 transition-colors"
                  >
                    <div className="mb-3 flex items-start justify-between">
                      <div className="flex-1">
                        <h4 className="font-semibold">Material #{idx + 1}</h4>
                        <p className="text-muted-foreground mt-1 text-xs">
                          Clave: {material.IDRegistroConcepto}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-5">
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold uppercase">
                          Descripcion
                        </p>
                        <p className="mt-1 font-medium">
                          {material.Descripcion}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold uppercase">
                          Material SAP
                        </p>
                        <p className="mt-1">{material.MaterialSAP}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold uppercase">
                          Viaje SAP
                        </p>
                        <p className="mt-1">{material.IDViaje}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold uppercase">
                          Pedido SAP
                        </p>
                        <p className="mt-1">{material.PedidoSAP}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <SapConciliationCard
          primera={primeraConciliacionRecibidos}
          segunda={segundaConciliacionRecibidos}
          proveedorTexto={invoiceData?.receptor?.nombre ?? null}
        />
      )}

      {/* Sección Técnica - Expandible */}
      <Card className="border-border/50 bg-pp-bg shadow-sm">
        <button
          onClick={() => toggleSection("technical")}
          className="w-full"
          type="button"
        >
          <CardHeader className="cursor-pointer pb-3 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-5 w-5" />
                Información Técnica y Certificados
              </CardTitle>
              <ChevronDown
                className={`h-5 w-5 transition-transform ${
                  expandedSections.technical ? "rotate-180" : ""
                }`}
              />
            </div>
          </CardHeader>
        </button>

        {expandedSections.technical && (
          <CardContent className="border-border/50 bg-pp-bg border-t pt-0">
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {/* Certificado del Emisor */}
              <div className="space-y-4">
                <div>
                  <h4 className="mb-3 font-semibold">Certificado Emisor</h4>
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      No. Certificado
                    </p>
                    <p className="mt-1 text-xs break-all">
                      {invoiceData.noCertificado}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Sello Digital CFD
                  </p>
                  <div className="dark:bg-pp-bg-alt/80 mt-2 max-h-24 overflow-y-auto rounded-lg bg-slate-50 p-3">
                    <p className="text-secondary-foreground text-xs break-all">
                      {invoiceData.sello}
                    </p>
                  </div>
                </div>
              </div>

              {/* Certificado SAT */}
              <div className="space-y-4">
                <div>
                  <h4 className="mb-3 font-semibold">Certificado SAT</h4>
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      No. Certificado SAT
                    </p>
                    <p className="mt-1 text-xs break-all">
                      {invoiceData.complemento?.timbreFiscalDigital
                        ?.noCertificadoSAT ?? "—"}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    RFC Proveedor Certificación
                  </p>
                  <p className="mt-1 text-xs">
                    {invoiceData.complemento?.timbreFiscalDigital
                      ?.rfcProvCertif ?? "—"}
                  </p>
                </div>
              </div>
            </div>

            {/* Sellos Digitales */}
            <div className="border-border/50 bg-pp-bg mt-6 border-t pt-6">
              <h4 className="mb-4 font-semibold">Sellos Digitales</h4>
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
                    Sello CFD
                  </p>
                  <div className="dark:bg-pp-bg-alt/80 max-h-28 overflow-y-auto rounded-lg bg-slate-50 p-3">
                    <p className="text-secondary-foreground text-xs break-all">
                      {invoiceData.complemento?.timbreFiscalDigital?.selloCFD ??
                        "—"}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
                    Sello SAT
                  </p>
                  <div className="dark:bg-pp-bg-alt/80 max-h-28 overflow-y-auto rounded-lg bg-slate-50 p-3">
                    <p className="text-secondary-foreground text-xs break-all">
                      {invoiceData.complemento?.timbreFiscalDigital?.selloSAT ??
                        "—"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Versión TFD */}
            <div className="border-border/50 bg-pp-bg mt-6 border-t pt-6">
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Versión Timbre Fiscal Digital
              </p>
              <p className="mt-1 text-sm font-medium">
                {invoiceData.complemento?.timbreFiscalDigital?.version ?? "—"}
              </p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
};
