import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle,
  ChevronDown,
  DollarSign,
  Download,
  FileText,
  Shield,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type {
  ConciliationData,
  InvoiceDetail,
  PayrollComplement,
  SAPMaterials,
} from "@/interfaces/InvoiceDetail";
import { useDownloadInvoice } from "@/hooks/invoiceQueries.ts";
import React, { useState } from "react";
import { CopyButton } from "@/pages/main/components/CopyButton.tsx";
import { Spinner } from "@/components/ui/spinner.tsx";
import { metodoPagoMap } from "@/utils/catalogosSAT";

type Props = {
  invoiceData: InvoiceDetail;
  conciliationData: ConciliationData;
  sapMaterials: SAPMaterials[];
  nomina: PayrollComplement;
};

export function PayrollDetail({
  invoiceData,
  nomina,
  conciliationData,
  sapMaterials,
}: Props) {
  const { mutateAsync: downloadInvoice, isPending: isDownloadingInvoice } =
    useDownloadInvoice();

  const [expandedSections, setExpandedSections] = useState<{
    [key: string]: boolean;
  }>({
    technical: false,
    payrollDetails: false,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: invoiceData.moneda || "MXN",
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
            <p className="mt-1 text-sm font-medium">Nómina</p>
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

      {/* Método de Pago y Forma de Pago */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Método de Pago</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {metodoPagoMap[invoiceData.metodoPago || ""]}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              Código: {invoiceData.metodoPago}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm">Forma de Pago</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg font-semibold">
              {metodoPagoMap[invoiceData.formaPago || ""]}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              Código: {invoiceData.formaPago || "N/A"}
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
      <div className="grid gap-6 md:grid-cols-2">
        {/* Emisor */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="h-6 w-1 rounded-full bg-blue-500"></div>
              Empresa Pagadora (Emisor)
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
              <p className="mt-1 font-mono text-sm">{invoiceData.emisor.rfc}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Régimen Fiscal
              </p>
              <p className="mt-1 text-sm">{invoiceData.emisor.regimenFiscal}</p>
            </div>
            {nomina?.emisor?.registroPatronal && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Registro Patronal
                </p>
                <p className="mt-1 font-mono text-sm">
                  {nomina.emisor.registroPatronal}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Receptor (Empleado) */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <div className="h-6 w-1 rounded-full bg-emerald-500"></div>
              Empleado (Receptor)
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
              <p className="mt-1 font-mono text-sm">
                {invoiceData.receptor.rfc}
              </p>
            </div>
            {nomina?.receptor?.curp && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  CURP
                </p>
                <p className="mt-1 font-mono text-sm">{nomina.receptor.curp}</p>
              </div>
            )}
            {nomina?.receptor?.numSeguridadSocial && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Número Seguridad Social
                </p>
                <p className="mt-1 font-mono text-sm">
                  {nomina.receptor.numSeguridadSocial}
                </p>
              </div>
            )}
            {nomina?.receptor?.numEmpleado && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Número Empleado
                </p>
                <p className="mt-1 text-sm font-medium">
                  {nomina.receptor.numEmpleado}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Información de Nómina */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5" />
              Datos de Puesto
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {nomina?.receptor?.departamento && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Departamento
                </p>
                <p className="mt-1 text-sm">{nomina.receptor.departamento}</p>
              </div>
            )}
            {nomina?.receptor?.puesto && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Puesto
                </p>
                <p className="mt-1 text-sm font-medium">
                  {nomina.receptor.puesto}
                </p>
              </div>
            )}
            {nomina?.receptor?.antigüedad && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Antigüedad
                </p>
                <p className="mt-1 text-sm">{nomina.receptor.antigüedad}</p>
              </div>
            )}
            {nomina?.receptor?.regimenFiscalReceptor && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Régimen Fiscal
                </p>
                <p className="mt-1 text-sm">
                  {nomina.receptor.regimenFiscalReceptor}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-5 w-5" />
              Fechas de Pago
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {nomina?.fechaPago && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Fecha de Pago
                </p>
                <p className="mt-1 text-sm font-medium">
                  {formatDate(nomina.fechaPago)}
                </p>
              </div>
            )}
            {nomina?.fechaInicialPago && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Fecha Inicial del Periodo
                </p>
                <p className="mt-1 text-sm">
                  {formatDate(nomina.fechaInicialPago)}
                </p>
              </div>
            )}
            {nomina?.fechaFinalPago && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Fecha Final del Periodo
                </p>
                <p className="mt-1 text-sm">
                  {formatDate(nomina.fechaFinalPago)}
                </p>
              </div>
            )}
            {nomina?.numDiasPagados && (
              <div>
                <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                  Días Pagados
                </p>
                <p className="mt-1 text-sm font-medium">
                  {nomina.numDiasPagados}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Conceptos de Nómina */}
      <Card className="border-border/50 bg-pp-bg shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Desglose de Pago</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {invoiceData.conceptos.map((concepto: any, idx: number) => (
              <div
                key={idx}
                className="border-border/50 bg-pp-bg rounded-lg border p-4 transition-colors"
              >
                <div className="mb-3 flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-semibold">{concepto.descripcion}</h4>
                    <p className="text-muted-foreground mt-1 text-xs">
                      Clave Producto/Servicio: {concepto.claveProdServ}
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
                      Clave Unidad
                    </p>
                    <p className="mt-1 font-mono">{concepto.claveUnidad}</p>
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

      {/* Percepciones y Deducciones */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Percepciones */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-5 w-5 text-green-600" />
              Percepciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-emerald-200 bg-emerald-500/10 p-4 text-emerald-700 dark:border-emerald-800 dark:text-emerald-500">
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Total Percepciones
              </p>
              <p className="mt-2 text-3xl font-bold">
                {formatCurrency(nomina?.totalPercepciones || 0)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Deducciones */}
        <Card className="border-border/50 bg-pp-bg shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <DollarSign className="h-5 w-5 text-red-600" />
              Deducciones
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="rounded-lg border border-red-200 bg-red-500/10 p-4 text-red-700 dark:border-red-900 dark:text-red-400">
              <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                Total Deducciones
              </p>
              <p className="mt-2 text-3xl font-bold">
                {formatCurrency(nomina?.totalDeducciones || 0)}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Resumen de Pago */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border-border/50 bg-pp-bg shadow-sm md:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Resumen de Pago</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-3">
                <span className="text-secondary-foreground">
                  Total Percepciones
                </span>
                <span className="font-semibold">
                  {formatCurrency(nomina?.totalPercepciones || 0)}
                </span>
              </div>
              <div className="border-border/50 bg-pp-bg flex items-center justify-between border-b py-3">
                <span className="text-secondary-foreground">
                  Total Deducciones
                </span>
                <span className="font-semibold">
                  -{formatCurrency(nomina?.totalDeducciones || 0)}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between rounded-lg border px-4 py-4">
                <span className="font-bold">Neto a Pagar</span>
                <span className="text-2xl font-bold text-blue-500 dark:text-blue-300">
                  {formatCurrency(
                    (nomina?.totalPercepciones || 0) -
                      (nomina?.totalDeducciones || 0),
                  )}
                </span>
              </div>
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
              <div className="space-y-4">
                <div>
                  <h4 className="mb-3 font-semibold">Certificado Emisor</h4>
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      No. Certificado
                    </p>
                    <p className="mt-1 font-mono text-xs break-all">
                      {invoiceData.noCertificado}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                    Sello Digital CFD
                  </p>
                  <div className="dark:bg-pp-bg-alt/80 mt-2 max-h-24 overflow-y-auto rounded-lg bg-slate-50 p-3">
                    <p className="text-secondary-foreground font-mono text-xs break-all">
                      {invoiceData.sello}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <h4 className="mb-3 font-semibold">Certificado SAT</h4>
                  <div>
                    <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
                      No. Certificado SAT
                    </p>
                    <p className="mt-1 font-mono text-xs break-all">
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
                  <p className="mt-1 font-mono text-xs">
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
                    <p className="text-secondary-foreground font-mono text-xs break-all">
                      {invoiceData.complemento.timbreFiscalDigital.selloCFD}
                    </p>
                  </div>
                </div>
                <div>
                  <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
                    Sello SAT
                  </p>
                  <div className="dark:bg-pp-bg-alt/80 max-h-28 overflow-y-auto rounded-lg bg-slate-50 p-3">
                    <p className="text-secondary-foreground font-mono text-xs break-all">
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
