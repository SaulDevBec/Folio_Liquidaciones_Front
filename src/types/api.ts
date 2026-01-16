// Interface genérico para todas las respuestas de la API
export interface ApiResponse<T> {
    data: T;
    status: number;
    error: boolean;
    message: string;
    exists: string;
}
