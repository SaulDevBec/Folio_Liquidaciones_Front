import {createRoot} from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {QueryClient, QueryClientProvider} from "@tanstack/react-query";
import {ReactQueryDevtools} from "@tanstack/react-query-devtools";
import {BrowserRouter} from "react-router";
import {ThemeProvider} from "@/providers/themeProvider.tsx";
import { ToastProvider } from './utils/toastProvider.tsx';


const queryClient = new QueryClient()

createRoot(document.getElementById('root')!).render(
    <BrowserRouter>
        <ThemeProvider>
            <QueryClientProvider client={queryClient}>
                <ToastProvider>
                    <App/>
                </ToastProvider>
                
                <ReactQueryDevtools initialIsOpen={false}/>
            </QueryClientProvider>
        </ThemeProvider>
    </BrowserRouter>
)
