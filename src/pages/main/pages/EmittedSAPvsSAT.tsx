import { TableLiquidaciones } from "../components/TableLiquidaciones.tsx";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  FileText,
  Receipt,
} from "lucide-react";
import { useGetDashboardFirstSection } from "@/hooks/dashboardQueries";
import { LoadingSkeleton } from "@/pages/main/components/LoadingSkeleton"; // Tipos para las tarjetas
import { TableSAPvSATInvoice } from "../components/TableSAPvSATInvoice";

// Tipos para las tarjetas
type MetricType =
  | "ingreso-count"
  | "ingreso-total"
  | "egreso-total"
  | "vigentes-count";
type Tendencia = "AUMENTO" | "DISMINUCION" | "IGUAL";

interface MetricCard {
  id: MetricType;
  label: string;
  subtitle: string;
  current: number;
  percentage: number;
  tendencia: Tendencia;
  isCurrency?: boolean;
  icon: "file" | "receipt";
}

// Helpers
const formatNumber = (value: number, isCurrency?: boolean) => {
  if (isCurrency) {
    return value.toLocaleString("es-MX", {
      style: "currency",
      currency: "MXN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }
  return value.toLocaleString("es-MX");
};

const getBadgeStyles = (tendencia: Tendencia, data: MetricCard) => {
  switch (tendencia) {
    case "AUMENTO":
      if (data.id.includes("egreso")) {
        return {
          classes:
            "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
          icon: (
            <ChevronUp className="mr-1 h-4 w-4 stroke-red-800 dark:stroke-red-400" />
          ),
        };
      } else {
        return {
          classes:
            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
          icon: (
            <ChevronUp className="mr-1 h-4 w-4 stroke-green-800 dark:stroke-green-400" />
          ),
        };
      }
    case "DISMINUCION":
      if (data.id.includes("egreso")) {
        return {
          classes:
            "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
          icon: (
            <ChevronUp className="mr-1 h-4 w-4 stroke-green-800 dark:stroke-green-400" />
          ),
        };
      } else {
        return {
          classes:
            "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
          icon: (
            <ChevronDown className="mr-1 h-4 w-4 stroke-red-800 dark:stroke-red-400" />
          ),
        };
      }
    case "IGUAL":
    default:
      return {
        classes:
          "bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700",
        icon: (
          <ChevronsUpDown className="mr-1 h-4 w-4 stroke-slate-700 dark:stroke-slate-300" />
        ),
      };
  }
};

export const EmittedSAPvsSAT = () => {
  const { data, isLoading, isError, error } =
    useGetDashboardFirstSection("PRD");

  // Si aún no tienes tipado fuerte del backend, puedes usar "any" aquí
  const kpi = data?.data;

  // Mapear respuesta de API -> 4 métricas
  const metrics: MetricCard[] = kpi
    ? [
        {
          id: "ingreso-count",
          label: "Comprobantes de tipo ingreso",
          subtitle: "Ingresos del mes",
          current: kpi.comprobantesIngresoActual ?? 0,
          percentage: kpi.porcentajeVariacionIngresoCantidad ?? 0,
          tendencia: (kpi.tendenciaIngresoCantidad as Tendencia) ?? "IGUAL",
          icon: "file",
        },
        {
          id: "ingreso-total",
          label: "Total de ingresos",
          subtitle: "Total de ingresos del mes",
          current: kpi.montoIngresoActual ?? 0,
          percentage: kpi.porcentajeVariacionIngresoMonto ?? 0,
          tendencia: (kpi.tendenciaIngresoMonto as Tendencia) ?? "IGUAL",
          isCurrency: true,
          icon: "receipt",
        },
        {
          id: "egreso-total",
          label: "Total de egresos",
          subtitle: "Total de egresos del mes",
          current: kpi.montoEgresoActual ?? 0,
          percentage: kpi.porcentajeVariacionEgresoMonto ?? 0,
          tendencia: (kpi.tendenciaEgresoMonto as Tendencia) ?? "IGUAL",
          isCurrency: true,
          icon: "receipt",
        },
        {
          id: "vigentes-count",
          label: "Total Comprobantes",
          subtitle: "Comprobantes del mes",
          current: kpi.conteoMesActual ?? 0,
          percentage: kpi.porcentajeVariacion ?? 0,
          tendencia: (kpi.tendencia as Tendencia) ?? "IGUAL",
          icon: "file",
        },
      ]
    : [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-2 lg:grid-cols-2 xl:grid-cols-4">
          {/* skeleton simple para las 4 cards */}
          {Array.from({ length: 4 }).map((_, i) => (
            <Card
              key={i}
              className="bg-pp-bg h-28 animate-pulse rounded-sm shadow-sm"
            >
              <CardContent className="h-full" />
            </Card>
          ))}
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-red-500">
          Error al cargar los indicadores: {error.message}
        </p>
        <TableSATvSAPInvoice tipoFactura={"EMITIDOS"} />
      </div>
    );
  }

  return (
    <div className="space-y-6 p-2">
      <div className="space-y-2">
        <h1 className="text-foreground text-3xl font-bold tracking-tight">
          Dashboard Emitidos (SAP vs SAT)
        </h1>
        <p className="text-muted-foreground">Monitoreo de facturas emitidas</p>
      </div>
      <div className="grid grid-cols-12 gap-4 lg:gap-6 xl:gap-8">
        <div className="col-span-12">
          <div className="mb-4 grid gap-2 lg:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => {
              const { classes, icon } = getBadgeStyles(
                metric.tendencia,
                metric,
              );
              const IconComponent = metric.icon === "file" ? FileText : Receipt;

              const iconBgClass = metric.id.includes("egreso")
                ? "bg-red-100/70 dark:bg-[#402b2b]"
                : metric.icon === "receipt"
                  ? "bg-green-100/70 dark:bg-emerald-500/50"
                  : "bg-blue-100/70 dark:bg-[#2b3545]";

              return (
                <Card
                  key={metric.id}
                  className="bg-pp-bg rounded-sm shadow-sm transition-transform duration-300 hover:-translate-y-2"
                >
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className={`${iconBgClass} shrink-0 rounded-sm p-2`}>
                        <IconComponent
                          className={`h-6 w-6 ${
                            metric.id.includes("egreso")
                              ? "stroke-red-600/70 dark:stroke-red-400"
                              : metric.icon === "receipt"
                                ? "stroke-green-600/70 dark:stroke-green-300"
                                : "stroke-red-600/70 dark:stroke-[#6691e7]"
                          }`}
                        />
                      </div>
                      <div className="ml-4 flex-1">
                        <p className="text-muted-foreground mb-4 text-sm font-normal uppercase">
                          {metric.label}
                        </p>
                        <div className="mb-4 flex items-center justify-between">
                          <h4 className="mb-0 text-xl font-medium">
                            {formatNumber(metric.current, metric.isCurrency)}
                          </h4>
                          <Badge
                            className={`${classes} flex items-center rounded-sm`}
                          >
                            {icon}
                            <span className="font-bold">
                              {metric.percentage.toFixed(2)} %
                            </span>
                          </Badge>
                        </div>
                        <p className="text-muted-foreground mb-0 text-sm">
                          {metric.subtitle}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
        <div className="col-span-12">
          <TableSAPvSATInvoice tipoFactura={"EMITIDOS"} />
        </div>
      </div>
    </div>
  );
};
