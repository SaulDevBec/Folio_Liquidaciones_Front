import { UnsignedInvoiceTable } from "../components/UnsignedInvoiceTable.tsx";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  Building2,
  Clock,
  FileX,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useGetUnsignedInvoicesKpi } from "@/hooks/dashboardQueries.ts";

type TopBaseItem = {
  Base: string;
  Cantidad: number;
  PorcentajeDelTotal?: number;
};

const trophyByIndex = (index: number) => {
  if (index === 0) return { className: "text-yellow-500" };
  if (index === 1) return { className: "text-zinc-400" };
  if (index === 2) return { className: "text-amber-500" };
  return { className: "text-muted-foreground" };
};

type TopCircuitItem = {
  Circuito: string;
  Cantidad: number;
};

const trophyColorByIndex = (index: number) => {
  if (index === 0) return "text-yellow-500";
  if (index === 1) return "text-zinc-400";
  if (index === 2) return "text-amber-500";
  return "text-muted-foreground";
};

export const UnsignedInvoice = () => {
  const { data } = useGetUnsignedInvoicesKpi("PRD");
  return (
    <div className="space-y-6 p-2">
      <div className="space-y-2">
        <h1 className="text-foreground text-3xl font-bold tracking-tight">
          Dashboard Facturas Sin Timbrar
        </h1>
        <p className="text-muted-foreground">
          Monitoreo de facturas sin timbrar emitidas
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {/* Total Documentos Sin Timbrar */}
        <Card className="border-border bg-card transition-shadow hover:shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Documentos Sin Timbrar
            </CardTitle>
            <FileX className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="text-foreground text-3xl font-bold">
              {data?.data.firsDataSet.TotalDocsSinTimbrar}
            </div>
            <p className="text-muted-foreground mt-2 text-xs">
              Pendientes de certificación fiscal
            </p>
          </CardContent>
        </Card>

        {/* Promedio de Días Sin Timbrar */}
        <Card className="border-border bg-card transition-shadow hover:shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Promedio Días Sin Timbrar
            </CardTitle>
            <Clock className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-bold text-amber-500">
                {Number(
                  data?.data.firsDataSet.PromedioDiasSinTimbrar,
                ).toFixed()}
              </div>
              <span className="text-muted-foreground text-sm">días</span>
            </div>
            <p className="text-muted-foreground mt-2 text-xs">
              Tiempo promedio de espera
            </p>
            {Number(data?.data.firsDataSet.PromedioDiasSinTimbrar) > 5 && (
              <div className="mt-3 flex items-center gap-1.5 text-amber-500">
                <AlertTriangle className="h-3.5 w-3.5" />
                <span className="text-xs font-medium">
                  Por encima del recomendado
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Distribución de Riesgo */}
        <Card className="border-border bg-card transition-shadow hover:shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Distribución de Riesgo
            </CardTitle>
            <TrendingUp className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-red-500"></div>
                  <span className="text-foreground text-sm">Riesgo</span>
                  <span className="text-muted-foreground text-xs">
                    (6+ días)
                  </span>
                </div>
                <span className="text-xl font-bold text-red-500">
                  {data?.data.firsDataSet.PorcRiskDanger}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-amber-500"></div>
                  <span className="text-foreground text-sm">Atención</span>
                  <span className="text-muted-foreground text-xs">
                    (3–5 días)
                  </span>
                </div>
                <span className="text-xl font-bold text-amber-500">
                  {data?.data.firsDataSet.PorcRiskWarning}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full bg-emerald-500"></div>
                  <span className="text-foreground text-sm">OK</span>
                  <span className="text-muted-foreground text-xs">
                    (0–2 días)
                  </span>
                </div>
                <span className="text-xl font-bold text-emerald-500">
                  {data?.data.firsDataSet.PorcRiskOk}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-border bg-card transition-shadow hover:shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Documentos Críticos
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline gap-2">
              <div className="text-3xl font-bold text-red-500">
                {data?.data.firsDataSet.DocumentosCriticosMas7Dias}
              </div>
              <span className="text-muted-foreground text-sm">docs</span>
            </div>
            <p className="text-muted-foreground mt-2 text-xs">
              Más de 7 días sin timbrar (
              {data?.data.firsDataSet.PorcCriticosMas7Dias}% del total)
            </p>
            <div className="bg-muted mt-3 h-2 overflow-hidden rounded-full">
              <div
                className="h-full bg-red-500 transition-all duration-500"
                style={{
                  width: `${data?.data.firsDataSet.PorcCriticosMas7Dias}%`,
                }}
              ></div>
            </div>
          </CardContent>
        </Card>

        {/* Distribución por Base */}
        <Card className="border-border bg-card transition-shadow hover:shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Top 3 Bases
            </CardTitle>
            <Building2 className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.data.secondDataSet.map(
                ({ Base, Cantidad }: TopBaseItem, index: number) => {
                  const total = data?.data.firsDataSet.TotalDocsSinTimbrar ?? 0;
                  const porcentaje =
                    total > 0 ? Math.round((Cantidad / total) * 100) : 0;

                  const trophy = trophyByIndex(index);

                  return (
                    <div key={Base} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex min-w-0 items-center gap-2">
                          {index < 3 && (
                            <Trophy
                              className={`h-4 w-4 shrink-0 ${trophy.className}`}
                            />
                          )}

                          <span
                            className="text-foreground max-w-[180px] truncate"
                            title={Base}
                          >
                            {Base}
                          </span>
                          <span className="text-muted-foreground text-xs">
                            ({porcentaje}% del total)
                          </span>
                        </div>

                        <span className="text-foreground font-semibold">
                          {Cantidad}
                        </span>
                      </div>

                      <div className="bg-muted h-1.5 overflow-hidden rounded-full">
                        <div
                          className={`h-full transition-all duration-500 ${
                            index === 0
                              ? "bg-yellow-500"
                              : index === 1
                                ? "bg-zinc-400"
                                : "bg-amber-500"
                          }`}
                          style={{ width: `${porcentaje}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                },
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top 5 Circuitos */}
        <Card className="border-border bg-card transition-shadow hover:shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-muted-foreground text-sm font-medium">
              Top 5 Circuitos
            </CardTitle>
            <Building2 className="text-muted-foreground h-4 w-4" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2.5">
              {data?.data.thirdDataSet.map(
                ({ Cantidad, Circuito }: TopCircuitItem, index: number) => (
                  <div
                    key={Circuito}
                    className="flex items-center justify-between"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <div className="bg-muted text-muted-foreground flex h-6 w-6 items-center justify-center rounded-md text-xs font-bold">
                        {index < 3 ? (
                          <Trophy
                            className={`h-4 w-4 ${trophyColorByIndex(index)}`}
                          />
                        ) : (
                          <span>{index + 1}</span>
                        )}
                      </div>

                      <span
                        className="text-foreground truncate text-sm"
                        title={Circuito}
                      >
                        {Circuito}
                      </span>
                    </div>

                    <span className="text-foreground ml-2 text-sm font-semibold">
                      {Cantidad}
                    </span>
                  </div>
                ),
              )}
            </div>
          </CardContent>
        </Card>

        <div className={"col-span-full"}>
          <UnsignedInvoiceTable />
        </div>
      </div>
    </div>
  );
};
