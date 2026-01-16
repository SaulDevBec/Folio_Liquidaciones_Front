import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
  type ReceivedFormProps,
  type ReceivedRequestFormData,
  receivedRequestSchema,
} from "@/types/RequestForm";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";

const tipoSolicitudDescriptions: Record<string, string> = {
  Metadata: "Descarga únicamente los metadatos del comprobante",
  CFDI: "Descarga el archivo XML del comprobante",
  PDF: "Descarga la representación impresa en PDF",
  PDFCOCEMA: "Descarga PDF con código de barras y marca de agua",
  TXTUUIDMASIVA: "Descarga archivo de texto con UUIDs masivos",
};

export const ReceivedForm = ({ onSubmit, isLoading }: ReceivedFormProps) => {
  const form = useForm<ReceivedRequestFormData>({
    resolver: zodResolver(receivedRequestSchema),
    defaultValues: {
      tipoSolicitud: undefined,
      fechaInicial: undefined,
      fechaFinal: undefined,
      rfcEmisor: "",
      rfcReceptor: "",
      rfcSolicitante: "",
      rfcACuentaTerceros: "",
      tipoComprobante: "Todos",
      estadoComprobante: "",
      complemento: "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Tipo de Solicitud */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            control={form.control}
            name="tipoSolicitud"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Tipo de Solicitud <span className="text-destructive">*</span>
                </FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Selecciona el tipo de archivo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="Metadata">Metadata</SelectItem>
                      <SelectItem value="CFDI">CFDI (XML)</SelectItem>
                      <SelectItem value="PDF">PDF</SelectItem>
                      <SelectItem value="PDFCOCEMA">PDF con COCEMA</SelectItem>
                      <SelectItem value="TXTUUIDMASIVA">
                        TXT UUID Masiva
                      </SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
                {field.value && (
                  <FormDescription className="text-xs">
                    {tipoSolicitudDescriptions[field.value]}
                  </FormDescription>
                )}
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="rfcReceptor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  RFC Receptor <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ej: XAXX010101000"
                    {...field}
                    className="uppercase"
                    maxLength={13}
                  />
                </FormControl>
                <FormDescription className="text-xs">
                  RFC del receptor del comprobante
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Fechas (Obligatorias) */}
        <div className="grid grid-cols-1 gap-4 border-b pb-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="fechaInicial"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>
                  Fecha Inicial <span className="text-destructive">*</span>
                </FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value
                          ? format(field.value, "PPP", { locale: es })
                          : "Selecciona una fecha"}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      locale={es}
                      disabled={(date) => date > new Date()}
                    />
                  </PopoverContent>
                </Popover>
                <FormDescription className="text-xs">
                  Fecha desde la cual se solicitarán los comprobantes
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="fechaFinal"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>
                  Fecha Final <span className="text-destructive">*</span>
                </FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {field.value
                          ? format(field.value, "PPP", { locale: es })
                          : "Selecciona una fecha"}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      locale={es}
                      disabled={(date) => date > new Date()}
                    />
                  </PopoverContent>
                </Popover>
                <FormDescription className="text-xs">
                  Fecha hasta la cual se solicitarán los comprobantes
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Campos Opcionales */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">
            Filtros Adicionales{" "}
            <span className="text-muted-foreground text-sm font-normal">
              (Opcionales)
            </span>
          </h3>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="rfcEmisor"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>RFC Emisor</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: XAXX010101000"
                      {...field}
                      className="uppercase"
                      maxLength={13}
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    RFC del emisor del comprobante
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="rfcSolicitante"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>RFC Solicitante</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: XAXX010101000"
                      {...field}
                      className="uppercase"
                      maxLength={13}
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    RFC de quien solicita la descarga
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="rfcACuentaTerceros"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>RFC A Cuenta de Terceros</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Ej: XAXX010101000"
                      {...field}
                      className="uppercase"
                      maxLength={13}
                    />
                  </FormControl>
                  <FormDescription className="text-xs">
                    RFC del tercero por cuenta de quien se emite
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="tipoComprobante"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tipo de Comprobante</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un tipo" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Todos">Todos</SelectItem>
                      <SelectItem value="I">Liquidado</SelectItem>
                      <SelectItem value="E">No Liquidado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription className="text-xs">
                    Tipo de CFDI a descargar
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="estadoComprobante"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado del Comprobante</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un estado" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Vigente">Vigente</SelectItem>
                      <SelectItem value="Cancelado">Cancelado</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription className="text-xs">
                    Estado actual del comprobante
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="complemento"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Complemento</FormLabel>
                  <FormControl>
                    <Input placeholder="Ej: timbre, nomina" {...field} />
                  </FormControl>
                  <FormDescription className="text-xs">
                    Complemento específico a buscar
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Botones de acción */}
        <div className="flex justify-end gap-4 border-t pt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => form.reset()}
            disabled={isLoading}
          >
            Limpiar
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? "Enviando..." : "Enviar Solicitud"}
          </Button>
        </div>
      </form>
    </Form>
  );
};
