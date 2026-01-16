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
  useDownloadInvoice,
  useDownloadInvoices,
  useDownloadSAPInvoicesExcel,
  useGetRelatedInvoices,
  useGetSAPInvoicesQuery,
} from "@/hooks/invoiceQueries.ts";
import {
  CalendarIcon,
  CheckCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileCode,
  FileText,
  Filter,
  Layers,
  Search,
  XCircle,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import { CopyButton } from "@/pages/main/components/CopyButton.tsx";
import React, { Fragment, useEffect, useState } from "react";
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
import type { InvoiceSapvSat } from "@/interfaces/Invoice";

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
import { Spinner } from "@/components/ui/spinner.tsx";
import { useNavigate } from "react-router";
import { AlertDialog } from "@radix-ui/react-alert-dialog";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog.tsx";
import {
  getEstatusFacturacionUI,
  getNivelRiesgoUI,
  getResultadoMonitorUI,
} from "@/utils/getEstatusMonitor.tsx";

type StatusInvoice = "Vigente" | "Cancelada" | "No aplica";

const statusColorMap: Record<
  StatusInvoice,
  { badge: string; icon: React.ReactNode }
> = {
  Vigente: {
    badge:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    icon: (
      <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
    ),
  },
  "No aplica": {
    badge:
      "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800",
    icon: <Clock className="h-4 w-4 text-slate-600 dark:text-slate-400" />,
  },
  Cancelada: {
    badge:
      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
    icon: <XCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
  },
};

const TIPOS_COMPROBANTE = [
  { label: "Ingreso", value: "I" },
  { label: "Egreso", value: "E" },
  { label: "Nómina", value: "N" },
  { label: "Pago", value: "P" },
  { label: "Traslado", value: "T" },
] as const;

const getStatusInvoice = (status: number) => {
  switch (status) {
    case 1:
      return "Vigente";
    case 2:
      return "Cancelada";
    default:
      return "No aplica";
  }
};

const truncateUUID = (uuid: string, length = 15): string => {
  return uuid.length > length ? `${uuid.substring(0, length)}...` : uuid;
};

const FilterSchema = z.object({
  searchTerm: z.string().optional(),
  tipoComprobante: z.enum(["I", "E", "N", "P", "T"]).optional(),
  estatusPagado: z.enum(["0", "1", "2", "3"]).optional(),
  pagosRelacionados: z.string().optional(),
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

type TableInvoicesProps = {
  tipoFactura: string;
};

export const TableSAPvSATInvoice = ({ tipoFactura }: TableInvoicesProps) => {
  const navigate = useNavigate();

  const form = useForm<FilterFormData>({
    resolver: zodResolver(FilterSchema),
    defaultValues: {
      searchTerm: "",
      tipoComprobante: undefined,
      estatusPagado: undefined,
      startDate: "",
      endDate: "",
    },
  });

  const [openDialogDownload, setOpenDialogDownload] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterFormData>(
    form.getValues(),
  );
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [allInvoices, setAllInvoices] = useState<InvoiceSapvSat[]>([]);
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
  } = useDownloadSAPInvoicesExcel({
    env: "PRD",
    page: 1,
    pageSize: 1,
    tipoFactura: tipoFactura,
    searchTerm: activeFilters.searchTerm?.trim(),
    tipoComprobante: activeFilters.tipoComprobante,
    fechaDesde: activeFilters.startDate,
    fechaHasta: activeFilters.endDate,
  });

  const { mutateAsync: downloadInvoice, isPending: isDownloadingInvoice } =
    useDownloadInvoice();

  const {
    mutateAsync: downloadRelatedInvoices,
    isPending: isDownloadingRelatedInvoices,
  } = useGetRelatedInvoices();

  const {
    refetch: refetchInvoices,
    isLoading: isDownloadingInvoices,
    isFetching: isFetchingInvoices,
  } = useDownloadInvoices({
    env: "PRD",
    page: 1,
    pageSize: 1,
    tipoFactura: tipoFactura,
    searchTerm: activeFilters.searchTerm?.trim(),
    tipoComprobante: activeFilters.tipoComprobante,
    estatusPagado: activeFilters.estatusPagado,
    fechaDesde: activeFilters.startDate,
    fechaHasta: activeFilters.endDate,
  });

  const { data, isLoading, isError, error } = useGetSAPInvoicesQuery({
    env: "PRD",
    page: currentPage,
    pageSize: itemsPerPage,
    tipoFactura: tipoFactura,
    searchTerm: activeFilters.searchTerm?.trim(),
    estatusPagado: activeFilters.estatusPagado,
    fechaDesde: activeFilters.startDate,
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

  const totalAmount = allInvoices.reduce((sum, inv) => sum + inv.Total, 0);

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
      tipoComprobante: undefined,
      estatusPagado: undefined,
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

  const handleDownloadRelatedFiles = async (docSAPPago: string) => {
    try {
      const response = await downloadRelatedInvoices({
        env: "PRD",
        docSAPPago,
      });
      const { fileData, contentType, fileName } = response.data;

      if (fileData) {
        const link = document.createElement("a");
        // Asumiendo que fileData es base64
        link.href = `data:${contentType};base64,${fileData}`;
        link.download = fileName || `facturas_${docSAPPago}.zip`; // Fallback nombre
        link.click();
      }
    } catch (err) {
      console.error("Error al descargar factura:", err);
      // Aquí podrías mostrar un toast de error
    }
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

  const currentTipoComprobante = form.watch("tipoComprobante");
  const startDate = form.watch("startDate");

  const handleDetail = (id: string) => {
    navigate(`/bovedaFiscal/detalle/${id.toLowerCase()}`);
  };

  const handleDownloadFiles = async () => {
    try {
      const { data } = await refetchInvoices();
      const { fileData, contentType, fileName } = data!.data;

      if (fileData) {
        const link = document.createElement("a");
        // Asumiendo que fileData es base64
        link.href = `data:${contentType};base64,${fileData}`;
        link.download = fileName;
        link.click();
      }
    } catch (err) {
      console.error("Error al descargar factura:", err);
      // Aquí podrías mostrar un toast de error
    }
  };

  if (isError) return <div>Error al cargar: {error.message}</div>;

  return (
    <Card className="border-border/50 bg-pp-bg rounded-sm shadow-sm">
      <CardHeader className="border-border/50 border-b">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">
              Comprobantes Fiscales
            </CardTitle>
            <CardDescription className="text-base">
              Gestiona y visualiza todos tus comprobantes fiscales
            </CardDescription>
          </div>
          <div className="flex gap-2">
            <Badge variant="outline">{allInvoices.length} comprobantes</Badge>
            <Badge className="bg-primary/10 text-primary hover:bg-primary/20">
              $
              {totalAmount.toLocaleString("es-MX", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </Badge>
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
                                placeholder="Buscar por UUID, RFC o DocSAP..."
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
                          Tipo de Comprobante
                        </DropdownMenuLabel>
                        {TIPOS_COMPROBANTE.map((tipo) => (
                          <DropdownMenuCheckboxItem
                            key={tipo.value}
                            checked={currentTipoComprobante === tipo.value}
                            onCheckedChange={(checked) => {
                              form.setValue(
                                "tipoComprobante",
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
                      disabled={isLoadingExcel || isFetching}
                    >
                      {isLoadingExcel || isFetching ? (
                        <Spinner className="h-4 w-4" />
                      ) : (
                        <Download className="h-4 w-4" />
                      )}
                      Exportar
                    </Button>

                    {/* Botón Exportar */}
                    <Button
                      type={"button"}
                      variant="outline"
                      size="sm"
                      className={cn(
                        "hidden gap-2 bg-transparent",
                        activeFiltersCount > 0 && "flex",
                      )}
                      onClick={(e) => {
                        if (data?.data.total || 0 > 500) {
                          setOpenDialogDownload(true);
                        } else {
                          e.preventDefault();
                          handleDownloadFiles();
                        }
                      }}
                      disabled={isDownloadingInvoices || isFetchingInvoices}
                    >
                      {isDownloadingInvoices || isFetchingInvoices ? (
                        <Spinner className="h-4 w-4" />
                      ) : (
                        <FileCode className="h-4 w-4" />
                      )}
                      Descargar todos los comprobantes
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
                    UUID Fiscal
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Serie
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Folio
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    RFC Emisor
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    RFC Receptor
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-right text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Total
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-right text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Subtotal
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Estatus SAP
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Estatus SAT
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    DocSAP
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Fecha Comprobante
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Estatus Facturación
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Nivel Riesgo
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Monitor
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Acciones
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="!custom-scrollbar !scrollbar-thin">
                {allInvoices.map((invoice) => {
                  const rowId = String(invoice.DocSAP);
                  const isOpen = expandedRowId === rowId;

                  const statusSAT =
                    statusColorMap[getStatusInvoice(invoice.BFEstatusSAT!)];
                  const statusSAP =
                    statusColorMap[getStatusInvoice(invoice.BFEstatusSAP!)];

                  return (
                    <Fragment key={rowId}>
                      <TableRow
                        key={invoice.DocSAP}
                        className={cn(
                          "-z-50 cursor-pointer select-none",
                          isOpen && "bg-muted/20",
                        )}
                        onClick={() =>
                          setExpandedRowId((prev) =>
                            prev === rowId ? null : rowId,
                          )
                        }
                        aria-expanded={isOpen}
                      >
                        <TableCell
                          className={"-z-50 flex items-center gap-2 py-3"}
                        >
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
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <span className="text-primary cursor-help font-semibold">
                                  {truncateUUID(
                                    invoice.FolioFiscal!,
                                    12,
                                  ).toLowerCase()}
                                </span>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs break-all">
                                {invoice.FolioFiscal}
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                          <CopyButton textToCopy={invoice.FolioFiscal!} />
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3">
                          {invoice.Serie || "N/A"}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 font-semibold">
                          {invoice.Folio || "N/A"}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-sm">
                          {invoice.RFCEmisor}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-sm">
                          {invoice.RFCReceptor}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-right font-semibold">
                          $
                          {invoice.Total.toLocaleString("es-MX", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 text-right text-sm">
                          $
                          {invoice.Subtotal.toLocaleString("es-MX", {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </TableCell>
                        <TableCell className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {statusSAP.icon}
                            <Badge className={`${statusSAP.badge} border`}>
                              {getStatusInvoice(invoice.BFEstatusSAP!)}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            {statusSAT.icon}
                            <Badge className={`${statusSAT.badge} border`}>
                              {getStatusInvoice(invoice.BFEstatusSAT!)}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 font-mono text-sm">
                          {invoice.DocSAP || "N/A"}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 font-mono text-sm">
                          {formatDate(invoice.FechaDoc.toString())}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3 font-mono text-sm">
                          {(() => {
                            const ui = getEstatusFacturacionUI(
                              invoice.EstatusFacturacion,
                            );
                            return (
                              <div className="flex items-center gap-2">
                                {ui.icon}
                                <Badge className={cn("border", ui.badgeClass)}>
                                  {ui.label}
                                </Badge>
                              </div>
                            );
                          })()}
                        </TableCell>

                        <TableCell className="text-foreground px-4 py-3 font-mono text-sm">
                          {(() => {
                            const ui = getNivelRiesgoUI(invoice.NivelRiesgo);
                            return (
                              <div className="flex items-center gap-2">
                                {ui.icon}
                                <Badge className={cn("border", ui.badgeClass)}>
                                  {ui.label}
                                </Badge>
                              </div>
                            );
                          })()}
                        </TableCell>

                        <TableCell className="text-foreground px-4 py-3 font-mono text-sm">
                          {(() => {
                            const ui = getResultadoMonitorUI(
                              invoice.ResultadoMonitor,
                            );
                            return (
                              <div className="flex items-center gap-2">
                                {ui.icon}
                                <Badge className={cn("border", ui.badgeClass)}>
                                  {ui.label}
                                </Badge>
                              </div>
                            );
                          })()}
                        </TableCell>
                        <TableCell className="text-foreground px-4 py-3">
                          <div className="flex gap-4">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() =>
                                    handleDownloadInvoice(invoice.FolioFiscal!)
                                  }
                                  disabled={isDownloadingInvoice}
                                >
                                  {isDownloadingInvoice ? (
                                    <Spinner className="h-4 w-4" />
                                  ) : (
                                    <Download className="h-4 w-4" />
                                  )}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Descargar</p>
                              </TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="outline"
                                  size="icon"
                                  onClick={() =>
                                    handleDetail(invoice.FolioFiscal!)
                                  }
                                >
                                  <FileText className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Detalle</p>
                              </TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  className={cn(
                                    "hidden",
                                    invoice.PagoRelacionado == 1 && "flex",
                                  )}
                                  variant="outline"
                                  size="icon"
                                  onClick={() =>
                                    handleDownloadRelatedFiles(invoice.DocSAP!)
                                  }
                                  disabled={isDownloadingRelatedInvoices}
                                >
                                  {isDownloadingRelatedInvoices ? (
                                    <Spinner className="h-4 w-4" />
                                  ) : (
                                    <Layers className="h-4 w-4" />
                                  )}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Descargar documentos relacionados</p>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>
                      </TableRow>

                      {isOpen && (
                        <TableRow className="border-b">
                          <TableCell
                            colSpan={15}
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
                                  {invoice.Subtotal.toLocaleString("es-MX", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  RETENCION
                                </div>
                                <div className="text-sm font-medium">
                                  {invoice.Retencion.toLocaleString("es-MX", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <div className="text-muted-foreground text-[11px] tracking-wide uppercase">
                                  IVA
                                </div>
                                <div className="text-sm font-medium">
                                  {invoice.IVA.toLocaleString("es-MX", {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}
                                </div>
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </Fragment>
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
        <AlertDialog open={openDialogDownload}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                ¿Estás seguro de descargar todos los comprobantes?
              </AlertDialogTitle>
              <AlertDialogDescription>
                Estás a punto de descargar más de 500 comprobantes. Este proceso
                puede tardar varios minutos y generará un archivo con todos los
                documentos filtrados.
                <br />
                <br />
                Confirma si deseas continuar con la descarga.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => setOpenDialogDownload((prev) => !prev)}
              >
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  setOpenDialogDownload(false);
                  handleDownloadFiles();
                }}
              >
                Sí, descargar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
};
