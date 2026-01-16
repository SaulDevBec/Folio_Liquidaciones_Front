import { TableLiquidaciones } from "../components/TableLiquidaciones.tsx";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChevronDown,
  ChevronsUpDown,
  ChevronUp,
  FileText,
  Cuboid,
  Receipt,
  ClipboardPen,
} from "lucide-react";
import { useGetDashboardFirstSection } from "@/hooks/dashboardQueries";
import { LoadingSkeleton } from "@/pages/main/components/LoadingSkeleton"; // Tipos para las tarjetas
import type { Totales } from "@/interfaces/Liquidacion.ts";
import { useEffect, useState } from "react";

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



export const CardsLiquidaciones = () => {
  const { data, isLoading, isError, error } =
    useGetDashboardFirstSection("PRD");

  // Si aún no tienes tipado fuerte del backend, puedes usar "any" aquí
  const kpi = data?.data;

  const [allTotales, setAllTotales] = useState<Totales>();

  const icons = {
    file: FileText,
    cuboid: Cuboid,
    clipBoard: ClipboardPen
  };


  // Mapear respuesta de API -> 4 métricas
  const metrics: MetricCard[] = kpi
    ? [
      {
        id: "ingreso-total",
        label: "Periodo de " + allTotales?.FechaIni + " Al " + allTotales?.FechaFin,
        subtitle: "",
        current: allTotales?.Base,
        percentage: kpi.porcentajeVariacionIngresoMonto ?? 0,
        tendencia: (kpi.tendenciaIngresoMonto as Tendencia) ?? "IGUAL",
        isCurrency: true,
        icon: "cuboid",
      },
      {
        id: "ingreso-count",
        label: "Total de folios",
        subtitle: "",
        current: allTotales?.Total ?? 0,
        percentage: kpi.porcentajeVariacionIngresoCantidad ?? 0,
        tendencia: (kpi.tendenciaIngresoCantidad as Tendencia) ?? "IGUAL",
        icon: "file",
      },
      {
        id: "ingreso-count",
        label: "Folios con liquidación",
        subtitle: "",
        current: allTotales?.TotalCL ?? 0,
        percentage: kpi.porcentajeVariacionIngresoCantidad ?? 0,
        tendencia: (kpi.tendenciaIngresoCantidad as Tendencia) ?? "IGUAL",
        icon: "clipBoard",
      },
      {
        id: "vigentes-count",
        label: "Folios con saldo a favor",
        subtitle: "",
        current: allTotales?.TotalP ?? 0,
        percentage: kpi.porcentajeVariacionEgresoMonto ?? 0,
        tendencia: (kpi.tendenciaEgresoMonto as Tendencia) ?? "IGUAL",
        isCurrency: true,
        icon: "receipt",
      },
      {
        id: "egreso-total",
        label: "Folios con saldo en contra",
        subtitle: "",
        current: allTotales?.TotalD ?? 0,
        percentage: kpi.porcentajeVariacion ?? 0,
        tendencia: (kpi.tendencia as Tendencia) ?? "IGUAL",
        icon: "receipt",
      },
    ]
    : [];

  const VISIBLE_CARDS = 4;
  const [currentIndex, setCurrentIndex] = useState(0);


  const maxIndex = Math.max(0, metrics.length - VISIBLE_CARDS);

  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < maxIndex;

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(prev - 1, 0));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(prev + 1, maxIndex));
  };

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
        
      </div>
    );
  }

  return (
    <div className="space-y-6 p-2">


      <div className="grid grid-cols-12 gap-4 lg:gap-6 xl:gap-8">
        <div
          className={`
      relative col-span-12
      ${hasPrev ? "pl-12" : "pl-0"}
      ${hasNext ? "pr-12" : "pr-0"}
    `}
        >
          {/* Flecha izquierda */}
          {hasPrev && (
            <button
              onClick={handlePrev}
              className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white p-2 shadow transition hover:scale-105"
            >
              ←
            </button>
          )}

          {/* Ventana */}
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-300 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * 25}%)`,
              }}
            >
              {metrics.map((metric) => {
                const IconComponent = icons[metric.icon] ?? Receipt;

                const iconBgClass = metric.id.includes("egreso")
                  ? "bg-red-100/70 dark:bg-[#402b2b]"
                  : metric.icon === "receipt"
                    ? "bg-green-100/70 dark:bg-emerald-500/50"
                    : "bg-blue-100/70 dark:bg-[#2b3545]";

                return (
                  <div
                    key={metric.id}
                    className="basis-1/4 shrink-0 px-2"
                  >
                    <Card className="bg-pp-bg rounded-sm shadow-sm transition-transform duration-300 hover:-translate-y-2">
                      <CardContent>
                        <p className="text-muted-foreground mb-4 text-sm uppercase">
                          {metric.label}
                        </p>

                        <div className="mb-4 flex items-center justify-between">
                          <h4 className="text-xl font-medium">
                            {metric.current}
                          </h4>

                          <div className={`${iconBgClass} rounded-sm p-2`}>
                            <IconComponent className={`h-6 w-6 ${
                            metric.id.includes("egreso")
                              ? "stroke-red-600/70 dark:stroke-red-400"
                              : metric.icon === "receipt"
                                ? "stroke-green-600/70 dark:stroke-green-300"
                                : "stroke-blue-600/70 dark:stroke-[#6691e7]"
                          }`} />
                          </div>
                        </div>

                        <p className="text-muted-foreground text-sm">
                          {metric.subtitle}
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Flecha derecha */}
          {hasNext && (
            <button
              onClick={handleNext}
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-white p-2 shadow transition hover:scale-105"
            >
              →
            </button>
          )}
        </div>
        <div className="col-span-12">
          <TableLiquidaciones tipoFactura={"EMITIDOS"} onTotales={setAllTotales} />
        </div>
      </div>
    </div>
  );
};
