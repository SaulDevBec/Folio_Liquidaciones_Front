export interface AuthError {
    isAuthError: boolean;
    status: number;
    code: number;
    message: string;
}

export function createAuthError(status: number, code: number, message: string): AuthError {
    return {
        isAuthError: true,
        status,
        code,
        message
    };
}