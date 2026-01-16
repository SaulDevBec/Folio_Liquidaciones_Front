import { TableEfos } from "../components/TableEfos";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertCircle, CheckCircle2, FileCheck, Users } from "lucide-react";
import { useGetEfosKpi } from "@/hooks/dashboardQueries.ts";

export const Efos = () => {
  const { data } = useGetEfosKpi("PRD");

  return (
    <div className={"p-2"}>
      <div className="space-y-6">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-foreground text-3xl font-bold tracking-tight">
            Dashboard EFOS
          </h1>
          <p className="text-muted-foreground">
            Monitoreo de Empresas que Facturan Operaciones Simuladas
          </p>
        </div>

        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {/* Total Contribuyentes */}
          <Card className="border-border bg-card transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-muted-foreground text-sm font-medium">
                Total Contribuyentes
              </CardTitle>
              <Users className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-foreground text-3xl font-bold">
                {data?.data.TotalContribuyentes}
              </div>
              <p className="text-muted-foreground mt-2 text-xs">
                Empresas registradas en sistema
              </p>
            </CardContent>
          </Card>

          {/* Distribución de Riesgo */}
          <Card className="border-border bg-card transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-muted-foreground text-sm font-medium">
                Nivel de Riesgo
              </CardTitle>
              <AlertCircle className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-red-500"></div>
                    <span className="text-foreground text-sm">Crítico</span>
                  </div>
                  <span className="text-2xl font-bold text-red-500">
                    {data?.data.PorcRiesgoCritico}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-amber-500"></div>
                    <span className="text-foreground text-sm">Alto</span>
                  </div>
                  <span className="text-2xl font-bold text-amber-500">
                    {data?.data.PorcRiesgoAlto}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-green-500"></div>
                    <span className="text-foreground text-sm">Bajo</span>
                  </div>
                  <span className="text-2xl font-bold text-green-500">
                    {data?.data.PorcRiesgoBajo}%
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* CFDI Válidos */}
          <Card className="border-border bg-card transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-muted-foreground text-sm font-medium">
                CFDI Válidos
              </CardTitle>
              <FileCheck className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-500">
                {data?.data.PorcCFDIValido}%
              </div>
              <p className="text-muted-foreground mt-2 text-xs">
                {data?.data.CFDIValidosTexto} con CFDI válido
              </p>
              <div className="bg-muted mt-3 h-2 overflow-hidden rounded-full">
                <div
                  className="h-full bg-green-500 transition-all duration-500"
                  style={{ width: `${data?.data.PorcCFDIValido}%` }}
                ></div>
              </div>
            </CardContent>
          </Card>

          {/* Relaciones Comerciales */}
          <Card className="border-border bg-card transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-muted-foreground text-sm font-medium">
                Relaciones Comerciales
              </CardTitle>
              <CheckCircle2 className="text-muted-foreground h-4 w-4" />
            </CardHeader>
            <CardContent>
              <div className="text-foreground text-3xl font-bold">
                {data?.data.RelacionesComercialesSi}
              </div>
              <p className="text-muted-foreground mt-2 text-xs">
                Empresas con relación activa
              </p>
              {data?.data.RelacionesComercialesSi > 0 && (
                <div className="mt-2 flex items-center gap-1.5 text-green-500">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span className="text-xs font-medium">
                    Relaciones detectadas
                  </span>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        <TableEfos />
      </div>
    </div>
  );
};
