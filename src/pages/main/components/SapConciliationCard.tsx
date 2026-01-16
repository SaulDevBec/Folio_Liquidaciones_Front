import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { AlertCircle, CheckCircle, Info } from "lucide-react";
import type {
  PrimeraConciliacionRecibidos,
  SegundaConciliacionRecibido,
} from "@/interfaces/InvoiceDetail";

type Props = {
  primera?: PrimeraConciliacionRecibidos;
  segunda?: SegundaConciliacionRecibido[];
  className?: string;
  proveedorTexto?: string | null;
};

const normalizeCurrencyCode = (waers?: string) => (waers ?? "").trim() || "MXN";

const formatCurrency = (value: number, currency: string) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const formatDateTime = (iso?: string | null) => {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("es-MX", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return String(iso);
  }
};

const formatDateOnly = (iso?: string | null) => {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(iso));
  } catch {
    return String(iso);
  }
};

const estatusBadgeClass = (estatusTexto?: string) => {
  const v = (estatusTexto ?? "").trim().toLowerCase();

  if (v === "pagada") {
    return "border-emerald-200 bg-emerald-500/10 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-500/15 dark:text-emerald-300";
  }
  if (v === "parcialmente pagada") {
    return "border-amber-200 bg-amber-500/10 text-amber-700 dark:border-amber-900/40 dark:bg-amber-500/15 dark:text-amber-300";
  }
  if (v === "pendiente de pago") {
    return "border-red-200 bg-red-500/10 text-red-700 dark:border-red-900/40 dark:bg-red-500/15 dark:text-red-300";
  }
  return "border-slate-200 bg-slate-500/10 text-slate-700 dark:border-slate-700/60 dark:bg-slate-500/10 dark:text-slate-300";
};

const infoToneBySapStatus = (estatusSap?: string) => {
  const v = (estatusSap ?? "").trim().toUpperCase();

  if (v === "PAGADA") {
    return {
      wrap: "border-l-4 border-emerald-600 bg-emerald-100/70 dark:border-emerald-500 dark:bg-emerald-500/10",
      title: "text-emerald-900 dark:text-emerald-200",
      text: "text-emerald-800 dark:text-emerald-200/90",
      meta: "text-emerald-700 dark:text-emerald-300/80",
      icon: (
        <CheckCircle className="mt-0.5 h-5 w-5 text-emerald-600 dark:text-emerald-400" />
      ),
    };
  }
  if (v === "PARCIAL") {
    return {
      wrap: "border-l-4 border-amber-600 bg-amber-100/70 dark:border-amber-500 dark:bg-amber-500/10",
      title: "text-amber-900 dark:text-amber-200",
      text: "text-amber-800 dark:text-amber-200/90",
      meta: "text-amber-700 dark:text-amber-300/80",
      icon: (
        <AlertCircle className="mt-0.5 h-5 w-5 text-amber-600 dark:text-amber-400" />
      ),
    };
  }
  if (v === "PENDIENTE") {
    return {
      wrap: "border-l-4 border-red-600 bg-red-100/70 dark:border-red-500 dark:bg-red-500/10",
      title: "text-red-900 dark:text-red-200",
      text: "text-red-800 dark:text-red-200/90",
      meta: "text-red-700 dark:text-red-300/80",
      icon: (
        <AlertCircle className="mt-0.5 h-5 w-5 text-red-600 dark:text-red-400" />
      ),
    };
  }

  return {
    wrap: "border-l-4 border-blue-600 bg-blue-100/70 dark:border-blue-500 dark:bg-blue-500/10",
    title: "text-blue-900 dark:text-blue-200",
    text: "text-blue-800 dark:text-blue-200/90",
    meta: "text-blue-700 dark:text-blue-300/80",
    icon: <Info className="mt-0.5 h-5 w-5 text-blue-600 dark:text-blue-400" />,
  };
};

const tipoPagoBadgeClass = (tipo?: string) => {
  const v = (tipo ?? "").trim().toUpperCase();

  if (v === "ANTICIPO") {
    return "border-indigo-200 bg-indigo-500/10 text-indigo-700 dark:border-indigo-900/40 dark:bg-indigo-500/15 dark:text-indigo-300";
  }
  if (v === "REMANENTE") {
    return "border-amber-200 bg-amber-500/10 text-amber-700 dark:border-amber-900/40 dark:bg-amber-500/15 dark:text-amber-300";
  }
  if (v === "PAGO_UNICO") {
    return "border-emerald-200 bg-emerald-500/10 text-emerald-700 dark:border-emerald-900/40 dark:bg-emerald-500/15 dark:text-emerald-300";
  }
  return "border-slate-200 bg-slate-500/10 text-slate-700 dark:border-slate-700/60 dark:bg-slate-500/10 dark:text-slate-300";
};

