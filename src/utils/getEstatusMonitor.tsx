import type { ReactNode } from "react";
import { AlertCircle, CheckCircle, Clock, HelpCircle } from "lucide-react";

export type PropsTrafficUI = {
  label: string;
  badgeClass: string;
  icon: ReactNode;
};

const UI = {
  green: {
    badgeClass:
      "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800",
    icon: (
      <CheckCircle className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
    ),
  },
  yellow: {
    badgeClass:
      "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-200 dark:border-amber-800",
    icon: <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />,
  },
  red: {
    badgeClass:
      "bg-red-500/10 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800",
    icon: <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />,
  },
  gray: {
    badgeClass:
      "bg-slate-500/10 text-slate-700 dark:text-slate-400 border-slate-200 dark:border-slate-800",
    icon: <HelpCircle className="h-4 w-4 text-slate-600 dark:text-slate-400" />,
  },
} as const;

// 1) EstatusFacturacion
export function getEstatusFacturacionUI(value?: string | null): PropsTrafficUI {
  const label = value?.trim() || "N/A";

  // Ajusta estas reglas a tu negocio
  if (label === "Timbrado") return { label, ...UI.green };
  if (label === "Cancelado") return { label, ...UI.gray };
  if (label === "En proceso de cancelación") return { label, ...UI.yellow };
  if (label === "Pendiente aprobación") return { label, ...UI.yellow };

  if (
    label === "Error de timbrado" ||
    label === "Error de cancelación" ||
    label === "Error datos CCP"
  ) {
    return { label, ...UI.red };
  }

  if (label === "No timbrado") return { label, ...UI.yellow };

  return { label, ...UI.gray };
}

// 2) NivelRiesgo
export function getNivelRiesgoUI(value?: string | null): PropsTrafficUI {
  const label = value?.trim() || "Sin riesgo";

  switch (label) {
    case "Crítico":
      return { label, ...UI.red };
    case "Alto":
      return { label, ...UI.red };
    case "Medio":
      return { label, ...UI.yellow };
    case "Bajo":
      return { label, ...UI.green };
    case "Sin riesgo":
      return { label, ...UI.gray };
    default:
      return { label, ...UI.gray };
  }
}

// 3) ResultadoMonitor
export function getResultadoMonitorUI(value?: string | null): PropsTrafficUI {
  const label = value?.trim() || "N/A";

  if (label === "Correcto") return { label, ...UI.green };

  // “Pendiente/Proceso” -> ámbar
  if (
    label.includes("Pendiente") ||
    label.includes("En proceso") ||
    label.includes("Revisión manual")
  ) {
    return { label, ...UI.yellow };
  }

  // Errores / inconsistencias -> rojo
  if (
    label.includes("Error") ||
    label.includes("no reflejada") ||
    label.includes("No encontrado")
  ) {
    return { label, ...UI.red };
  }

  return { label, ...UI.gray };
}
