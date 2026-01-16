import { z } from "zod";

// Schema base sin el refine para poder extenderlo
const baseFieldsSchema = z.object({
  tipoSolicitud: z.enum(
    ["Metadata", "CFDI", "PDF", "PDFCOCEMA", "TXTUUIDMASIVA"],
    {
      required_error: "Debes seleccionar un tipo de solicitud",
    },
  ),
  fechaInicial: z.date({
    required_error: "La fecha inicial es obligatoria",
  }),
  fechaFinal: z.date({
    required_error: "La fecha final es obligatoria",
  }),

  rfcSolicitante: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(val),
      "RFC inválido",
    ),
  rfcACuentaTerceros: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(val),
      "RFC inválido",
    ),
  tipoComprobante: z.string().optional(),
  estadoComprobante: z.string().optional(),
  complemento: z.string().optional(),
});

// Schema para emitidos con validación de fechas
export const baseRequestSchema = baseFieldsSchema.refine(
  (data) => data.fechaFinal >= data.fechaInicial,
  {
    message: "La fecha final debe ser mayor o igual a la fecha inicial",
    path: ["fechaFinal"],
  },
);

export type BaseRequestFormData = z.infer<typeof baseRequestSchema>;

// Schema específico para formulario de recibidos (incluye RfcReceptor)
export const emittedRequestSchema = baseFieldsSchema
  .extend({
    rfcEmisor: z
      .string({ required_error: "El RFC del emisor es obligatorio" })
      .min(1, "El RFC del emisor es obligatorio")
      .refine(
        (val) => !val || /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(val),
        "RFC inválido",
      ),
  })
  .refine((data) => data.fechaFinal >= data.fechaInicial, {
    message: "La fecha final debe ser mayor o igual a la fecha inicial",
    path: ["fechaFinal"],
  });

// Schema específico para formulario de recibidos (incluye RfcReceptor)
export const receivedRequestSchema = baseFieldsSchema
  .extend({
    rfcReceptor: z
      .string({ required_error: "El RFC del receptor es obligatorio" })
      .min(1, "El RFC del receptor es obligatorio")
      .refine(
        (val) => !val || /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(val),
        "RFC inválido",
      ),
    rfcEmisor: z
      .string()
      .optional()
      .refine(
        (val) => !val || /^[A-ZÑ&]{3,4}\d{6}[A-Z0-9]{3}$/.test(val),
        "RFC inválido",
      ),
  })
  .refine((data) => data.fechaFinal >= data.fechaInicial, {
    message: "La fecha final debe ser mayor o igual a la fecha inicial",
    path: ["fechaFinal"],
  });

export const folioRequestSchema = baseFieldsSchema
  .extend({
    folio: z
      .string({ required_error: "El folio es obligatorio" })
      .min(1, "El folio es obligatorio")
      .refine(
        (val) =>
          !val ||
          /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(
            val,
          ),
        "Folio Fiscal inválido",
      ),
  })
  .refine((data) => data.fechaFinal >= data.fechaInicial, {
    message: "La fecha final debe ser mayor o igual a la fecha inicial",
    path: ["fechaFinal"],
  });

export type ReceivedRequestFormData = z.infer<typeof receivedRequestSchema>;
export type EmittedRequestFormData = z.infer<typeof emittedRequestSchema>;

export type FolioRequestFormData = z.infer<typeof folioRequestSchema>;

// Interfaces para los props de los formularios
export interface RequestFormProps {
  onSubmit: (data: BaseRequestFormData) => void;
  isLoading?: boolean;
}

export interface ReceivedFormProps {
  onSubmit: (data: ReceivedRequestFormData) => void;
  isLoading?: boolean;
}
