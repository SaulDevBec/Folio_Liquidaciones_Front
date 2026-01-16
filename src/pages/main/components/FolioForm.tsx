import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  type FolioRequestFormData,
  folioRequestSchema,
  type RequestFormProps,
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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const FolioForm = ({ onSubmit, isLoading }: RequestFormProps) => {
  const form = useForm<FolioRequestFormData>({
    resolver: zodResolver(folioRequestSchema),
    defaultValues: {
      rfcSolicitante: "",
      folio: "",
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Tipo de Solicitud y RFC Emisor */}
        <div className="grid grid-cols-1 gap-4 border-b pb-6 md:grid-cols-2">
          <FormField
            control={form.control}
            name="folio"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Folio Fiscal <span className="text-destructive">*</span>
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Ej: XXXXXXXX-XXXX-XXXX-XXXXXXXXXXXXXXXX"
                    {...field}
                    className="uppercase"
                    maxLength={50}
                  />
                </FormControl>
                <FormDescription className="text-xs">
                  Folio fiscal del CFDI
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
