import {create} from "zustand";
import {persist} from "zustand/middleware";
import {createEncryptedStorage} from "@/utils/encryption.ts";

interface ThemeState {
    theme: string;
    setTheme: (theme: string) => void;
}

export const useThemeStore = create<ThemeState>()(
    persist(
        (set) => ({
            theme: "light",
            setTheme: (theme: string) => set((_) => ({theme: theme})),
        }),
        {
            name: "themeStore",
            storage: createEncryptedStorage<ThemeState>(),
        },
    ),
);


export const getTheme = () => useThemeStore.getState().theme;