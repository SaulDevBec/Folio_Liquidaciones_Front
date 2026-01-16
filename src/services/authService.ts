import type { UserData } from "@/interfaces/UserData";
import { getUserEmail } from "@/utils/getUserEmail";
import { createApiClient } from "@/config/axiosConfig";
import { createAuthError } from "@/interfaces/AuthError";

const apiClient = createApiClient("prod-auth");

export const authService = {
  logInUser: async (args: any): Promise<UserData> => {
    try {
      const response = await apiClient.post(
        "/AuthenticationAPI/api/auth",
        args,
      );

      // Verifica si la respuesta contiene un código de error aunque la solicitud HTTP fue exitosa
      if (response.data.code !== 302) {
        throw createAuthError(
          response.data.status,
          response.data.code,
          response.data.message || "Credenciales incorrectas",
        );
      }

      if (getUserEmail(response.data.data) == null) {
        throw createAuthError(
          response.data.status,
          response.data.code,
          "No tienes cofigurado un correo institucional válido para utlizar el sistema. Comunícate con SOPORTE TI.",
        );
      }

      return response.data;
    } catch (error: any) {
      // Si ya es un error de autenticación formateado, lo propagamos
      if (error.isAuthError) {
        throw error;
      }

      // Otros errores (conexión, servidor, etc.)
      throw new Error("Login failed");
    }
  },

  verifyToken: async (): Promise<{
    status: number;
    sessionExpired: boolean;
  }> => {
    try {
      const response = await apiClient.get(
        "/AuthenticationAPI/api/auth/verifyToken",
      );
      const data = response.data;

      // Lógica de verificación que tenías en onQueryStarted
      // if (data.sessionExpired) {
      //   window.location.reload();
      // }

      return data;
    } catch (_) {
      return {
        status: 401,
        sessionExpired: true,
      };
    }
  },

  recoveryPassword: async (args: any) => {
    try {
      const response = await apiClient.post(
        "/AuthenticationAPI/api/auth/recover/password",
        args,
      );
      return response.data;
    } catch (error) {
      throw new Error("Password recovery failed");
    }
  },

  resetPassword: async (args: any) => {
    try {
      const response = await apiClient.post(
        "/AuthenticationAPI/api/auth/reset/password",
        args,
      );
      return response.data;
    } catch (error) {
      throw new Error("Password reset failed");
    }
  },

  verifyLink: async (args: any) => {
    try {
      const response = await apiClient.post(
        "/AuthenticationAPI/api/auth/verifyLink",
        args,
      );
      return response.data;
    } catch (error) {
      throw new Error("Link verification failed");
    }
  },
};
