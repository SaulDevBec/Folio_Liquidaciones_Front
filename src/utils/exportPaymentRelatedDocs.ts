import * as XLSX from "xlsx";
import type {
  InvoiceDetail,
  PaymentItem,
  RelatedDocument,
} from "@/interfaces/InvoiceDetail";

type ExportCtx = {
  invoiceData: InvoiceDetail;
  pago: PaymentItem;
  doc: RelatedDocument;
};

export type ExportColumnId =
  | "uuidPago"
  | "seriePago"
  | "folioPago"
  | "fechaPago"
  | "formaDePagoP"
  | "monedaP"
  | "tipoCambioP"
  | "montoPago"
  | "rfcReceptor"
  | "nombreReceptor"
  | "idDocumento"
  | "serieDR"
  | "folioDR"
  | "monedaDR"
  | "equivalenciaDR"
  | "numParcialidad"
  | "impSaldoAnt"
  | "impPagado"
  | "impSaldoInsoluto";

export type ExportColumnDef = {
  id: ExportColumnId;
  label: string;
  value: (ctx: ExportCtx) => unknown;
};

export const RELATED_DOCS_COLUMNS: ExportColumnDef[] = [
  {
    id: "uuidPago",
    label: "UUID Pago",
    value: ({ invoiceData }) =>
      invoiceData.complemento?.timbreFiscalDigital?.uuid ?? "",
  },
  {
    id: "seriePago",
    label: "Serie Pago",
    value: ({ invoiceData }) => invoiceData.serie ?? "",
  },
  {
    id: "folioPago",
    label: "Folio Pago",
    value: ({ invoiceData }) => invoiceData.folio ?? "",
  },

  {
    id: "fechaPago",
    label: "Fecha Pago",
    value: ({ pago }) => pago.fechaPago ?? "",
  },
  {
    id: "formaDePagoP",
    label: "Forma de Pago (P)",
    value: ({ pago }) => pago.formaDePagoP ?? "",
  },
  {
    id: "monedaP",
    label: "Moneda (P)",
    value: ({ pago }) => pago.monedaP ?? "",
  },
  {
    id: "tipoCambioP",
    label: "Tipo Cambio (P)",
    value: ({ pago }) => Number(pago.tipoCambioP ?? 0),
  },
  {
    id: "montoPago",
    label: "Monto (P)",
    value: ({ pago }) => Number(pago.monto ?? 0),
  },

  {
    id: "rfcReceptor",
    label: "RFC Receptor",
    value: ({ invoiceData }) => invoiceData.receptor?.rfc ?? "",
  },
  {
    id: "nombreReceptor",
    label: "Nombre Receptor",
    value: ({ invoiceData }) => invoiceData.receptor?.nombre ?? "",
  },

  {
    id: "idDocumento",
    label: "Id Documento",
    value: ({ doc }) => doc.idDocumento ?? "",
  },
  { id: "serieDR", label: "Serie (DR)", value: ({ doc }) => doc.serie ?? "" },
  { id: "folioDR", label: "Folio (DR)", value: ({ doc }) => doc.folio ?? "" },
  {
    id: "monedaDR",
    label: "Moneda (DR)",
    value: ({ doc }) => doc.monedaDR ?? "",
  },
  {
    id: "equivalenciaDR",
    label: "Equivalencia (DR)",
    value: ({ doc }) => Number(doc.equivalenciaDR ?? 0),
  },
  {
    id: "numParcialidad",
    label: "No. Parcialidad",
    value: ({ doc }) => Number(doc.numParcialidad ?? 0),
  },

  {
    id: "impSaldoAnt",
    label: "Saldo Anterior",
    value: ({ doc }) => Number(doc.impSaldoAnt ?? 0),
  },
  {
    id: "impPagado",
    label: "Importe Pagado",
    value: ({ doc }) => Number(doc.impPagado ?? 0),
  },
  {
    id: "impSaldoInsoluto",
    label: "Saldo Insoluto",
    value: ({ doc }) => Number(doc.impSaldoInsoluto ?? 0),
  },
];

export const RELATED_DOCS_DEFAULT_COLUMNS: ExportColumnId[] = [
  "uuidPago",
  "seriePago",
  "folioPago",
  "fechaPago",
  "formaDePagoP",
  "monedaP",
  "tipoCambioP",
  "montoPago",
  "idDocumento",
  "serieDR",
  "folioDR",
  "monedaDR",
  "equivalenciaDR",
  "numParcialidad",
  "impSaldoAnt",
  "impPagado",
  "impSaldoInsoluto",
];

export const RELATED_DOCS_ALL_COLUMNS: ExportColumnId[] =
  RELATED_DOCS_COLUMNS.map((c) => c.id);

function safeIsoForFileName(value: string) {
  return value.replaceAll(":", "-").replace("T", "_");
}

function buildRelatedDocsRows(
  invoiceData: InvoiceDetail,
  selected: ExportColumnId[],
) {
  const pagos = invoiceData.complemento?.pagos;
  const pagosList = pagos?.pago ?? [];

  const selectedDefs = RELATED_DOCS_COLUMNS.filter((c) =>
    selected.includes(c.id),
  );

  return pagosList.flatMap((pago) => {
    const doctos = pago.doctoRelacionado ?? [];
    return doctos.map((doc: any) => {
      const ctx: ExportCtx = { invoiceData, pago, doc };
      const row: Record<string, unknown> = {};
      for (const col of selectedDefs) {
        row[col.label] = col.value(ctx);
      }
      return row;
    });
  });
}

function writeRelatedDocsWorkbook(
  rows: Record<string, unknown>[],
  fileName: string,
) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "DoctosRelacionados");
  XLSX.writeFile(wb, fileName);
}

export function exportPaymentRelatedDocsQuickXlsx(invoiceData: InvoiceDetail) {
  const rows = buildRelatedDocsRows(invoiceData, RELATED_DOCS_DEFAULT_COLUMNS);

  const stampedAt =
    invoiceData.complemento?.timbreFiscalDigital?.fechaTimbrado ??
    invoiceData.fecha;
  const fileName = `DoctosRelacionados_${invoiceData.serie ?? ""}-${invoiceData.folio ?? ""}_${safeIsoForFileName(stampedAt!.toString())}.xlsx`;

  writeRelatedDocsWorkbook(rows, fileName);
}

export function exportPaymentRelatedDocsCustomXlsx(
  invoiceData: InvoiceDetail,
  selected: ExportColumnId[],
) {
  const cols = selected.length ? selected : RELATED_DOCS_DEFAULT_COLUMNS;
  const rows = buildRelatedDocsRows(invoiceData, cols);

  const stampedAt =
    invoiceData.complemento?.timbreFiscalDigital?.fechaTimbrado ??
    invoiceData.fecha;
  const fileName = `DoctosRelacionados_${invoiceData.serie ?? ""}-${invoiceData.folio ?? ""}_${safeIsoForFileName(stampedAt!.toString())}.xlsx`;

  writeRelatedDocsWorkbook(rows, fileName);
}
