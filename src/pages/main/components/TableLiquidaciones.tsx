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
  useDownloadExcel,
  useDownloadInvoice,
  useDownloadInvoices,
  useGetInvoicesPagedQuery,
  useGetRelatedInvoices,
} from "@/hooks/invoiceQueries.ts";

import {
  useGenerateTicketMutation,
  useGetBasesQuery,
  useGetConductorMutation,
  useGetLiquidacionQuery,
  useRejectTicketMutation,
  useStartLiqMutation
} from "@/hooks/liquidQueries"
import {
  AlertCircle,
  ArrowRight,
  CalendarIcon,
  CheckCircle,
  CheckCircleIcon,
  CircleAlertIcon,
  CircleX,
  ClipboardX,
  ClockIcon,
  DollarSign,
  FileTextIcon,
  Filter,
  InboxIcon,
  PauseCircleIcon,
  Search,
  Tag,
  UserRoundPlus,
  type LucideIcon,
} from "lucide-react";
import {
  Tooltip,
} from "@/components/ui/tooltip.tsx";
import React, { useEffect, useMemo, useState } from "react";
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
import { Spinner } from "@/components/ui/spinner.tsx";
import { useNavigate } from "react-router";
import { AlertDialog, AlertDialogOverlay, AlertDialogPortal } from "@radix-ui/react-alert-dialog";
import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog.tsx";
import type { Liquidacion, Totales } from "@/interfaces/Liquidacion";
import { Dialog, DialogContent, DialogFooter, DialogHeader } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useUserStore } from "@/stores/useUserStore";
import { Checkbox, CheckboxIndicator } from "@radix-ui/react-checkbox";
import { useQueryClient } from "@tanstack/react-query";
import type { Catalogos } from "@/interfaces/Catalogos";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import { useToast } from "@/utils/toastProvider";







const statusConfig: Record<string, string> = {
  "Liq. iniciada": "bg-blue-600/10 text-blue-600",
  Rechazo: "bg-red-600/10 text-red-600",
  Terminada: "bg-green-700/10 text-green-700",
  Proceso: "bg-yellow-500/10 text-yellow-600",
  Depositada: "bg-orange-500/10 text-orange-600",
  Detenida: "bg-orange-600/10 text-orange-700",
};

const statusIconMap: Record<string, LucideIcon> = {
  "En bandeja": InboxIcon,
  Proceso: ClockIcon,
  Terminada: CheckCircleIcon,
  Rechazo: CircleAlertIcon,
  Detenida: PauseCircleIcon,
  "Liq. iniciada": ArrowRight,
};


const FilterSchema = z.object({
  searchTerm: z.string().optional(),
  tipoComprobante: z.enum(["I", "E", "N", "P", "T"]).optional(),
  estatusPagado: z.enum(["0", "1", "2", "3"]).optional(),
  pagosRelacionados: z.string().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  entregaDocs: z.string().optional(),
  entregaDocsF: z.string().optional(),
  estatus: z.string().optional(),
  baseId: z.string(),
  rechazos: z.string(),
});

type FilterFormData = z.infer<typeof FilterSchema>;



type TableInvoicesProps = {
  tipoFactura: string;
  onTotales: (totales: Totales) => void;
};

