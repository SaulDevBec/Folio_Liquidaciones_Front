import type { EmployeeAccess } from "@/interfaces/UserData";

export type AccessRule = {
  canAccess?: string[];
  mustHaveAccess?: string[];
};

export function hasAccess(userAccess: EmployeeAccess[], rule?: AccessRule) {
  if (!rule) return true;

  const userHas = (role: string) => userAccess.some((r) => r.objeto === role);

  // Se usa para permitir al usuario en caso de contar con algun permiso permitido "OR"
  if (rule.canAccess?.some(userHas)) return true;
  // Se usa para permitir al usuario en caso de contar con todos los permisos requeridos "AND"
  if (rule.mustHaveAccess?.every(userHas)) return true;

  return false;
}

export function getDefaultAllowedPath(
  userAccess: EmployeeAccess[],
  candidates: Array<{ path: string; rule?: AccessRule }>,
  {
    exclude = [],
    fallback = "/bovedaFiscal/sinAcceso",
  }: { exclude?: string[]; fallback?: string } = {},
) {
  const excludeSet = new Set(exclude);

  const firstAllowed = candidates.find((c) => {
    if (excludeSet.has(c.path)) return false;
    if (c.path.includes("/:")) return false;
    return hasAccess(userAccess, c.rule);
  });

  return firstAllowed?.path ?? fallback;
}
