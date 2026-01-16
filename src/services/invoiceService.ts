import { createApiClient } from "@/config/axiosConfig.ts";
import type {
  Invoice,
  InvoiceSapvSat,
  PagedResult,
} from "@/interfaces/Invoice";
import type { ApiResponse } from "@/types/api";
import type { InvoicesPagedReq } from "@/Request/InvoicesPagedReq.ts";
import type { DownloadFile } from "@/interfaces/DownloadExcel";
import type { DownloadInvoice } from "@/interfaces/DownloadInvoice";
import type { InvoiceDetailResponse } from "@/interfaces/InvoiceDetail";
import type { UnsignedInvoicesReq } from "@/Request/UnsignedInvoicesReq";
import type { UnsignedInvoice } from "@/interfaces/UnsignedInvoice";

const apiClient = createApiClient("prod-boveda");

export const invoiceService = {
  getInvoices: async (args: {
    env: string;
  }): Promise<ApiResponse<PagedResult<Invoice>>> => {
    try {
      const response = await apiClient.get<ApiResponse<PagedResult<Invoice>>>(
        `/api/Facturas/getInvoices/${args.env}`,
      );
      return response.data;
    } catch (_) {
      throw new Error("Password reset failed");
    }
  },
  getInvoicesPaged: async (
    args: InvoicesPagedReq,
  ): Promise<ApiResponse<PagedResult<Invoice>>> => {
    try {
      const response = await apiClient.post<ApiResponse<PagedResult<Invoice>>>(
        `/api/Facturas/getInvoicesPaged`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("getInvoicesPaged failed");
    }
  },
  unsignedInvoice: async (
    args: UnsignedInvoicesReq,
  ): Promise<ApiResponse<PagedResult<UnsignedInvoice>>> => {
    try {
      const response = await apiClient.post<
        ApiResponse<PagedResult<UnsignedInvoice>>
      >(`/api/Facturas/unsignedInvoice`, { ...args });
      return response.data;
    } catch (_) {
      throw new Error("unsignedInvoice failed");
    }
  },
  getSAPInvoices: async (args: InvoicesPagedReq) => {
    try {
      const response = await apiClient.post<
        ApiResponse<PagedResult<InvoiceSapvSat>>
      >(`/api/Facturas/getSAPInvoices`, { ...args });
      return response.data;
    } catch (_) {
      throw new Error("getSAPInvoices failed");
    }
  },

  downloadSAPInvoicesExcel: async (
    args: InvoicesPagedReq,
  ): Promise<ApiResponse<DownloadFile>> => {
    try {
      const response = await apiClient.post<ApiResponse<DownloadFile>>(
        `/api/Facturas/downloadSAPInvoicesExcel`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("donwloadExcel failed");
    }
  },

  donwloadExcel: async (
    args: InvoicesPagedReq,
  ): Promise<ApiResponse<DownloadFile>> => {
    try {
      const response = await apiClient.post<ApiResponse<DownloadFile>>(
        `/api/Facturas/downloadExcel`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("donwloadExcel failed");
    }
  },

  downloadUnsignedInvoicesExcel: async (
    args: UnsignedInvoicesReq,
  ): Promise<ApiResponse<DownloadFile>> => {
    try {
      const response = await apiClient.post<ApiResponse<DownloadFile>>(
        `/api/Facturas/downloadUnsignedInvoicesExcel`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("downloadUnsignedInvoicesExcel failed");
    }
  },

  donwloadInvoice: async (args: {
    env: string;
    uuid: string;
  }): Promise<ApiResponse<DownloadInvoice>> => {
    try {
      const response = await apiClient.post<ApiResponse<DownloadInvoice>>(
        `/api/Facturas/downloadInvoice`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("donwloadExcel failed");
    }
  },

  downloadInvoices: async (args: InvoicesPagedReq) => {
    try {
      const response = await apiClient.post<ApiResponse<DownloadFile>>(
        `/api/Facturas/downloadInvoices`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("donwloadExcel failed");
    }
  },

  getInvoiceDetails: async (args: { env: string; uuid: string }) => {
    try {
      const response = await apiClient.post<ApiResponse<InvoiceDetailResponse>>(
        `/api/Facturas/getInvoiceDetails`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("getInvoiceDetails failed");
    }
  },

  getRelatedInvoices: async (args: { env: string; docSAPPago: string }) => {
    try {
      const response = await apiClient.post<ApiResponse<DownloadInvoice>>(
        `/api/Facturas/getRelatedInvoices`,
        { ...args },
      );
      return response.data;
    } catch (_) {
      throw new Error("getRelatedInvoices failed");
    }
  },
};
