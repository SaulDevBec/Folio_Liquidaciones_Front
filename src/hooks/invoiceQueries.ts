import { useMutation, useQuery } from "@tanstack/react-query";
import type { ApiResponse } from "@/types/api.ts";
import { invoiceService } from "@/services/invoiceService";
import type {
  Invoice,
  InvoiceSapvSat,
  PagedResult,
} from "@/interfaces/Invoice";
import type { InvoicesPagedReq } from "@/Request/InvoicesPagedReq.ts";
import type { DownloadFile } from "@/interfaces/DownloadExcel";
import type { DownloadInvoice } from "@/interfaces/DownloadInvoice";
import type { InvoiceDetailResponse } from "@/interfaces/InvoiceDetail";
import type { UnsignedInvoicesReq } from "@/Request/UnsignedInvoicesReq";
import type { UnsignedInvoice } from "@/interfaces/UnsignedInvoice";

export const useGetInvoicesQuery = (env: string) => {
  return useQuery<ApiResponse<PagedResult<Invoice>>, Error>({
    queryKey: ["invoices", env], // La clave única para caché
    queryFn: () => invoiceService.getInvoices({ env }),
    // Opcional: evitar re-fetching automático si no es necesario
    staleTime: 1000 * 60 * 5, // 5 minutos
  });
};

export const useGetInvoicesPagedQuery = (args: InvoicesPagedReq) => {
  return useQuery<ApiResponse<PagedResult<Invoice>>, Error>({
    queryKey: [
      "invoicesPaged",
      args.env,
      args.searchTerm,
      args.page,
      args.tipoFactura,
      args.tipoComprobante,
      args.estatusPagado,
      args.fechaDesde,
      args.fechaHasta,
    ],
    queryFn: () => invoiceService.getInvoicesPaged(args),
    staleTime: 1000 * 60 * 5,
  });
};
export const useGetSAPInvoicesQuery = (args: InvoicesPagedReq) => {
  return useQuery<ApiResponse<PagedResult<InvoiceSapvSat>>, Error>({
    queryKey: [
      "invoiceSAPvSAT",
      args.env,
      args.searchTerm,
      args.page,
      args.tipoFactura,
      args.estatusPagado,
      args.fechaDesde,
      args.fechaHasta,
    ],
    queryFn: () => invoiceService.getSAPInvoices(args),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetUnsignedInvoiceQuery = (args: UnsignedInvoicesReq) => {
  return useQuery<ApiResponse<PagedResult<UnsignedInvoice>>, Error>({
    queryKey: [
      "unsignedInvoice",
      args.env,
      args.searchTerm,
      args.page,
      args.docSap,
      args.sortDias,
      args.fechaDesde,
      args.fechaHasta,
    ],
    queryFn: () => invoiceService.unsignedInvoice(args),
    staleTime: 1000 * 60 * 5,
  });
};

export const useDownloadSAPInvoicesExcel = (args: InvoicesPagedReq) => {
  return useQuery<ApiResponse<DownloadFile>, Error>({
    queryKey: ["downloadSAPInvoicesExcel", args.env],
    queryFn: () => invoiceService.downloadSAPInvoicesExcel(args),
    staleTime: 0,
    enabled: false,
  });
};

export const useDownloadExcel = (args: InvoicesPagedReq) => {
  return useQuery<ApiResponse<DownloadFile>, Error>({
    queryKey: ["downloadExcel", args.env],
    queryFn: () => invoiceService.donwloadExcel(args),
    staleTime: 0,
    enabled: false,
  });
};

export const useUnsignedInvoicesDownloadExcel = (args: UnsignedInvoicesReq) => {
  return useQuery<ApiResponse<DownloadFile>, Error>({
    queryKey: ["downloadUnsignedInvoicesExcel", args.env],
    queryFn: () => invoiceService.downloadUnsignedInvoicesExcel(args),
    staleTime: 0,
    enabled: false,
  });
};

export const useDownloadInvoices = (args: InvoicesPagedReq) => {
  return useQuery<ApiResponse<DownloadFile>, Error>({
    queryKey: [
      "downloadInvoices",
      args.env,
      args.searchTerm,
      args.page,
      args.tipoFactura,
      args.tipoComprobante,
      args.estatusPagado,
      args.fechaDesde,
      args.fechaHasta,
    ],
    queryFn: () => invoiceService.downloadInvoices(args),
    staleTime: 0,
    enabled: false,
  });
};

export const useDownloadInvoice = () => {
  return useMutation<
    ApiResponse<DownloadInvoice>,
    Error,
    { env: string; uuid: string }
  >({
    mutationFn: (args) => invoiceService.donwloadInvoice(args),
  });
};

export const useGetInvoiceDetails = (args: { env: string; uuid: string }) => {
  return useQuery<ApiResponse<InvoiceDetailResponse>, Error>({
    queryKey: ["invoiceDetails", args.env, args.uuid],
    queryFn: () => invoiceService.getInvoiceDetails(args),
    staleTime: 1000 * 60 * 5,
  });
};

export const useGetRelatedInvoices = () => {
  return useMutation<
    ApiResponse<DownloadInvoice>,
    Error,
    { env: string; docSAPPago: string }
  >({
    mutationFn: (args) => invoiceService.getRelatedInvoices(args),
  });
};