export function SapConciliationCard({
  primera,
  segunda = [],
  className,
  proveedorTexto,
}: Props) {
  if (!primera) {
    return (
      <Card
        className={cn(
          "pt-0 shadow-sm",
          "border-2 border-blue-200 bg-blue-50/30",
          "dark:border-blue-900/50 dark:bg-blue-950/20",
          className,
        )}
      >
        <CardHeader
          className={cn(
            "flex flex-col space-y-1.5 border-b p-6",
            "border-blue-200 bg-blue-50",
            "dark:border-blue-900/50 dark:bg-blue-950/30",
          )}
        >
          <CardTitle className="flex items-center gap-2 text-xl font-semibold tracking-tight">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 dark:bg-blue-500">
              <span className="text-sm font-bold text-white">SAP</span>
            </div>
            Conciliación SAP (RECIBIDOS)
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="border-border bg-card rounded-lg border p-4">
            <p className="text-muted-foreground text-sm">
              La factura aún no ha sido conciliada contra SAP (sin información
              disponible).
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currency = normalizeCurrencyCode(primera.Moneda);
  const pagosCount = segunda.length;

  const totalAplicado = segunda.reduce(
    (sum, p) => sum + (Number(p.MONTO_APLICADO) || 0),
    0,
  );

  const infoTone = infoToneBySapStatus(primera.ESTATUS_PAGO_SAP);

  return (
    <Card
      className={cn(
        "pt-0 shadow-sm",
        "border-2 border-blue-200 bg-blue-50/30",
        "dark:border-blue-900/50 dark:bg-blue-950/20",
        className,
      )}
    >
      <CardHeader
        className={cn(
          "flex flex-col space-y-1.5 border-b p-6",
          "border-blue-200 bg-blue-50",
          "dark:border-blue-900/50 dark:bg-blue-950/30",
        )}
      >
        <CardTitle className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 dark:bg-blue-500">
            <span className="text-sm font-bold text-white">SAP</span>
          </div>
          Conciliación SAP (RECIBIDOS)
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="border-border bg-card rounded-lg border p-4">
          <h3 className="text-muted-foreground mb-4 text-sm font-semibold uppercase">
            Identificación del Documento
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-muted-foreground mb-1 text-xs">
                Pedido de compra
              </p>
              <p className="font-mono text-lg font-semibold">
                {primera.EBELN || "—"}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground mb-1 text-xs">Proveedor</p>
              <p className="font-mono text-lg font-semibold">
                {primera.LIFNR || "—"}
                {proveedorTexto ? ` — ${proveedorTexto}` : ""}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground mb-1 text-xs">Sociedad</p>
              <p className="font-mono text-lg font-semibold">
                {primera.BUKRS || "—"}
              </p>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-muted-foreground mb-1 text-xs">Moneda</p>
              <p className="font-semibold">{currency}</p>
            </div>

            <div>
              <p className="text-muted-foreground mb-1 text-xs">
                Factura logística (MIRO)
              </p>
              <p className="font-semibold">
                {primera.MIRO_BELNR && primera.MIRO_GJAHR
                  ? `${primera.MIRO_BELNR} / ${primera.MIRO_GJAHR}`
                  : "—"}
              </p>
            </div>

            <div>
              <p className="text-muted-foreground mb-1 text-xs">
                Factura contable (FI)
              </p>
              <p className="font-semibold">
                {primera.FI_BELNR && primera.FI_GJAHR
                  ? `${primera.FI_BELNR} / ${primera.FI_GJAHR}`
                  : "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="border-border bg-card rounded-lg border p-4">
          <h3 className="text-muted-foreground mb-4 text-sm font-semibold uppercase">
            Resumen Financiero
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="bg-muted/40 rounded-lg p-4">
              <p className="text-muted-foreground mb-1 text-xs">
                Importe total de la factura
              </p>
              <p className="text-2xl font-bold">
                {formatCurrency(primera.IMPORTE_FACTURA || 0, currency)}
              </p>
            </div>

            <div className="rounded-lg border border-emerald-200 bg-emerald-500/10 p-4 dark:border-emerald-900/40 dark:bg-emerald-500/10">
              <p className="mb-1 text-xs text-emerald-700 dark:text-emerald-300">
                Importe pagado a la fecha
              </p>
              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                {formatCurrency(primera.IMPORTE_PAGADO || 0, currency)}
              </p>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-500/10 p-4 dark:border-amber-900/40 dark:bg-amber-500/10">
              <p className="mb-1 text-xs text-amber-700 dark:text-amber-300">
                Saldo pendiente de pago
              </p>
              <p className="text-2xl font-bold text-amber-700 dark:text-amber-300">
                {formatCurrency(primera.SALDO_PENDIENTE || 0, currency)}
              </p>
            </div>

            <div className="rounded-lg border border-blue-200 bg-blue-500/10 p-4 dark:border-blue-900/50 dark:bg-blue-500/10">
              <p className="mb-1 text-xs text-blue-700 dark:text-blue-300">
                Estatus de pago en SAP
              </p>
              <Badge
                className={cn(
                  "border",
                  estatusBadgeClass(primera.EstatusPagoTexto),
                )}
              >
                {primera.EstatusPagoTexto || "Sin información de pago"}
              </Badge>
            </div>
          </div>
        </div>

        <div className={cn("rounded-r-lg p-4", infoTone.wrap)}>
          <div className="flex gap-3">
            <div className="flex-shrink-0">{infoTone.icon}</div>

            <div>
              <p className={cn("text-sm font-medium", infoTone.title)}>
                Información del estatus
              </p>

              <p className={cn("mt-1 text-sm", infoTone.text)}>
                {primera.MensajeInformativo || "—"}
              </p>

              <div className={cn("mt-2 text-xs", infoTone.meta)}>
                <span className="font-semibold">Última conciliación:</span>{" "}
                {formatDateTime(primera.FechaConciliacion || null)}
              </div>
            </div>
          </div>
        </div>

        <div className="border-border bg-card overflow-hidden rounded-lg border">
          <div className="border-border bg-muted/40 border-b px-4 py-3">
            <h3 className="text-sm font-semibold uppercase">
              Pagos Registrados en SAP ({pagosCount})
            </h3>
          </div>

          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow>
                <TableHead className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wider uppercase">
                  Tipo de pago
                </TableHead>
                <TableHead className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wider uppercase">
                  Documento de pago SAP
                </TableHead>
                <TableHead className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wider uppercase">
                  Clase de documento
                </TableHead>
                <TableHead className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wider uppercase">
                  Fecha de pago
                </TableHead>
                <TableHead className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold tracking-wider uppercase">
                  Fecha contable
                </TableHead>
                <TableHead className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold tracking-wider uppercase">
                  Importe aplicado
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody className="[&>tr]:border-border [&>tr]:border-b">
              {segunda.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="text-muted-foreground px-4 py-6 text-center text-sm"
                  >
                    No hay pagos registrados para la última conciliación.
                  </TableCell>
                </TableRow>
              ) : (
                segunda.map((p) => {
                  const key = `${p.PAGO_BELNR ?? "?"}-${p.PAGO_GJAHR ?? "?"}-${p.TIPO_PAGO ?? "?"}-${p.OrdenTipoPago ?? 0}`;
                  const rowCurrency =
                    normalizeCurrencyCode(p.WAERS) || currency;

                  return (
                    <TableRow
                      key={key}
                      className="hover:bg-muted/40 transition-colors"
                    >
                      <TableCell className="px-4 py-3">
                        <Badge
                          className={cn(
                            "border",
                            tipoPagoBadgeClass(p.TIPO_PAGO),
                          )}
                        >
                          {p.TipoPagoTexto || p.TIPO_PAGO || "Pago"}
                        </Badge>
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        {p.DocumentoPagoTexto || "—"}
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        {p.BLART || "—"}
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        {formatDateOnly(p.FechaPago || null)}
                      </TableCell>

                      <TableCell className="px-4 py-3">
                        {formatDateOnly(p.FechaContable || null)}
                      </TableCell>

                      <TableCell className="px-4 py-3 text-right">
                        <span className="text-sm font-semibold">
                          {formatCurrency(p.MONTO_APLICADO || 0, rowCurrency)}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>

            <TableFooter className="bg-muted/40 border-border border-t-2">
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="px-4 py-3 text-right text-sm font-semibold uppercase"
                >
                  Total Aplicado:
                </TableCell>
                <TableCell className="px-4 py-3 text-right">
                  <span className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                    {formatCurrency(totalAplicado, currency)}
                  </span>
                </TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
