import {createContext, useContext, useEffect, useState} from "react";
import {useThemeStore} from "@/stores/useThemeStore.ts";

const ThemeContext = createContext({
    isDark: false,
    toggleTheme: () => {
    },
});

interface ThemeProviderProps {
    children: React.ReactNode;
}

export const ThemeProvider = ({children}: ThemeProviderProps) => {
    const [isDark, setIsDark] = useState(false);
    const setTheme = useThemeStore((state) => state.setTheme);
    const savedTheme = useThemeStore((state) => state.theme);
    useEffect(() => {
        setIsDark(savedTheme.toLowerCase() === "dark");
    }, [savedTheme]);

    const toggleTheme = () => {
        const newTheme = !isDark;

        setIsDark(newTheme);
        setTheme(newTheme ? "dark" : "light");
    };

    useEffect(() => {
        document.documentElement.classList.toggle("dark", isDark);
    }, [isDark]);

    return (
        <ThemeContext.Provider value={{isDark, toggleTheme}}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = () => useContext(ThemeContext);
