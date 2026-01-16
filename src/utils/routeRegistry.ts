import type { EmployeeAccess } from "@/interfaces/UserData";
import { ClipboardClock } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { type AccessRule, getDefaultAllowedPath } from "@/utils/accessControl";

export type NavIcon = ComponentType<SVGProps<SVGSVGElement>>;

export type BovedaRouteKey =
  | "emitidosSATvSAP"
  | "emitidosSAPvSAT"
  | "recibidos"
  | "efos"
  | "sintimbrar"
  | "detalle"
  | "sinAcceso";

export type BovedaRouteDef = {
  key: BovedaRouteKey;
  path: string;
  rule?: AccessRule;
  nav?: {
    section: string;
    label: string;
    icon: NavIcon;
  };
};

export const BOVEDA_PATHS = {
  emitidosSATvSAP: "/liquidaciones/reporteLiq",
  emitidosSAPvSAT: "/bovedaFiscal/emitidosSAPvSAT",
  recibidos: "/bovedaFiscal/recibidos",
  efos: "/bovedaFiscal/efos",
  sintimbrar: "/bovedaFiscal/sintimbrar",
  detalle: "/bovedaFiscal/detalle/:id",
  sinAcceso: "/bovedaFiscal/sinAcceso",
} as const;

export const BOVEDA_ROUTE_DEFS: readonly BovedaRouteDef[] = [
  {
    key: "emitidosSATvSAP",
    path: BOVEDA_PATHS.emitidosSATvSAP,
    rule: { mustHaveAccess: ["BFAdmin"] },
    nav: { section: "Liquidaciones", label: "Reporte de liquidaciones", icon: ClipboardClock },
  },
  
] as const;

export const BOVEDA_ROUTES_BY_KEY: ReadonlyMap<BovedaRouteKey, BovedaRouteDef> =
  new Map(BOVEDA_ROUTE_DEFS.map((r) => [r.key, r]));

export const BOVEDA_ROUTES_BY_PATH: ReadonlyMap<string, BovedaRouteDef> =
  new Map(BOVEDA_ROUTE_DEFS.map((r) => [r.path, r]));

export function getBovedaRouteRuleByKey(key: BovedaRouteKey) {
  return BOVEDA_ROUTES_BY_KEY.get(key)?.rule;
}

export function getBovedaRouteRuleByPath(path: string) {
  return BOVEDA_ROUTES_BY_PATH.get(path)?.rule;
}

export function getBovedaDefaultPath(access: EmployeeAccess[]) {
  return getDefaultAllowedPath(
    access,
    BOVEDA_ROUTE_DEFS.map((r) => ({ path: r.path, rule: r.rule })),
    { exclude: [BOVEDA_PATHS.sinAcceso], fallback: BOVEDA_PATHS.sinAcceso },
  );
}

export function getBovedaNavSections() {
  const sections = new Map<
    string,
    Array<NonNullable<BovedaRouteDef["nav"]> & { path: string }>
  >();

  for (const def of BOVEDA_ROUTE_DEFS) {
    if (!def.nav) continue;

    const list = sections.get(def.nav.section) ?? [];
    list.push({ ...def.nav, path: def.path });
    sections.set(def.nav.section, list);
  }

  return Array.from(sections.entries()).map(([label, children]) => ({
    label,
    children,
  }));
}
