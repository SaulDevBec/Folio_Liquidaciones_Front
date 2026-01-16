import {useMutation, useQuery} from '@tanstack/react-query';
import {authService} from "@/services/authService.ts";


// Hook para login
export const useLoginUser = () => {
    return useMutation({
        mutationFn: authService.logInUser,
        onSuccess: () => {
        },
        onError: (error: any) => {
            // No hacemos nada específico aquí para permitir
            // que el componente padre maneje los distintos tipos de errores
            console.error('Login error:', error);
        }
    });
};

// Hook para verificar token
export const useVerifyToken = () => {
    return useMutation({
        mutationFn: authService.verifyToken,
        onError: (error) => {
            console.error('Token verification error:', error);
        }
    });
};

// Hook para recuperar contraseña
export const useRecoveryPassword = () => {
    return useMutation({
        mutationFn: authService.recoveryPassword,
        onSuccess: (data) => {
            console.log('Recovery email sent:', data);
        },
        onError: (error) => {
            console.error('Recovery error:', error);
        }
    });
};

// Hook para resetear contraseña
export const useResetPassword = () => {
    return useMutation({
        mutationFn: authService.resetPassword,
        onSuccess: (data) => {
            console.log('Password reset successful:', data);
        },
        onError: (error) => {
            console.error('Reset error:', error);
        }
    });
};

// Hook para verificar enlace
export const useVerifyLink = () => {
    return useMutation({
        mutationFn: authService.verifyLink,
        onSuccess: (data) => {
            console.log('Link verified:', data);
        },
        onError: (error) => {
            console.error('Link verification error:', error);
        }
    });
};

// Agrega el polling automático
export const usePollingVerifyToken = (enabled = true, pollingInterval = 30000) => {
    return useQuery({
        queryKey: ['verifyToken'],
        queryFn: authService.verifyToken,
        refetchInterval: pollingInterval,
        refetchIntervalInBackground: true,
        enabled: enabled,
        retry: false,
    });
};
