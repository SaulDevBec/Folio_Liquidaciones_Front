import { createContext, useContext, useState, type ReactNode } from "react";
import Toast from "./toast";

type ToastVariant = "success" | "danger" | "warning";

type ToastContextType = {
  showToast: (message: string, variant?: ToastVariant) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);


export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{
    message: string;
    variant: ToastVariant;
  } | null>(null);

  const showToast = (
    message: string,
    variant: ToastVariant = "success"
  ) => {
    setToast({ message, variant });
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {toast !== null && (
        <Toast
          variant={toast.variant}
          onClose={() => setToast(null)}
        >
          {toast.message}
        </Toast>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return context;
}
