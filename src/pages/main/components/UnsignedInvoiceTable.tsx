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
  useGetUnsignedInvoiceQuery,
  useUnsignedInvoicesDownloadExcel,
} from "@/hooks/invoiceQueries.ts";
import {
  CalendarIcon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Search,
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
import type { UnsignedInvoice } from "@/interfaces/UnsignedInvoice";
import { Badge } from "@/components/ui/badge.tsx";
import { Spinner } from "@/components/ui/spinner";

type TimbradoRisk = "ok" | "warning" | "danger";

const timbradoRiskConfig: Record<
  TimbradoRisk,
  { label: string; badgeClass: string }
> = {
  ok: {
    label: "OK",
    badgeClass:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
  },
  warning: {
    label: "Atención",
    badgeClass:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
  },
  danger: {
    label: "Riesgo",
    badgeClass:
      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
  },
};

const getTimbradoRisk = (dias: number): TimbradoRisk => {
  if (!Number.isFinite(dias) || dias < 0) return "warning";
  if (dias <= 2) return "ok";
  if (dias <= 5) return "warning";
  return "danger";
};

const SORT_DIAS = [
  { label: "Ascendente", value: "ASC" },
  { label: "Descendiente", value: "DESC" },
] as const;

const FilterSchema = z.object({
  searchTerm: z.string().optional(),
  sortDias: z.enum(["ASC", "DESC"]).optional(),
  docSAP: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

type FilterFormData = z.infer<typeof FilterSchema>;

const formatDate = (dateString: string): string => {
  try {
    return new Date(dateString).toLocaleDateString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return dateString;
  }
};

export const UnsignedInvoiceTable = () => {
  const form = useForm<FilterFormData>({
    resolver: zodResolver(FilterSchema),
    defaultValues: {
      searchTerm: "",
      sortDias: undefined,
      startDate: "",
      endDate: "",
    },
  });

  const [activeFilters, setActiveFilters] = useState<FilterFormData>(
    form.getValues(),
  );
  const [allInvoices, setAllInvoices] = useState<UnsignedInvoice[]>([]);
  const [totalPages, setTotalPages] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);

  const activeFiltersCount =
    Object.values(activeFilters).filter(Boolean).length;

  const { data, isLoading, isError, error } = useGetUnsignedInvoiceQuery({
    env: "PRD",
    page: currentPage,
    pageSize: itemsPerPage,
    searchTerm: activeFilters.searchTerm?.trim(),
    docSap: activeFilters.docSAP?.trim(),
    sortDias: activeFilters.sortDias,
    fechaDesde: activeFilters.startDate,
    fechaHasta: activeFilters.endDate,
  });

  const {
    refetch,
    isLoading: isLoadingExcel,
    isFetching,
  } = useUnsignedInvoicesDownloadExcel({
    env: "PRD",
    page: 1,
    pageSize: 1,
    searchTerm: activeFilters.searchTerm?.trim(),
    fechaDesde: activeFilters.startDate,
    docSap: activeFilters.docSAP?.trim(),
    fechaHasta: activeFilters.endDate,
  });

  useEffect(() => {
    if (data) {
      setAllInvoices(data.data.items || []);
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
      sortDias: undefined,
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

  const currentSortDias = form.watch("sortDias");
  const startDate = form.watch("startDate");
  if (isError) return <div>Error al cargar: {error.message}</div>;

  return (
    <Card className="border-border/50 bg-pp-bg rounded-sm shadow-sm">
      <CardHeader className="border-border/50 border-b">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">
              Facturas sin timbrar
            </CardTitle>
            <CardDescription className="text-base">
              Gestiona y visualiza todos tus facturas sin timbrar.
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
                                placeholder="Buscar por DocSAP..."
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
                          Días Transcurridos
                        </DropdownMenuLabel>
                        {SORT_DIAS.map((tipo) => (
                          <DropdownMenuCheckboxItem
                            key={tipo.value}
                            checked={currentSortDias === tipo.value}
                            onCheckedChange={(checked) => {
                              form.setValue(
                                "sortDias",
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

                    {/* Botón Exportar */}
                    <Button
                      type={"button"}
                      variant="outline"
                      size="sm"
                      className="gap-2 bg-transparent"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDownload();
                      }}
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
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    ID Registro
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    DocSAP
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Doc. Contable
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Fecha Contable
                  </TableHead>

                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Base
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Circuito
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Sin Timbrar
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Etapa
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="!custom-scrollbar !scrollbar-thin">
                {allInvoices.map((invoice) => {
                  const dias = Number(invoice.DiasTranscurridos);
                  const risk = getTimbradoRisk(dias);
                  const riskUI = timbradoRiskConfig[risk];

                  const rowId = String(invoice.IDRegistro);
                  const isOpen = expandedRowId === rowId;

                  const fmtMoney = (n: number) =>
                    n.toLocaleString("es-MX", {
                      style: "currency",
                      currency: "MXN",
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    });
                  return (
                    <React.Fragment key={rowId}>
                      <TableRow
                        className={cn(
                          "cursor-pointer select-none",
                          isOpen && "bg-muted/20",
                        )}
                        onClick={() =>
                          setExpandedRowId((prev) =>
                            prev === rowId ? null : rowId,
                          )
                        }
                        aria-expanded={isOpen}
                      >
                        <TableCell className={"flex items-center gap-2 py-3"}>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            aria-label={
                              isOpen ? "Colapsar fila" : "Expandir fila"
                            }
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedRowId((prev) =>
                                prev === rowId ? null : rowId,
                              );
                            }}
                          >
                            <ChevronDown
                              className={cn(
                                "h-4 w-4 transition-transform",
                                isOpen && "rotate-180",
                              )}
                            />
                          </Button>

                          <span>{invoice.IDRegistro}</span>
                        </TableCell>

                        <TableCell className="text-foreground px-4 py-3">
                          {invoice.DocSAP || "N/A"}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 font-semibold">
                          {invoice.DocContable || "N/A"}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-sm">
                          {formatDate(invoice.FechaContable.toString())}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-sm">
                          {invoice.Base}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-sm">
                          {invoice.Circuito}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-center text-sm">
                          {dias} días
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-center text-sm">
                          <Badge className={cn("border", riskUI.badgeClass)}>
                            {riskUI.label}
                          </Badge>
                        </TableCell>
                      </TableRow>

                      {isOpen && (
                        <TableRow className="border-b">
                          <TableCell
                            colSpan={8}
                            className="bg-muted/10 px-4 py-4"
                          >
                            <div className="grid grid-cols-4 gap-3">
                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  USUARIOSAP
                                </div>
                                <div className="text-sm font-medium break-all">
                                  {invoice.UsuarioSAP}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  Nombre
                                </div>
                                <div className="text-sm font-medium break-all">
                                  {invoice.Nombre}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  PEDIDO
                                </div>
                                <div className="text-sm font-medium">
                                  {invoice.PedidoSAP}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  REMISION
                                </div>
                                <div className="text-sm font-medium">
                                  {invoice.BSTNK}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  VIAJE
                                </div>
                                <div className="text-sm font-medium">
                                  {invoice.IDViaje}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  SUBTOTAL
                                </div>
                                <div className="text-sm font-medium">
                                  {fmtMoney(invoice.SubTotal)}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  RETENCION
                                </div>
                                <div className="text-sm font-medium">
                                  {fmtMoney(invoice.Retencion)}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  IVA
                                </div>
                                <div className="text-sm font-medium">
                                  {fmtMoney(invoice.IVA)}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </React.Fragment>
                  );
                })}

                {allInvoices.length === 0 && (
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