export const TableLiquidaciones = ({ tipoFactura, onTotales }: TableInvoicesProps) => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const form = useForm<FilterFormData>({
    resolver: zodResolver(FilterSchema),
    defaultValues: {
      searchTerm: "",
      tipoComprobante: undefined,
      estatusPagado: undefined,
      startDate: "",
      endDate: "",
      entregaDocs: "",
      entregaDocsF: "",
      estatus: "",
      baseId: "",
      rechazos: ""
    },
  });

  const [openDialogDownload, setOpenDialogDownload] = useState(false);
  const [activeFilters, setActiveFilters] = useState<FilterFormData>(
    form.getValues(),
  );

  const [allLiquid, setAllLiquid] = useState<Liquidacion[]>([]);
  const [bases, setBases] = useState<Catalogos[]>([]);

  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const [search, setSearch] = useState("");


  const [openMF, setOpenMF] = useState(false);
  const [openRF, setOpenRF] = useState(false);
  const [openAlert, setOpenAlert] = useState(false);



  const [totalPages, setTotalPages] = useState(0);

  const [currentPage, setCurrentPage] = useState(1);
  const [folioGenerado, setFolioGenerado] = useState<string | undefined>(undefined);
  const itemsPerPage = 15;

  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [numeroEmpleado, setNumeroEmpleado] = useState("");
  const [observaciones, setObservaciones] = useState("");

  const [folioSelected, setFolioSelected] = useState<string | undefined>(undefined);


  const activeFiltersCount =
    Object.values(activeFilters).filter(Boolean).length;

  const {
    refetch,
  } = useDownloadExcel({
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

  const { mutateAsync: downloadInvoice } =
    useDownloadInvoice();

  const options = ["Asistencia", "KM", "Diesel", "Transp (A,C)", "Vales", "Drive", "Cargos no reconocidos", "Descuentos por INFONAVIT \ FONACOT"];
  const today = new Date();


  const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);

  const [selected, setSelected] = useState<string[]>([]);

  const [nombreConductor, setNombreConductor] = useState("");
  const [baseConductor, setBaseConductor] = useState("");

  const [mensaje, setMensaje] = useState("");


  const {
    mutateAsync: downloadRelatedInvoices,
    isPending: isDownloadingRelatedInvoices,
  } = useGetRelatedInvoices();

  const {
    refetch: refetchInvoices,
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

  const { data, isError, error } = useGetInvoicesPagedQuery({
    env: "PRD",
    page: currentPage,
    pageSize: itemsPerPage,
    tipoFactura: tipoFactura,
    searchTerm: activeFilters.searchTerm?.trim(),
    tipoComprobante: activeFilters.tipoComprobante,
    estatusPagado: activeFilters.estatusPagado,
    fechaDesde: activeFilters.startDate,
    fechaHasta: activeFilters.endDate,
  });


  const formatDate = (fecha: any) => {
    if (!fecha) return "";

    const partes = fecha.toISOString().split("T")[0].split("-");
    if (partes.length !== 3) return fecha;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };



  const userData = useUserStore((state) => state.user);

  const [filters, setFilters] = useState({
    estatus: "",
    entregaDocs: formatDate(firstDayOfMonth),
    entregaDocsFin: formatDate(today),
    unidadesOrganizativas: userData?.idUnidadOrganizativa,
    IdUnidadOrganizativa: userData?.idUnidadOrganizativa,
    Rechazos: "",
  });



  const { mutate: generateTicket, isPending } = useGenerateTicketMutation();

  const { mutate: getConductor, isPending: isPendingConductor } = useGetConductorMutation();

  const { mutate: rejectTicket, isPending: isrejectPending } = useRejectTicketMutation();

  const { mutate: startLiq, isPending: isStartLiqPending } = useStartLiqMutation();


  const queryClient = useQueryClient();

  const { data: liquidacionData, isLoading: isLiquidacionLoading,
    refetch: refetchLiquidacion } = useGetLiquidacionQuery({
      env: "PRD",
      Circuito: filters.estatus,
      EntregaDocumentos: filters.entregaDocs,
      EntregaDocumentosFin: filters.entregaDocsFin,
      UnidadOrganizativa: filters.unidadesOrganizativas,
      idUnidadOrganizativa: filters.IdUnidadOrganizativa,
      Rechazos: filters.Rechazos
    });

  const { data: basesData } = useGetBasesQuery({
    UnidadesOrganizativas: userData?.unidadesOrganizativas
  });







  useEffect(() => {
    if (!basesData) return;
    setBases(basesData.data);
  }, [basesData]);


  useEffect(() => {
    if (!liquidacionData) return;

    setAllLiquid(liquidacionData.data.liquidacion);
    onTotales({
      ...liquidacionData.data.totales,
      FechaIni: filters.entregaDocs,
      FechaFin: filters.entregaDocsFin,
    });

  }, [liquidacionData, filters]);

  useEffect(() => {
    if (data) {

      setTotalPages(Math.ceil(data.data.total / itemsPerPage));
    }
  }, [data]);





  const onSubmit = async (data: FilterFormData) => {


    try {

      setActiveFilters(data);


      setFilters((prev) => ({
        ...prev,
        estatus: data.estatus || "",
        entregaDocs: data.entregaDocs ? formatFecha(data.entregaDocs) : formatDate(firstDayOfMonth),
        entregaDocsFin: data.entregaDocsF ? formatFecha(data.entregaDocsF) : formatDate(today),
        unidadesOrganizativas: data.baseId === "0" ? userData?.unidadesOrganizativas : data.baseId ? data.baseId : userData?.idUnidadOrganizativa,
        IdUnidadOrganizativa: data.baseId,
        Rechazos: data.rechazos
      }));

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
      rechazos: "",
      baseId: "",
      entregaDocs: "",
      entregaDocsF: "",
      estatus: "",

    };

    form.reset(defaultValues);
    setIsFiltersOpen(false);
    setActiveFilters(defaultValues);
    setCurrentPage(1);

    setFilters({
      entregaDocs: formatDate(firstDayOfMonth),
      entregaDocsFin: formatDate(today),
      Rechazos: "",
      estatus: "",
      unidadesOrganizativas: userData?.idUnidadOrganizativa,
      IdUnidadOrganizativa: userData?.idUnidadOrganizativa
    })
    queryClient.invalidateQueries({
      queryKey: ["liquid"],
    });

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


  const handleSearchCon = (e: React.FormEvent) => {
    e.preventDefault();
    getConductor({
      env: "PRD",
      Id: Number(numeroEmpleado),
      UnidadesOrganizativas: userData?.idUnidadOrganizativa,
      Description: ""
    }, {
      onSuccess: (res) => {
        if (res.data) {
          setNombreConductor(res.data.Nombre)
          setBaseConductor(res.data.UnidadesOrganizativas)

        } else {
          showToast("El número conductor ingresado no pertenece a tu organización \n o se encuentra dado de baja", "warning")
        }

      }, onError: (err) => {
        console.error("ERROR MUTATION", err);
      },
    }
    )
  }

  const handleReject = (e: React.FormEvent) => {

    e.preventDefault();
    rejectTicket(
      {
        env: "PRD",
        FolioLiquidacion: folioSelected,
        Motivos: selected,

      },
      {
        onSuccess: (res) => {

          if (res.error) {

            if (res.data.FolioLiquidacion == "Folio rechazado.") {
              queryClient.invalidateQueries({
                queryKey: ["liquid"],
              });
              setFolioSelected("");


              setOpenRF(false);
              showToast("¡Se asignaron los rechazos!", "success");
            } else if (res.data.FolioLiquidacion == "No rechazable. Folio ya liquidado.") {
              showToast("No se pueden asignar rechazos a un folio liquidado!", "warning");

            } else {
              showToast("¡Ocurrió un error al asignar los rechazos!", "danger");
              setMensaje(res.message)

            }
            setSelected([]);

          }

        },
        onError: (err) => {
          console.error("ERROR MUTATION", err);
        },
      }
    );
  };

  const handleStartLiq = () => {

    startLiq(
      {

        FolioLiquidacion: folioSelected,
        EjecutivoLiq: userData?.employee.employeePersonalDataDto.nombre + " " + userData?.employee.employeePersonalDataDto.apellidoPaterno + " " + userData?.employee.employeePersonalDataDto.apellidoMaterno,
        idEjecutivoLiq: userData?.idEmpleado,
        UsuarioLiquidacion: userData?.idUsuario
      },
      {
        onSuccess: (res) => {


          if (res.data == true) {

            showToast("¡Liquidación iniciada!", "success");
            setFolioSelected("");
            refetchLiquidacion();
          }
        },
        onError: (err) => {
          console.error("ERROR MUTATION", err);
        },
      }
    );
  };

  const rejectMap = {
    Asistencia: "Asistencia",
    Km: "KM",
    Diesel: "Diesel",
    Transp: "Transp (A,C)",
    Vales: "Vales",
    Drive: "Drive",
    Cargos: "Cargos no reconocidos",
    Infonavit: "Descuentos por INFONAVIT \\ FONACOT",
  }

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();



    generateTicket(
      {
        env: "PRD",
        IdConductor: numeroEmpleado,
        Observaciones: observaciones,
        idUnidadOrganizativa: baseConductor,
        UsuarioRegistro: userData?.idUsuario,
      },
      {
        onSuccess: (res) => {
          setFolioGenerado(res.data.FolioLiquidacion)
          setMensaje(res.exists)
          refetchLiquidacion();

          if (res.exists == "0")
            showToast("Folio generado con éxito!", "success");
          else if (res.exists == "1")
            showToast("Folio existente!", "warning");
          else
            showToast("Ocurrió un error al generar el folio", "danger");

          setNumeroEmpleado("");
          setObservaciones("");
          //setOpenMF(false);
        },
        onError: (err) => {
          console.error("ERROR MUTATION", err);
        },
      }
    );
  };

  const filteredData = useMemo(() => {
    if (!search.trim()) return allLiquid;

    const term = search.toLowerCase();

    return allLiquid.filter((liq) =>
      [
        liq.FolioLiquidacion,
        liq.Conductor,
        liq.EjecutivoLiq,
        liq.UnidadOrganizativa,
        liq.Circuito
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [allLiquid, search]);

  const paginatedData = useMemo(() => {
    const start = pageIndex * pageSize;
    return filteredData.slice(start, start + pageSize);
  }, [filteredData, pageIndex, pageSize]);

  useEffect(() => {
    setPageIndex(0);
  }, [search]);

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

  const toggleOption = (option: string) => {
    setSelected(prev =>
      prev.includes(option)
        ? prev.filter(o => o !== option)
        : [...prev, option]
    );
  };

  const currentTipoComprobante = form.watch("tipoComprobante");
  const currentStatusPagado = form.watch("estatusPagado");
  const startDate = form.watch("startDate");

  const handleDetail = (id: string) => {
    navigate(`/bovedaFiscal/detalle/${id.toLowerCase()}`);
  };

  const [open, setOpen] = useState(false);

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

  const formatFecha = (fecha?: string | null): string | null => {
    if (!fecha) return null;

    fecha = fecha.split("T")[0];
    const partes = fecha.split("-");
    if (partes.length !== 3) return fecha;

    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  };


  return (
    <Card className="border-border/50 bg-pp-bg rounded-sm shadow-sm">


      <AlertDialog open={openAlert} onOpenChange={setOpenAlert}>
        <AlertDialogPortal>
          <AlertDialogOverlay className="overlay" />
          <AlertDialogContent className="content">
            <AlertDialogTitle>

              <div className="flex items-center gap-2">
                <CircleX className="h-5 w-5" />
                <h2 className="text-lg leading-none font-semibold">Error</h2>
              </div>
            </AlertDialogTitle>

            <AlertDialogDescription>
              {mensaje}
            </AlertDialogDescription>

            <AlertDialogAction asChild>
              <button>Cerrar</button>
            </AlertDialogAction>
          </AlertDialogContent>
        </AlertDialogPortal>
      </AlertDialog>


      <Dialog open={openMF} onOpenChange={setOpenMF}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="border-b pb-4">
            <div className="flex items-center gap-2">
              <Tag className="h-5 w-5" />
              <h2 className="text-lg leading-none font-semibold">Generar folio</h2>
            </div>
          </DialogHeader>

          <form onSubmit={handleGenerate} className="space-y-4">
            {/* Número de empleado */}
            <div className="space-y-1">
              <Label htmlFor="empleado"> {nombreConductor ? "Conductor: " + nombreConductor : "Número de conductor: "}</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="empleado"
                  value={numeroEmpleado}
                  onChange={(e) => setNumeroEmpleado(e.target.value)}
                  placeholder="Ej. 12345"
                  required
                  className="flex-1"
                />

                <Button onClick={handleSearchCon} title="Buscar conductor" disabled={isPendingConductor}>
                  {isPendingConductor ? <Spinner /> : <UserRoundPlus></UserRoundPlus>}

                </Button>
              </div>
            </div>

            {/* Observaciones */}
            <div className="space-y-1">
              <Label htmlFor="observaciones">Observaciones</Label>
              <Input
                id="observaciones"
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                maxLength={50}
                placeholder="Escribe las observaciones..."
                required
              />
            </div>


            {folioGenerado ?
              <div className="space-y-1 items-center text-center">
                <Label className="text-center block" >{mensaje == "1" ? "Folio existente" : "Folio generado exitosamente"}:</Label>
                <Badge variant="secondary" className="font-mono text-sm">
                  {folioGenerado}
                </Badge>
              </div> : ""}


            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={isPending}
                onClick={() => {
                  setFolioGenerado("")
                  setOpenMF(false)
                  queryClient.invalidateQueries({
                    queryKey: ["liquid"],
                  });

                }}
              >
                Cancelar

              </Button>
              <Button type="submit" disabled={isPending || nombreConductor == ""}>
                {isPending ? <Spinner /> : "Generar"}

              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={openRF} onOpenChange={setOpenRF}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="border-b pb-4">

            <div className="flex items-center gap-2">
              <ClipboardX className="h-6 w-6" />
              <h2 className="text-lg leading-none font-semibold">Asignar rechazos</h2>
            </div>
          </DialogHeader>

          <form onSubmit={handleReject} className="space-y-4">
            {/* Número de empleado */}
            <div className="space-y-1">
              <Label htmlFor="">Selecciona los rechazos</Label>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger className=" w-full px-4 py-2 border rounded w-64 text-left">
                  {selected.length > 0 ? selected.join(", ") : "Selecciona opciones"}
                </PopoverTrigger>

                <PopoverContent side="bottom"
                  align="start" className=" w-full bg-white border rounded shadow p-2 w-64 w-[var(--radix-popover-trigger-width)]">
                  {options.map(option => (
                    <label key={option} className="flex items-center space-x-2 cursor-pointer px-2 py-1 hover:bg-gray-100 rounded">
                      <Checkbox
                        checked={selected.includes(option)}
                        onCheckedChange={() => toggleOption(option)}
                        className=" w-4 h-4 border rounded flex items-center justify-center"
                      >
                        <CheckboxIndicator className="text-xs leading-none">
                          ✓
                        </CheckboxIndicator>
                      </Checkbox>
                      <span>{option}</span>
                    </label>
                  ))}
                </PopoverContent>
              </Popover>


            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                disabled={isrejectPending}
                onClick={() => {
                  setFolioGenerado("")
                  setOpenRF(false)
                }}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={selected.length < 1 || isrejectPending}>
                {isrejectPending ? <Spinner /> : "Confirmar"}

              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>




      <CardHeader className="border-border/50 border-b">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">
              Reporte de liquidaciones
            </CardTitle>
            <CardDescription className="text-base">
              Gestiona y visualiza todas tus liquidaciones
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
                                placeholder="Buscar..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className={"h-11 pl-8"}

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
                          Filtrar por base
                        </DropdownMenuLabel>
                        <FormField
                          control={form.control}
                          name="baseId"
                          render={({ field }) => (
                            <FormItem className="px-2 py-1 w-full">
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <FormControl>
                                  <SelectTrigger className="h-8 text-xs w-full">
                                    <SelectValue placeholder="Seleccionar base" />
                                  </SelectTrigger>
                                </FormControl>

                                <SelectContent align="start">
                                  {bases?.map((base) => (
                                    <SelectItem
                                      key={base.Id}
                                      value={String(base.Id)}
                                      className="w-full min-w-[var(--radix-select-trigger-width)]"
                                    >
                                      {base.Description}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />


                        <DropdownMenuSeparator />
                        <DropdownMenuLabel className="text-xs font-semibold">
                          Filtrar por
                        </DropdownMenuLabel>

                        <FormField
                          control={form.control}
                          name="estatus"
                          render={({ field }) => (
                            <>
                              <DropdownMenuCheckboxItem
                                checked={field.value === "LIQUIDADO"}
                                onCheckedChange={() =>
                                  field.onChange(field.value === "LIQUIDADO" ? "" : "LIQUIDADO")
                                }
                                onSelect={(e) => e.preventDefault()}
                              >
                                Liquidado
                              </DropdownMenuCheckboxItem>

                              <DropdownMenuCheckboxItem
                                checked={field.value === "NO_LIQUIDADO"}
                                onCheckedChange={() =>
                                  field.onChange(field.value === "NO_LIQUIDADO" ? "" : "NO_LIQUIDADO")
                                }
                                onSelect={(e) => e.preventDefault()}
                              >
                                No Liquidado
                              </DropdownMenuCheckboxItem>
                            </>
                          )}
                        />

                        <DropdownMenuSeparator />

                        <DropdownMenuLabel className="text-xs font-semibold">
                          Filtrar por
                        </DropdownMenuLabel>

                        <FormField
                          control={form.control}
                          name="rechazos"
                          render={({ field }) => (
                            <>
                              <DropdownMenuCheckboxItem
                                checked={field.value === "RECHAZO"}
                                onCheckedChange={() =>
                                  field.onChange(field.value === "RECHAZO" ? "" : "RECHAZO")
                                }
                                onSelect={(e) => e.preventDefault()}
                              >
                                Con rechazos
                              </DropdownMenuCheckboxItem>

                              <DropdownMenuCheckboxItem
                                checked={field.value === "NO_RECHAZO"}
                                onCheckedChange={() =>
                                  field.onChange(field.value === "NO_RECHAZO" ? "" : "NO_RECHAZO")
                                }
                                onSelect={(e) => e.preventDefault()}
                              >
                                Sin rechazos
                              </DropdownMenuCheckboxItem>
                            </>
                          )}
                        />

                        <DropdownMenuSeparator />
                        {/* Filtro por Fecha */}
                        <DropdownMenuLabel className="text-xs font-semibold">
                          Entrega de documentos
                        </DropdownMenuLabel>
                        <div className="space-y-2 px-2 py-2">
                          <FormField
                            control={form.control}
                            name="entregaDocs"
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
                            name="entregaDocsF"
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
                      onClick={() => {
                        setOpenMF(true)
                        setFolioGenerado("");
                        setNombreConductor("")
                        setNumeroEmpleado("");
                      }}

                    >
                      <FileTextIcon className="h-4 w-4" />

                      Generar folio
                    </Button>


                  </div>
                </div>
              </div>
            </div>
          </form>
        </Form>
      </CardHeader>
      <CardContent>
        {isLiquidacionLoading ? (
          <LoadingSkeleton />
        ) : (
          <div>
            <Table>
              <TableCaption></TableCaption>
              <TableHeader>
                <TableRow className="border-border/50 border-b hover:bg-transparent">
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Acciones
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Folio Liq.
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Ejecutivo de operaciones
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Conductor
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Unidad Organizativa
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Circuito
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Ejecutivo de Liquidación
                  </TableHead>

                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Estatus
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Asistencia
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-right text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Kilómetros
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-right text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Diésel
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-right text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Transporte
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-right text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Vales
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Drive
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-right text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Cargos No Reconocidos
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-right text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Descuentos Info. Financiera
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-left text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    No. Liquidación
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Entrega de Documentos
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Fecha Inicio
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Previo a Liquidación
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Transferencia FI <br></br> (Aceptación del conductor)
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Resultado de Liquidación
                  </TableHead>
                  <TableHead className="text-primary bg-muted/30 h-11 px-4 py-3 text-center text-xs font-semibold tracking-wider whitespace-nowrap uppercase">
                    Fecha Depósito Conductor
                  </TableHead>

                </TableRow>

              </TableHeader>
              <TableBody className="!custom-scrollbar !scrollbar-thin">
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={21} className="text-center py-6">
                      No hay información
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((liq, index) => (
                    <TableRow
                      key={liq.FolioLiquidacion ?? index}
                      className="border-border/50 border-b hover:bg-muted/20"
                    >
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">


                          {liq.Estatus == "Liq. iniciada" || liq.Estatus == "Rechazo"   ? 
 
                            <Button size="sm" variant="outline" onClick={() => {
                              setOpenRF(true)

                              setFolioSelected(liq.FolioLiquidacion)
                              const preselected = []

                              if (liq.Asistencia) preselected.push(rejectMap.Asistencia)
                              if (liq.Km) preselected.push(rejectMap.Km)
                              if (liq.Diesel) preselected.push(rejectMap.Diesel)
                              if (liq.Transp) preselected.push(rejectMap.Transp)
                              if (liq.Vales) preselected.push(rejectMap.Vales)
                              if (liq.Drive) preselected.push(rejectMap.Drive)
                              if (liq.CargosNoReconocidos) preselected.push(rejectMap.Cargos)
                              if (liq.DescuentosInfoFanc) preselected.push(rejectMap.Infonavit)

                              setSelected(preselected)
                            }
                            }>
                              <ClipboardX className="h-4 w-4" />

                            </Button>: ""
                          }



                          {liq.Estatus == "En bandeja" ?
                            <Tooltip >
                              <Button size="sm" variant="outline" onClick={() => {

                                setFolioSelected(liq.FolioLiquidacion)
                                handleStartLiq()
                              }}>
                                <DollarSign className="h-4 w-4" />
                              </Button>
                            </Tooltip>
                            : ""}
                        </div>

                      </TableCell>
                      <TableCell>{liq.FolioLiquidacion ?? "-"}</TableCell>
                      <TableCell>{liq.EjecutivoOper ?? "-"}</TableCell>
                      <TableCell>{liq.Conductor ?? "-"}</TableCell>
                      <TableCell className="text-center">{liq.UnidadOrganizativa ?? "-"}</TableCell>
                      <TableCell>{liq.Circuito ?? "-"}</TableCell>
                      <TableCell>{liq.EjecutivoLiq ?? "-"}</TableCell>

                      <TableCell className="text-center">
                        {liq.Estatus && (() => {
                          const status = liq.Estatus;
                          const Icon = statusIconMap[status];

                          return (
                            <Badge
                              variant="outline"
                              className={`flex items-center justify-center gap-1 ${statusConfig[status]}`}
                            >
                              <Icon className="w-4 h-4" />
                              {status}
                            </Badge>
                          );
                        })()}
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {liq.Asistencia ? (
                            <>

                              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 border">Rechazo</Badge>
                            </>
                          ) : (
                            <>

                              <AlertCircle className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                              <Badge className="bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800">No aplica</Badge>
                            </>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {liq.Km ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 border">Rechazo</Badge>

                            </>
                          ) : (
                            <>

                              <AlertCircle className="h-4 w-4 text-slate-600 dark:text-slate-400" />
                              <Badge className="bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800">No aplica</Badge>
                            </>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {liq.Diesel ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 border">Rechazo</Badge>

                            </>
                          ) : (
                            <>

                              <AlertCircle className="h-4 w-4 text-light-600 dark:text-light-400" />
                              <Badge className="bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800">No aplica</Badge>
                            </>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {liq.Transp ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 border">Rechazo</Badge>

                            </>
                          ) : (
                            <>

                              <AlertCircle className="h-4 w-4 text-light-600 dark:text-light-400" />
                              <Badge className="bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800">No aplica</Badge>
                            </>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {liq.Vales ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 border">Rechazo</Badge>

                            </>
                          ) : (
                            <>

                              <AlertCircle className="h-4 w-4 text-light-600 dark:text-light-400" />
                              <Badge className="bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800">No aplica</Badge>
                            </>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {liq.Drive ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 border">Rechazo</Badge>

                            </>
                          ) : (
                            <>

                              <AlertCircle className="h-4 w-4 text-light-600 dark:text-light-400" />
                              <Badge className="bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800">No aplica</Badge>
                            </>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {liq.CargosNoReconocidos ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 border">Rechazo</Badge>

                            </>
                          ) : (
                            <>

                              <AlertCircle className="h-4 w-4 text-light-600 dark:text-light-400" />
                              <Badge className="bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800">No aplica</Badge>
                            </>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center justify-center gap-2">
                          {liq.DescuentosInfoFanc ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                              <Badge className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 border">Rechazo</Badge>

                            </>

                          ) : (
                            <>

                              <AlertCircle className="h-4 w-4 text-light-600 dark:text-light-400" />
                              <Badge className="bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800">No aplica</Badge>
                            </>

                          )}
                        </div>
                      </TableCell>


                      <TableCell>{liq.NoLiq ?? "-"}</TableCell>

                      <TableCell className="text-center">
                        {liq.EntregaDocumentos ?? "-"}
                      </TableCell>

                      <TableCell className="text-center">
                        {liq.Inicio ?? "-"}
                      </TableCell>

                      <TableCell className="text-center">
                        {liq.PrevioLiq ?? "-"}
                      </TableCell>

                      <TableCell className="text-center">
                        {liq.TransferenciaFl ?? "-"}
                      </TableCell>

                      <TableCell className="text-center">
                        {liq.ResultadoLiq ?? "-"}
                      </TableCell>

                      <TableCell className="text-center">
                        {liq.FechaDepositoConductor ?? "-"}
                      </TableCell>


                    </TableRow>
                  ))
                )}

              </TableBody>
              <TableFooter>
                <TableRow></TableRow>
              </TableFooter>
            </Table>

            <div className="flex items-center justify-between py-4">
              <span className="text-sm text-muted-foreground">
                Página {pageIndex + 1} de {Math.ceil(filteredData.length / pageSize)} —{" "}
                {filteredData.length} resultados
              </span>

              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={pageIndex === 0}
                  onClick={() => setPageIndex((prev) => prev - 1)}
                >
                  Anterior
                </Button>

                <Button
                  size="sm"
                  variant="outline"
                  disabled={(pageIndex + 1) * pageSize >= allLiquid.length}
                  onClick={() => setPageIndex((prev) => prev + 1)}
                >
                  Siguiente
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
