import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { DetailUser } from "@/interfaces/UserData.ts";
import { clearAllStores, createEncryptedStorage } from "@/utils/encryption.ts";

interface UserStoreState {
  token: string | null;
  user: DetailUser | null;
  ambiente: string | null;
  isAdmin: boolean;
  _hasHydrated: boolean;
  login: (
    token: string,
    user: DetailUser,
    isAdmin: boolean,
    ambiente: string,
  ) => void;
  logout: () => void;
  setHasHydrated: (state: boolean) => void;
}

export const useUserStore = create<UserStoreState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      ambiente: null,
      isAdmin: false,
      _hasHydrated: false,
      login: (token, user, isAdmin, ambiente) =>
        set({ token, user, isAdmin, ambiente }),
      logout: () => {
        set({ token: null, user: null, ambiente: null });

        // Limpiar todos los stores persistidos en localStorage
        clearAllStores();
      },
      setHasHydrated: (state) => set({ _hasHydrated: state }),
    }),
    {
      name: "userStore",
      storage: createEncryptedStorage<UserStoreState>(),
      onRehydrateStorage: () => {
        // Aseguramos que la hidratación se complete antes de actualizar el estado
        setTimeout(() => {
          useUserStore.getState().setHasHydrated(true);
        }, 100);
        return () => {
          // Opcional: Cualquier limpieza después de la hidratación
        };
      },
    },
  ),
);

// Exporta el selector para acceder al token síncronamente
export const getToken = () => useUserStore.getState().token;
export const getUser = () => useUserStore.getState().user;
export const getAmbiente = () => useUserStore.getState().ambiente;
export const getIsAdmin = () => useUserStore.getState().isAdmin;

// Función utilitaria para verificar si el usuario está autenticado
export const isAuthenticated = () => {
  const state = useUserStore.getState();
  return Boolean(state._hasHydrated && state.token);
};
