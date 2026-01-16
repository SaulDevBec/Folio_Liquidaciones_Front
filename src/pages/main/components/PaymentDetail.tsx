import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Banknote,
  CheckCircle,
  ChevronDown,
  DollarSign,
  Download,
  DownloadIcon,
  Package,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import React, { useEffect, useMemo, useState } from "react";
import type {
  ConciliationData,
  InvoiceDetail,
  PrimeraConciliacionRecibidos,
  SAPMaterials,
  SegundaConciliacionRecibido,
} from "@/interfaces/InvoiceDetail";
import { Spinner } from "@/components/ui/spinner.tsx";
import { useDownloadInvoice } from "@/hooks/invoiceQueries.ts";
import { CopyButton } from "@/pages/main/components/CopyButton.tsx";
import {
  metodoPagoMap,
  regimenFiscalMap,
  usoCFDIMap,
} from "@/utils/catalogosSAT.ts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.tsx";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog.tsx";
import {
  type ExportColumnId,
  exportPaymentRelatedDocsCustomXlsx,
  exportPaymentRelatedDocsQuickXlsx,
  RELATED_DOCS_ALL_COLUMNS,
  RELATED_DOCS_COLUMNS,
  RELATED_DOCS_DEFAULT_COLUMNS,
} from "@/utils/exportPaymentRelatedDocs.ts";
import { Checkbox } from "@/components/ui/checkbox.tsx";
import { Label } from "@/components/ui/label.tsx";
import { SapConciliationCard } from "@/pages/main/components/SapConciliationCard.tsx";

interface PaymentDetailProps {
  invoiceData: InvoiceDetail;
  conciliationData: ConciliationData;
  sapMaterials: SAPMaterials[];

  primeraConciliacionRecibidos?: PrimeraConciliacionRecibidos;
  segundaConciliacionRecibidos?: SegundaConciliacionRecibido[];
}

