import { Link, useLocation } from "react-router";

type NoAccessState = {
  from?: string;
  fallbackPath?: string;
};
export function NoAccess() {
  const location = useLocation();
  const state = (location.state ?? {}) as NoAccessState;

  const stateFallback = state.fallbackPath ?? "/bovedaFiscal/sinAcceso";

  return (
    <div className="bg-pp-bg rounded-sm border p-6 shadow-sm">
      <h1 className="text-lg font-semibold">Sin acceso</h1>
      <p className="text-muted-foreground mt-2 text-sm">
        No cuentas con permisos para ver esta sección.
      </p>

      <div className="mt-4">
        <Link to={stateFallback} className="text-sm underline">
          Ir al inicio
        </Link>
      </div>
    </div>
  );
}
