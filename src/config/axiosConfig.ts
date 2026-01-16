import axios from 'axios';
import {type Environment, getApiUrl} from "@/config/apiConfig.ts";
import {getToken} from "@/stores/useUserStore.ts";


// Función para crear un cliente de API con un entorno específico
export const createApiClient = (env: Environment) => {
    const apiClient = axios.create({
        baseURL: getApiUrl(env),
        headers: {
            'Content-Type': 'application/json'
        }
    });

    // Interceptor para agregar headers de autenticación automáticamente
    apiClient.interceptors.request.use(
        (config) => {
            // Agregar token si existe
            const token = getToken();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            }
            return config;
        },
        (error) => {
            return Promise.reject(error);
        }
    );

    // Interceptor para manejo de respuestas y errores
    apiClient.interceptors.response.use(
        (response) => {
            return response;
        },
        (error) => {
            // Aquí puedes manejar errores globales
            if (error.response?.status === 401) {
                // Token expirado
                localStorage.removeItem('ambiente');
                localStorage.removeItem('token');
                localStorage.removeItem('userData');
                window.location.reload();
            }
            return Promise.reject(error);
        }
    );

    return apiClient;
}
