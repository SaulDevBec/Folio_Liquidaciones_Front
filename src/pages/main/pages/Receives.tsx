import { TableLiquidaciones } from "../components/TableLiquidaciones.tsx";
import { Card, CardContent } from "@/components/ui/card";
import { useGetDashboardFirstSection } from "@/hooks/dashboardQueries";
import { LoadingSkeleton } from "@/pages/main/components/LoadingSkeleton";
import { ReceivesTable } from "../components/ReceivesTable.tsx";

export const Receives = () => {
  const { isLoading, isError, error } = useGetDashboardFirstSection("PRD");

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
    <div className="grid grid-cols-12 gap-4 p-4 lg:gap-6 xl:gap-8">
      {/*<div className="col-span-12">
                <div className="mb-4 grid lg:grid-cols-2 xl:grid-cols-4 gap-2">
                    {metrics.map((metric) => {
                        const {classes, icon} = getBadgeStyles(metric.tendencia);
                        const IconComponent = metric.icon === "file" ? FileText : Receipt;

                        const iconBgClass =
                            metric.id.includes("egreso")
                                ? "bg-red-100/70 dark:bg-[#402b2b]"
                                : metric.icon === "receipt"
                                    ? "bg-green-100/70 dark:bg-emerald-500/50"
                                    : "bg-blue-100/70 dark:bg-[#2b3545]";

                        return (
                            <Card
                                key={metric.id}
                                className="bg-pp-bg shadow-sm rounded-sm hover:-translate-y-2 transition-transform duration-300"
                            >
                                <CardContent>
                                    <div className="flex justify-between items-center">
                                        <div className={`${iconBgClass} rounded-sm p-2 shrink-0`}>
                                            <IconComponent
                                                className={`w-6 h-6 text-primary ${
                                                    metric.id.includes("egreso")
                                                        ? "stroke-red-600/70 dark:stroke-red-400"
                                                        : metric.icon === "receipt"
                                                            ? "stroke-green-600/70 dark:stroke-green-300"
                                                            : "stroke-blue-600/70 dark:stroke-[#6691e7]"
                                                }`}
                                            />
                                        </div>
                                        <div className="flex-1 ml-4">
                                            <p className="uppercase text-sm text-muted-foreground mb-4 font-normal">
                                                {metric.label}
                                            </p>
                                            <div className="flex items-center justify-between mb-4">
                                                <h4 className="mb-0 text-xl font-medium">
                                                    {formatNumber(metric.current, metric.isCurrency)}
                                                </h4>
                                                <Badge
                                                    className={`${classes} rounded-sm flex items-center`}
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
            </div>*/}
      <div className="col-span-12">
        <ReceivesTable tipoFactura={"RECIBIDOS"} />
      </div>
    </div>
  );
};
