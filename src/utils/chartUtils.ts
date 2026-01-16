// Tipo para datos del chart
import type { BaseData } from "@/types/DBaseData.ts";

export interface ChartData {
  name: string;
  value: number;
  fullName?: string; // Para mostrar el nombre completo en tooltip
}

// Función para transformar datos de API a formato de chart
export const transformBasesToChartData = (bases: BaseData[]): ChartData[] => {
  return bases.map((base) => ({
    name: base.Base.replace("base ", "").trim(), // Remover "base" del inicio
    value: base.Total,
    fullName: base.Base, // Guardar nombre completo
  }));
};

// Función para abreviar nombres largos
export const abbreviateBaseName = (baseName: string): string => {
  const cleanName = baseName.replace("base ", "").trim();

  // Mapeo de nombres largos a abreviaciones
  const abbreviations: Record<string, string> = {
    guadalajara: "GDL",
    portacontenedores: "Porta",
    "santa barbara": "Sta Bárbara",
    "wm cuautitlan la luz": "WM Cuautitlán",
    "nvo laredo": "N. Laredo",
  };

  return abbreviations[cleanName] || cleanName;
};
