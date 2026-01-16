import { Label } from "@/components/ui/label.tsx";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InfoIcon } from "lucide-react";
import { useState } from "react";
import { EmittedForm } from "@/pages/main/components/EmittedForm";
import type { BaseRequestFormData } from "@/types/RequestForm";
import { ReceivedForm } from "../components/ReceivedForm";
import { FolioForm } from "@/pages/main/components/FolioForm.tsx";

export const NewRequest = () => {
  const [selectedType, setSelectedType] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const descriptions: Record<string, string> = {
    emitidos:
      "Solicita la descarga de CFDIs o Metadata de comprobantes emitidos.",
    recibidos:
      "Solicita la descarga de CFDIs o Metadata de comprobantes recibidos.",
    folio: "Solicita la descarga de un CFDI específico.",
  };

  const handleFormSubmit = async (data: BaseRequestFormData) => {
    setIsLoading(true);
    console.log("Datos del formulario:", {
      tipoDescarga: selectedType,
      ...data,
    });

    try {
      // Aquí harías la llamada a tu API
      // await submitRequest({ tipoDescarga: selectedType, ...data });

      // Simulamos una llamada asíncrona
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log("Solicitud enviada exitosamente");
    } catch (error) {
      console.error("Error al enviar la solicitud:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <div className={"bg-pp-bg rounded-sm border px-8 py-4 shadow"}>
        <h1 className={"mt-4 mb-12 text-2xl font-medium"}>Nueva Solicitud</h1>

        {/* Selector de tipo de solicitud */}
        <div className="mb-6 w-full border-b pb-6">
          <div className={"mb-4 space-y-2"}>
            <Label>Tipo de Solicitud</Label>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full max-w-md">
                <SelectValue placeholder="Selecciona un tipo de solicitud" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="emitidos">Emitidos</SelectItem>
                  <SelectItem value="recibidos">Recibidos</SelectItem>
                  <SelectItem value="folio">Folio</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </div>

          {selectedType && (
            <div className="bg-muted/50 mt-4 flex gap-3 rounded-lg border p-4">
              <InfoIcon className="text-primary mt-0.5 h-5 w-5 flex-shrink-0" />
              <p className="text-muted-foreground text-sm">
                {descriptions[selectedType]}
              </p>
            </div>
          )}

          {!selectedType && (
            <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/20">
              <p className="mb-2 text-sm font-medium">Opciones disponibles:</p>
              <ul className="text-muted-foreground space-y-2 text-sm">
                <li>
                  <span className="text-foreground font-semibold">
                    • Emitidos:
                  </span>{" "}
                  Descarga CFDIs o Metadata de comprobantes emitidos
                </li>
                <li>
                  <span className="text-foreground font-semibold">
                    • Recibidos:
                  </span>{" "}
                  Descarga CFDIs o Metadata de comprobantes recibidos
                </li>
                <li>
                  <span className="text-foreground font-semibold">
                    • Folio:
                  </span>{" "}
                  Descarga un CFDI específico
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* Renderizado condicional de formularios */}
        {selectedType === "emitidos" && (
          <div className="p-2">
            <EmittedForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>
        )}

        {selectedType === "recibidos" && (
          <div className="p-2">
            <ReceivedForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>
        )}

        {selectedType === "folio" && (
          <div className="p-2">
            <FolioForm onSubmit={handleFormSubmit} isLoading={isLoading} />
          </div>
        )}
      </div>
    </div>
  );
};
