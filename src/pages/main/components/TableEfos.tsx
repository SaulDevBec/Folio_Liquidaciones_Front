import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertCircle,
  CalendarIcon,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Filter,
  Search,
  XCircle,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { LoadingSkeleton } from "@/pages/main/components/LoadingSkeleton.tsx";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover.tsx";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  useDownloadEfosExcel,
  useGetEfosPagedQuery,
} from "@/hooks/efosQueries";
import type { Efos } from "@/interfaces/Efos";
import { Spinner } from "@/components/ui/spinner.tsx";

type StatusInvoice = "Si" | "No";

const statusColorMap: Record<
  StatusInvoice,
  { badge: string; icon: React.ReactNode }
> = {
  Si: {
    badge:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    icon: (
      <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
    ),
  },
  No: {
    badge:
      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
    icon: <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
  },
};
const ESTATUS_SAP = [
  { label: "No", value: "0" },
  { label: "Si", value: "1" },
] as const;

const ESTATUS_EFO = [
  { label: "Cliente", value: "Cliente" },
  { label: "Proveedor", value: "Proveedor" },
  { label: "Ambos", value: "Cliente/Proveedor" },
];

const FilterSchema = z.object({
  searchTerm: z.string().optional(),
  activoSAP: z.enum(["0", "1"]).optional(),
  tipoEfo: z.enum(["Cliente", "Proveedor", "Cliente/Proveedor"]).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type FilterFormData = z.infer<typeof FilterSchema>;

type CFDIValidoUIKey = "Si" | "Si (condicionado)" | "No" | "N/A";
type RiesgoUIKey = "Bajo" | "Alto" | "Critico" | "N/A";

const cfdiValidoConfig: Record<
  CFDIValidoUIKey,
  { badgeClass: string; icon: React.ReactNode }
> = {
  Si: {
    badgeClass:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    icon: (
      <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
    ),
  },
  "Si (condicionado)": {
    badgeClass:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    icon: (
      <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
    ),
  },
  No: {
    badgeClass:
      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
    icon: <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
  },
  "N/A": {
    badgeClass:
      "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800",
    icon: <Clock className="h-4 w-4 text-slate-600 dark:text-slate-400" />,
  },
};

const riesgoConfig: Record<
  RiesgoUIKey,
  { badgeClass: string; icon: React.ReactNode }
> = {
  Bajo: {
    badgeClass:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    icon: (
      <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
    ),
  },
  Alto: {
    badgeClass:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    icon: (
      <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
    ),
  },
  Critico: {
    badgeClass:
      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
    icon: <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
  },
  "N/A": {
    badgeClass:
      "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800",
    icon: <Clock className="h-4 w-4 text-slate-600 dark:text-slate-400" />,
  },
};

const normalizeCFDIValido = (value?: string): CFDIValidoUIKey => {
  if (!value) return "N/A";
  const v = value.trim();
  if (v === "Si") return "Si";
  if (v === "Si (condicionado)") return "Si (condicionado)";
  if (v === "No") return "No";
  return "N/A";
};

const normalizeRiesgo = (value?: string): RiesgoUIKey => {
  if (!value) return "N/A";
  const v = value.trim();
  if (v === "Bajo") return "Bajo";
  if (v === "Alto") return "Alto";
  if (v === "Critico") return "Critico";
  return "N/A";
};

type EfoEtapa =
  | "Presunto"
  | "Desvirtuado"
  | "Definitivo"
  | "Sentencia Favorable"
  | "N/A";

const etapaConfig: Record<EfoEtapa, { badgeClass: string }> = {
  Presunto: {
    badgeClass:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  },
  Desvirtuado: {
    badgeClass:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  },
  Definitivo: {
    badgeClass:
      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
  },
  "Sentencia Favorable": {
    badgeClass:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  },
  "N/A": {
    badgeClass:
      "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800",
  },
};

const formatNullableDate = (date?: string | null) => {
  if (!date) return "—";
  try {
    return new Date(date).toLocaleDateString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return String(date);
  }
};

const normalizeText = (value?: string): string => {
  if (!value) return "N/A";
  const v = value.trim();
  if (v === "Si") return "Sí";
  if (v === "Si (condicionado)") return "Sí (condicionado)";
  if (v === "Critico") return "Crítico";
  return "No";
};

export const TableEfos = () => {
  const form = useForm<FilterFormData>({
    resolver: zodResolver(FilterSchema),
    defaultValues: {
      searchTerm: "",
      activoSAP: undefined,
      tipoEfo: undefined,
      startDate: "",
      endDate: "",
    },
  });

  const [activeFilters, setActiveFilters] = useState<FilterFormData>(
    form.getValues(),
  );
  const [allEfos, setAllEfos] = useState<Efos[]>([]);
  const [totalPages, setTotalPages] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);

  const activeFiltersCount =
    Object.values(activeFilters).filter(Boolean).length;

  const {
    refetch,
    isLoading: isLoadingExcel,
    isFetching,
  } = useDownloadEfosExcel({
    env: "PRD",
    page: 1,
    pageSize: 1,
    searchTerm: activeFilters.searchTerm?.trim(),
    activoSap: activeFilters.activoSAP,
    tipoEfo: activeFilters.tipoEfo,
    fechaDesde: activeFilters.startDate,
    fechaHasta: activeFilters.endDate,
  });

  const { data, isLoading, isError, error } = useGetEfosPagedQuery({
    env: "PRD",
    page: currentPage,
    pageSize: itemsPerPage,
    searchTerm: activeFilters.searchTerm?.trim(),
    activoSap: activeFilters.activoSAP,
    tipoEfo: activeFilters.tipoEfo,
    fechaHasta: activeFilters.endDate,
    fechaDesde: activeFilters.startDate,
  });

  useEffect(() => {
    if (data) {
      setAllEfos(data.data.items || []);
      setTotalPages(Math.ceil(data.data.total / itemsPerPage));
    }
  }, [data]);

  // Funciones para cambiar de página
  const goToNextPage = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const goToPreviousPage = () => {
    if (currentPage > 1) setCurrentPage((prev) => prev - 1);
  };

  const onSubmit = async (data: FilterFormData) => {
    try {
      setIsFiltersOpen(false);
      setCurrentPage(1);
      setActiveFilters(data);
    } catch (error) {
      // Manejar errores específicos del servidor
      console.log(error);
    }
  };

  const handleClearFilters = () => {
    const defaultValues: FilterFormData = {
      searchTerm: "",
      activoSAP: undefined,
      tipoEfo: undefined,
      startDate: "",
      endDate: "",
    };

    form.reset(defaultValues);
    setIsFiltersOpen(false);
    setActiveFilters(defaultValues);
    setCurrentPage(1);
  };

  const handleDownload = async () => {
    const { data } = await refetch();
    const { fileData, contentType, fileName } = data!.data;
    if (data && fileData) {
      // Lógica para convertir base64 a Blob y descargar
      const link = document.createElement("a");
      link.href = `data:${contentType};base64,${fileData}`;
      link.download = fileName;
      link.click();
    }
  };

  const currentActivoSAP = form.watch("activoSAP");
  const currentTipoEFO = form.watch("tipoEfo");
  const startDate = form.watch("startDate");

  if (isError) return <div>Error al cargar: {error.message}</div>;

  return (
    <Card className="border-border/50 bg-card rounded-sm shadow-sm">
      <CardHeader className="border-border/50 border-b">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">
              Tabla Contribuyentes
            </CardTitle>
            <CardDescription className="text-base">
              Gestiona y visualiza todos tus provedores por Situación de EFO
            </CardDescription>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:gap-2">
              <div className="relative flex-1">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-2">
                  <div className="lg:w-96">
                    <FormField
                      control={form.control}
                      name="searchTerm"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <div className={"relative flex items-center"}>
                              <Search className="text-muted-foreground absolute top-3 left-3 h-4 w-4" />

                              <Input
                                placeholder="Buscar por ID, RFC o Contribuyente..."
                                className={"h-11 pl-8"}
                                {...field}
                              />
                            </div>
                          </FormControl>

                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="ml-auto flex w-full flex-col gap-4 md:flex-row lg:w-auto">
                    <DropdownMenu
                      open={isFiltersOpen}
                      onOpenChange={setIsFiltersOpen}
                    >
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2 bg-transparent"
                        >
                          <Filter className="h-4 w-4" />
                          Filtros
                          {activeFiltersCount > 0 && (
                            <span className="bg-primary text-primary-foreground ml-1 rounded-full px-2 py-0.5 text-xs">
                              {activeFiltersCount}
                            </span>
                          )}
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-56">
                        <DropdownMenuLabel className="text-xs font-semibold">
                          Relación Comercial
                        </DropdownMenuLabel>
                        {ESTATUS_SAP.map((tipo) => (
                          <DropdownMenuCheckboxItem
                            key={tipo.value}
                            checked={currentActivoSAP === tipo.value}
                            onCheckedChange={(checked) => {
                              form.setValue(
                                "activoSAP",
                                checked ? tipo.value : undefined,
                                {
                                  shouldDirty: true,
                                },
                              );
                            }}
                          >
                            {tipo.label}
                          </DropdownMenuCheckboxItem>
                        ))}
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-xs font-semibold">
                          Tipo de Contribuyente
                        </DropdownMenuLabel>
                        {ESTATUS_EFO.map((tipo) => (
                          <DropdownMenuCheckboxItem
                            key={tipo.value}
                            checked={currentTipoEFO === tipo.value}
                            onCheckedChange={(checked) => {
                              form.setValue(
                                "tipoEfo",
                                checked ? tipo.value : undefined,
                                {
                                  shouldDirty: true,
                                },
                              );
                            }}
                          >
                            {tipo.label}
                          </DropdownMenuCheckboxItem>
                        ))}
                        <DropdownMenuSeparator />
                        {/* Filtro por Fecha */}
                        <DropdownMenuLabel className="text-xs font-semibold">
                          Rango de Fechas
                        </DropdownMenuLabel>
                        <div className="space-y-2 px-2 py-2">
                          <FormField
                            control={form.control}
                            name="startDate"
                            render={({ field }) => (
                              <FormItem className="flex flex-col">
                                <div className="text-muted-foreground mb-1 block text-xs">
                                  Desde
                                </div>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant={"outline"}
                                        className={cn(
                                          "h-8 w-full pl-3 text-left text-xs font-normal",
                                          !field.value &&
                                            "text-muted-foreground",
                                        )}
                                      >
                                        {field.value ? (
                                          format(new Date(field.value), "PPP", {
                                            locale: es,
                                          })
                                        ) : (
                                          <span>Seleccionar fecha</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent
                                    className="w-auto p-0"
                                    align="start"
                                  >
                                    <Calendar
                                      mode="single"
                                      selected={
                                        field.value
                                          ? new Date(field.value)
                                          : undefined
                                      }
                                      onSelect={(date) => {
                                        // Date a string ISO "YYYY-MM-DD"
                                        field.onChange(
                                          date ? date.toISOString() : "",
                                        );
                                      }}
                                      disabled={(date) =>
                                        date > new Date() ||
                                        date < new Date("1900-01-01")
                                      }
                                      autoFocus
                                      defaultMonth={
                                        field.value
                                          ? new Date(field.value)
                                          : undefined
                                      }
                                    />
                                  </PopoverContent>
                                </Popover>
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="endDate"
                            render={({ field }) => (
                              <FormItem className="flex flex-col">
                                <div className="text-muted-foreground mb-1 block text-xs">
                                  Hasta
                                </div>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant={"outline"}
                                        className={cn(
                                          "h-8 w-full pl-3 text-left text-xs font-normal",
                                          !field.value &&
                                            "text-muted-foreground",
                                        )}
                                      >
                                        {field.value ? (
                                          format(new Date(field.value), "PPP", {
                                            locale: es,
                                          })
                                        ) : (
                                          <span>Seleccionar fecha</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                      </Button>
                                    </FormControl>
                                  </PopoverTrigger>
                                  <PopoverContent
                                    className="w-auto p-0"
                                    align="start"
                                  >
                                    <Calendar
                                      mode="single"
                                      selected={
                                        field.value
                                          ? new Date(field.value)
                                          : undefined
                                      }
                                      onSelect={(date) => {
                                        field.onChange(
                                          date ? date.toISOString() : "",
                                        );
                                      }}
                                      disabled={(date) => {
                                        // Siempre bloqueamos fechas futuras o muy antiguas
                                        if (
                                          date > new Date() ||
                                          date < new Date("1900-01-01")
                                        ) {
                                          return true;
                                        }
                                        // Si hay fecha de inicio seleccionada, bloqueamos las anteriores a ella
                                        if (startDate) {
                                          return date < new Date(startDate);
                                        }
                                        return false;
                                      }}
                                      defaultMonth={
                                        field.value
                                          ? new Date(field.value)
                                          : undefined
                                      }
                                      autoFocus
                                    />
                                  </PopoverContent>
                                </Popover>
                              </FormItem>
                            )}
                          />
                        </div>

                        <DropdownMenuSeparator />

                        {/* Acciones */}
                        <div className="space-y-2 px-2 py-2">
                          <Button
                            size="sm"
                            variant="default"
                            className="w-full text-xs"
                            type={"button"}
                            onClick={(e) => {
                              e.preventDefault();
                              form.handleSubmit(onSubmit)();
                            }}
                          >
                            Aplicar Filtros
                          </Button>
                          {activeFiltersCount > 0 && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="w-full text-xs"
                              onClick={() => handleClearFilters()}
                            >
                              Limpiar Filtros
                            </Button>
                          )}
                        </div>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <Button
                      type={"button"}
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-transparent"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDownload();
                      }}
                      disabled={isLoadingExcel || isFetching}
                    >
                      {isLoadingExcel || isFetching ? (
                        <Spinner className="h-4 w-4" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      Exportar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </Form>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <div>
            <Table>
              <TableCaption></TableCaption>
              <TableHeader>
                <TableRow className="border-border/50 border-b hover:bg-transparent">
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Id Efo
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    RFC
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Nombre Contribuyente
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Tipo
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Relación Comercial
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    CFDI válido
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Riesgo
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Situación Contribuyente
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Fechas
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="!custom-scrollbar !scrollbar-thin">
                {allEfos.map((efo) => {
                  const statusSAP = statusColorMap[efo.RelacionComercial];

                  const cfdiUI = cfdiValidoConfig[efo.CFDIValido];

                  const riesgoKey = normalizeRiesgo(efo.Riesgo);
                  const riesgoUI = riesgoConfig[riesgoKey];

                  return (
                    <TableRow key={efo.IDEfo}>
                      <TableCell className={"flex items-center gap-2 py-3"}>
                        {efo.IDEfo}
                      </TableCell>
                      <TableCell className="text-foreground px-4 py-3">
                        {efo.RFC || "N/A"}
                      </TableCell>
                      <TableCell className="text-foreground px-4 py-3 font-semibold">
                        {efo.NombreContribuyente?.substring(0, 80) || "N/A"}
                      </TableCell>
                      <TableCell className="text-foreground px-4 py-3 text-center">
                        {efo.TipoRelacion || "Sin Identificar"}
                      </TableCell>
                      <TableCell className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {statusSAP.icon}
                          <Badge className={`${statusSAP.badge} border`}>
                            {efo.RelacionComercial}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {cfdiUI.icon}
                          <Badge className={cn("border", cfdiUI.badgeClass)}>
                            {normalizeText(efo.CFDIValido)}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-2">
                          {riesgoUI.icon}
                          <Badge className={cn("border", riesgoUI.badgeClass)}>
                            {riesgoKey == "Critico"
                              ? normalizeText(riesgoKey)
                              : riesgoKey}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-center">
                        {(() => {
                          const ui = etapaConfig[efo.SituacionContribuyente];
                          return (
                            <Badge className={cn("border", ui.badgeClass)}>
                              {efo.SituacionContribuyente}
                            </Badge>
                          );
                        })()}
                      </TableCell>

                      <TableCell className="px-4 py-3 text-center">
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="gap-2 bg-transparent"
                            >
                              <CalendarIcon className="h-4 w-4" />
                              Ver
                            </Button>
                          </PopoverTrigger>

                          <PopoverContent align="end" className="w-80">
                            <div className="space-y-3 text-sm">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold">Presunto</span>
                                <Clock className="h-4 w-4 opacity-60" />
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">DOF</div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(efo.FechaPresunto_DOF)}
                                </div>
                                <div className="text-muted-foreground">SAT</div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(efo.FechaPresunto_SAT)}
                                </div>
                              </div>

                              <div className="border-border/60 border-t pt-3" />
                              <div className="flex items-center justify-between">
                                <span className="font-semibold">
                                  Desvirtuado
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">DOF</div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(efo.FechaDesvirtuado_DOF)}
                                </div>
                                <div className="text-muted-foreground">SAT</div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(efo.FechaDesvirtuado_SAT)}
                                </div>
                              </div>

                              <div className="border-border/60 border-t pt-3" />
                              <div className="flex items-center justify-between">
                                <span className="font-semibold">
                                  Definitivo
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">DOF</div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(efo.FechaDefinitivo_DOF)}
                                </div>
                                <div className="text-muted-foreground">SAT</div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(efo.FechaDefinitivo_SAT)}
                                </div>
                              </div>

                              <div className="border-border/60 border-t pt-3" />
                              <div className="flex items-center justify-between">
                                <span className="font-semibold">
                                  Sentencia Favorable
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">DOF</div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(
                                    efo.FechaSentenciaFavorable_DOF,
                                  )}
                                </div>
                                <div className="text-muted-foreground">SAT</div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(
                                    efo.FechaSentenciaFavorable_SAT,
                                  )}
                                </div>
                              </div>

                              <div className="border-border/60 border-t pt-3" />
                              <div className="flex items-center justify-between">
                                <span className="font-semibold">
                                  Ultima Actualizacion
                                </span>
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div className="text-muted-foreground">
                                  Fecha
                                </div>
                                <div className="text-right font-mono">
                                  {formatNullableDate(efo.UltimaActualizacion)}
                                </div>
                              </div>
                            </div>
                          </PopoverContent>
                        </Popover>
                      </TableCell>
                    </TableRow>
                  );
                })}

                {allEfos.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={11} className="h-24 text-center">
                      No hay resultados.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
              <TableFooter>
                <TableRow></TableRow>
              </TableFooter>
            </Table>

            <div className="border-border/50 mt-4 flex items-center justify-between border-t px-2 py-4">
              <div className="text-muted-foreground text-sm">
                Página {currentPage} de {totalPages || 1}
                <span className="ml-2 text-xs opacity-70">
                  ({data?.data.total} registros totales)
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToPreviousPage}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={goToNextPage}
                  disabled={currentPage === totalPages || totalPages === 0}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