export function PaymentDetail({
  invoiceData,
  conciliationData,
  sapMaterials,
  primeraConciliacionRecibidos,
  segundaConciliacionRecibidos,
}: PaymentDetailProps) {
  const [expandedSections, setExpandedSections] = useState<{
    [key: string]: boolean;
  }>({
    technical: false,
    related: false,
  });

  const LS_KEY = "payments.relatedDocsExport.columns";

  const [isExportDialogOpen, setIsExportDialogOpen] = useState(false);
  const [rememberExportSelection, setRememberExportSelection] = useState(true);
  const [selectedColumns, setSelectedColumns] = useState<ExportColumnId[]>(
    RELATED_DOCS_DEFAULT_COLUMNS,
  );

  const { mutateAsync: downloadInvoice, isPending: isDownloadingInvoice } =
    useDownloadInvoice();

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: (invoiceData.moneda === "XXX" && "MXN") || "MXN",
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  };

  const handleDownloadInvoice = async (uuid: string) => {
    try {
      const response = await downloadInvoice({ env: "PRD", uuid });
      const { fileData, contentType, fileName } = response.data;

      if (fileData) {
        const link = document.createElement("a");
        // Asumiendo que fileData es base64
        link.href = `data:${contentType};base64,${fileData}`;
        link.download = fileName || `factura_${uuid}.pdf`; // Fallback nombre
        link.click();
      }
    } catch (err) {
      console.error("Error al descargar factura:", err);
      // Aquí podrías mostrar un toast de error
    }
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw) as { selectedColumns?: ExportColumnId[] };
      const saved = (parsed.selectedColumns ?? []).filter((c) =>
        RELATED_DOCS_ALL_COLUMNS.includes(c),
      );

      if (saved.length) {
        setSelectedColumns(saved);
        setRememberExportSelection(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const selectedSet = useMemo(
    () => new Set(selectedColumns),
    [selectedColumns],
  );

  const toggleColumn = (id: ExportColumnId) => {
    setSelectedColumns((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      return [...prev, id];
    });
  };

  const applyPresetStandard = () =>
    setSelectedColumns(RELATED_DOCS_DEFAULT_COLUMNS);
  const applyPresetAll = () => setSelectedColumns(RELATED_DOCS_ALL_COLUMNS);

  const saveSelectionIfNeeded = (cols: ExportColumnId[]) => {
    if (!rememberExportSelection) {
      localStorage.removeItem(LS_KEY);
      setRememberExportSelection(false);
      return;
    }
    localStorage.setItem(LS_KEY, JSON.stringify({ selectedColumns: cols }));
  };

  const handleQuickExportRelatedDocs = () => {
    exportPaymentRelatedDocsQuickXlsx(invoiceData);
  };

  const handleOpenCustomExport = () => {
    if (!rememberExportSelection) {
      applyPresetStandard();
    }
    setIsExportDialogOpen(true);
  };

  const handleConfirmCustomExport = () => {
    saveSelectionIfNeeded(selectedColumns);
    exportPaymentRelatedDocsCustomXlsx(invoiceData, selectedColumns);
    setIsExportDialogOpen(false);
  };

  const pagos = invoiceData.complemento?.pagos || { pago: [] };
  const totales = pagos.totales || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-border/50 bg-pp-bg rounded-xl border p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 p-3">
              <Banknote className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">
                {invoiceData.serie}-{invoiceData.folio}
              </h1>
              <p className="text-muted-foreground mt-1 text-sm">
                Comprobante de Pago v{invoiceData.version}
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
              {invoiceData.tipoDeComprobante === "P"
                ? "Pago"
                : invoiceData.tipoDeComprobante}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
              Lugar Expedición
            </p>
            <p className="mt-1 text-sm font-medium">
              {invoiceData.lugarExpedicion}
            </p>
          </div>
        </div>
      </div>

      {/* Emisor y Receptor */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Emisor */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="h-6 w-1 rounded-full bg-blue-500"></div>
              Emisor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Nombre
              </p>
              <p className="mt-1 text-sm font-medium">
                {invoiceData.emisor.nombre}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                RFC
              </p>
              <p className="mt-1 text-sm">{invoiceData.emisor.rfc}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Régimen Fiscal
              </p>
              <p className="mt-1 text-sm">
                {invoiceData.emisor.regimenFiscal} -{" "}
                {regimenFiscalMap[invoiceData.emisor.regimenFiscal || ""]}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Receptor */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="h-6 w-1 rounded-full bg-emerald-500"></div>
              Receptor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Nombre
              </p>
              <p className="mt-1 text-sm font-medium">
                {invoiceData.receptor.nombre}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                RFC
              </p>
              <p className="mt-1 text-sm">{invoiceData.receptor.rfc}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Código Postal
              </p>
              <p className="mt-1 text-sm">
                {invoiceData.receptor.domicilioFiscalReceptor}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Régimen Fiscal
              </p>
              <p className="mt-1 text-sm">
                {invoiceData.receptor.regimenFiscalReceptor} -{" "}
                {
                  regimenFiscalMap[
                    invoiceData.receptor?.regimenFiscalReceptor || ""
                  ]
                }
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Uso CFDI
              </p>
              <p className="mt-1 text-sm">
                {invoiceData.receptor.usoCFDI} -{" "}
                {usoCFDIMap[invoiceData.receptor?.usoCFDI || ""]}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-pp-bg shadow-sm md:col-span-2 lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Información de Timbrado</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                UUID
              </p>
              <div className="mt-2 flex items-center gap-2">
                <p className="truncate text-xs">
                  {invoiceData.complemento.timbreFiscalDigital.uuid}
                </p>
                <CopyButton
                  textToCopy={invoiceData.complemento.timbreFiscalDigital.uuid}
                />
              </div>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Fecha Timbrado
              </p>
              <p className="mt-1 text-sm font-medium">
                {formatDate(
                  invoiceData.complemento.timbreFiscalDigital.fechaTimbrado,
                )}
              </p>
            </div>
            <Button
              disabled={isDownloadingInvoice}
              className="mt-4 w-full"
              size="sm"
              onClick={() =>
                handleDownloadInvoice(
                  invoiceData.complemento.timbreFiscalDigital.uuid,
                )
              }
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

      {/* Totales de Pago - Sección Principal */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Montos Total Pagos */}
        <Card className="border-emerald-200 bg-emerald-500/10 text-emerald-700 shadow-sm dark:border-emerald-800 dark:text-emerald-400">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base text-emerald-900 dark:text-emerald-500">
              <DollarSign className="h-5 w-5 text-emerald-600" />
              Total de Pagos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-2 text-3xl font-bold text-emerald-600">
              {formatCurrency(totales.montoTotalPagos || 0)}
            </p>
            <p className="text-xs text-emerald-700">Monto total pagado</p>
          </CardContent>
        </Card>

        {/* Resumen de Impuestos */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Resumen de Impuestos</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-2">
              <span className="text-secondary-foreground text-sm">
                Retención IVA
              </span>
              <span className="font-semibold text-red-600 dark:text-red-400">
                -{formatCurrency(totales.totalRetencionesIVA || 0)}
              </span>
            </div>
            <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-2">
              <span className="text-secondary-foreground text-sm">
                Retención ISR
              </span>
              <span className="font-semibold text-red-600 dark:text-red-400">
                -{formatCurrency(totales.totalRetencionesISR || 0)}
              </span>
            </div>
            <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-2">
              <span className="text-secondary-foreground text-sm">
                Retención IEPS
              </span>
              <span className="font-semibold text-red-600 dark:text-red-400">
                -{formatCurrency(totales.totalRetencionesIEPS || 0)}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Traslados de Impuestos */}
      {conciliationData ? (
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Traslados de Impuestos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-3">
                <span className="text-secondary-foreground">Base IVA 16%</span>
                <span className="font-semibold">
                  {formatCurrency(totales.totalTrasladosBaseIVA16 || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border px-4 py-3">
                <span className="font-semibold">Traslado IVA 16%</span>
                <span className="font-bold text-blue-500 dark:text-blue-300">
                  {formatCurrency(totales.totalTrasladosImpuestoIVA16 || 0)}
                </span>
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

      {/* Detalles del Pago */}
      <Card className="border-border/50 bg-pp-bg shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Detalles del Pago</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pagos.pago &&
              pagos.pago.map((pago: any, idx: number) => (
                <div
                  key={idx}
                  className="border-border/50 bg-pp-bg rounded-lg border p-4"
                >
                  <div className="border-border/50 bg-pp-bg mb-4 grid grid-cols-2 gap-4 border-b pb-4 sm:grid-cols-3">
                    <div>
                      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                        Fecha Pago
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {formatDate(pago.fechaPago)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                        Forma de Pago
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {metodoPagoMap[pago.formaDePagoP || ""]}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                        Moneda
                      </p>
                      <p className="mt-1 text-sm font-medium">{pago.monedaP}</p>
                    </div>
                  </div>
                  <div className="mb-4">
                    <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
                      Monto Pagado
                    </p>
                    <p className="text-2xl font-bold text-emerald-600">
                      {formatCurrency(pago.monto)}
                    </p>
                  </div>
                  {pago.rfcEmisorCtaOrd && (
                    <div className="text-secondary-foreground mb-3 text-sm">
                      <p className="text-muted-foreground text-xs font-semibold uppercase">
                        RFC Emisor Cuenta Ordenante
                      </p>
                      <p className="mt-1">{pago.rfcEmisorCtaOrd}</p>
                    </div>
                  )}
                  {pago.ctaOrdenante && (
                    <div className="text-secondary-foreground mb-3 text-sm">
                      <p className="text-muted-foreground text-xs font-semibold uppercase">
                        Cuenta Ordenante
                      </p>
                      <p className="mt-1">{pago.ctaOrdenante}</p>
                    </div>
                  )}
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {conciliationData && (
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
                    {conciliationData?.DocSAP}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Cliente SAP
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData?.NumClienteSAP}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Documento FI
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData?.DocContable}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Organización de Ventas
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData?.VKORG} - {conciliationData?.Base}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Canal de Distribución
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData?.VTWEG} - {conciliationData?.Circuito}
                  </p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Documento de Anulación
                  </p>
                  <p className="mt-1 text-sm font-medium">
                    {conciliationData?.DocAnulacionSAP || "N/A"}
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
                  <div className="h-6 w-1 rounded-full bg-emerald-500"></div>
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
      )}

      {/* Documentos Relacionados - Expandible */}
      <Card className="border-border/50 bg-pp-bg shadow-sm">
        <button onClick={() => toggleSection("related")} className="w-full">
          <CardHeader className="cursor-pointer pb-3 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">
                Documentos Relacionados (
                {pagos.pago?.[0]?.doctoRelacionado?.length || 0})
              </CardTitle>
              <ChevronDown
                className={`h-5 w-5 transition-transform ${expandedSections.related ? "rotate-180" : ""}`}
              />
            </div>
          </CardHeader>
        </button>
        {expandedSections.related && (
          <CardContent className="border-border/50 bg-pp-bg custom-scrollbar h-[35rem] overflow-hidden overflow-y-scroll border-t pt-0">
            <div className="mt-4 flex flex-col space-y-4">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className="mb-4 w-fit flex-shrink-0">
                    <DownloadIcon className="mr-2 h-5 w-5" />
                    Exportar
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  <DropdownMenuItem onClick={handleQuickExportRelatedDocs}>
                    Exportar rápido (Estándar)
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleOpenCustomExport}>
                    Personalizar exportación…
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              <Dialog
                open={isExportDialogOpen}
                onOpenChange={setIsExportDialogOpen}
              >
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Personalizar exportación</DialogTitle>
                  </DialogHeader>

                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={applyPresetStandard}
                    >
                      Estándar
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={applyPresetAll}
                    >
                      Completo
                    </Button>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {RELATED_DOCS_COLUMNS.map((col) => (
                      <div key={col.id} className="flex items-center gap-2">
                        <Checkbox
                          id={`col-${col.id}`}
                          checked={selectedSet.has(col.id)}
                          onCheckedChange={() => toggleColumn(col.id)}
                        />
                        <Label htmlFor={`col-${col.id}`}>{col.label}</Label>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <Checkbox
                      id="remember-export-selection"
                      checked={rememberExportSelection}
                      onCheckedChange={(v) =>
                        setRememberExportSelection(Boolean(v))
                      }
                    />
                    <Label htmlFor="remember-export-selection">
                      Recordar esta selección
                    </Label>
                  </div>

                  <DialogFooter>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsExportDialogOpen(false)}
                    >
                      Cancelar
                    </Button>
                    <Button type="button" onClick={handleConfirmCustomExport}>
                      Exportar
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              {pagos.pago?.[0]?.doctoRelacionado?.map(
                (doc: any, idx: number) => (
                  <div
                    key={idx}
                    className="border-border/50 bg-pp-bg rounded-lg border p-4 transition-colors"
                  >
                    <div className="border-border/50 bg-pp-bg mb-4 grid grid-cols-1 gap-4 border-b pb-4 sm:grid-cols-2 md:grid-cols-3">
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          ID Documento
                        </p>
                        <p className="mt-1 text-xs break-all">
                          {doc.idDocumento}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          Serie
                        </p>
                        <p className="mt-1 text-sm font-medium">{doc.serie}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          Folio
                        </p>
                        <p className="mt-1 text-sm font-medium">{doc.folio}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          Moneda
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {doc.monedaDR}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          Equivalencia
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {doc.equivalenciaDR}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          No. Parcialidad
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {doc.numParcialidad}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          Saldo Anterior
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatCurrency(doc.impSaldoAnt)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          Monto Pagado
                        </p>
                        <p className="mt-1 text-sm font-bold text-emerald-600">
                          {formatCurrency(doc.impPagado)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                          Saldo Insoluto
                        </p>
                        <p className="mt-1 text-sm font-medium">
                          {formatCurrency(doc.impSaldoInsoluto)}
                        </p>
                      </div>
                    </div>
                  </div>
                ),
              )}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Conceptos */}
      <Card className="border-border/50 bg-pp-bg shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Package className="h-5 w-5" />
            Conceptos
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {invoiceData.conceptos &&
              invoiceData.conceptos.map((concepto: any, idx: number) => (
                <div
                  key={idx}
                  className="border-border/50 bg-pp-bg rounded-lg border p-4"
                >
                  <div className="mb-3 flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold">{concepto.descripcion}</h4>
                      <p className="text-muted-foreground mt-1 text-xs">
                        Clave: {concepto.claveProdServ}
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
                    <div>
                      <p className="text-muted-foreground text-xs font-semibold uppercase">
                        Cantidad
                      </p>
                      <p className="mt-1 font-medium">{concepto.cantidad}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground text-xs font-semibold uppercase">
                        Unidad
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
                    <div className="text-right">
                      <p className="text-muted-foreground text-xs font-semibold uppercase">
                        Importe
                      </p>
                      <p className="mt-1 text-lg font-bold">
                        {formatCurrency(concepto.importe)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Sección Técnica - Expandible */}
      <Card className="border-border/50 bg-pp-bg shadow-sm">
        <button onClick={() => toggleSection("technical")} className="w-full">
          <CardHeader className="cursor-pointer pb-3 transition-colors">
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-5 w-5" />
                Información Técnica y Certificados
              </CardTitle>
              <ChevronDown
                className={`h-5 w-5 transition-transform ${expandedSections.technical ? "rotate-180" : ""}`}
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
                      {
                        invoiceData.complemento.timbreFiscalDigital
                          .noCertificadoSAT
                      }
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    RFC Proveedor Certificación
                  </p>
                  <p className="mt-1 text-xs">
                    {invoiceData.complemento.timbreFiscalDigital.rfcProvCertif}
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
                      {invoiceData.complemento.timbreFiscalDigital.selloCFD}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
                    Sello SAT
                  </p>
                  <div className="dark:bg-pp-bg-alt/80 max-h-28 overflow-y-auto rounded-lg bg-slate-50 p-3">
                    <p className="text-secondary-foreground text-xs break-all">
                      {invoiceData.complemento.timbreFiscalDigital.selloSAT}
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
                {invoiceData.complemento.timbreFiscalDigital.version}
              </p>
            </div>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
