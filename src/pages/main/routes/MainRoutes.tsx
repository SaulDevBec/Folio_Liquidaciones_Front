import { Navigate, Route, Routes, useLocation } from "react-router";
import React, { type JSX, useMemo } from "react";
import { getUser } from "@/stores/useUserStore.ts";
import { usePollingVerifyToken } from "@/hooks/authQueries.ts";
import { MainLayout } from "@/pages/main/components/MainLayout.tsx";
import { clearAllStores } from "@/utils/encryption.ts";
import { Receives } from "../pages/Receives.tsx";
import { CardsLiquidaciones } from "@/pages/main/pages/CardsLiquidaciones.tsx";
import { InvoiceDetail } from "@/pages/main/pages/InvoiceDetail.tsx";
import { Efos } from "../pages/Efos.tsx";
import { UnsignedInvoice } from "../pages/UnsignedInvoice.tsx";
import { EmittedSAPvsSAT } from "@/pages/main/pages/EmittedSAPvsSAT.tsx";
import { NoAccess } from "@/pages/main/components/NoAccess.tsx";
import type { EmployeeAccess } from "@/interfaces/UserData.ts";
import { hasAccess } from "@/utils/accessControl.ts";
import {
  BOVEDA_PATHS,
  type BovedaRouteKey,
  getBovedaDefaultPath,
  getBovedaRouteRuleByKey,
} from "@/utils/routeRegistry.ts";

type RouteList = {
  key: BovedaRouteKey;
  path: string;
  element: JSX.Element;
  rule?: { mustHaveAccess?: string[]; canAccess?: string[] };
};

/*
function ProtectedRoute({
  access,
  rule,
  children,
  fallbackPath,
}: {
  access: EmployeeAccess[];
  rule?: { mustHaveAccess?: string[]; canAccess?: string[] };
  children: JSX.Element;
  fallbackPath: string;
}) {
  const location = useLocation();

  //const allowed = hasAccess(access, rule);
  const allowed = true;

  if (allowed) return children;

  return (
    <Navigate
      to={BOVEDA_PATHS.sinAcceso}
      replace
      state={{ from: location.pathname, fallbackPath }}
    />
  );
}
  */

type Props = {
  access: EmployeeAccess[];
};

const BovedaFiscalRoutesList = React.memo(({ access }: Props) => {
  const routes: RouteList[] = [
    {
      key: "sinAcceso",
      path: BOVEDA_PATHS.emitidosSATvSAP,
      element: <CardsLiquidaciones />,
      rule: getBovedaRouteRuleByKey("emitidosSATvSAP"),
    },
    {
      key: "sinAcceso",
      path: BOVEDA_PATHS.emitidosSAPvSAT,
      element: <EmittedSAPvsSAT />,
      rule: getBovedaRouteRuleByKey("emitidosSAPvSAT"),
    },
    {
      key: "sinAcceso",
      path: BOVEDA_PATHS.recibidos,
      element: <Receives />,
      rule: getBovedaRouteRuleByKey("recibidos"),
    },
    {
      key: "sinAcceso",
      path: BOVEDA_PATHS.efos,
      element: <Efos />,
      rule: getBovedaRouteRuleByKey("efos"),
    },
    {
      key: "sinAcceso",
      path: BOVEDA_PATHS.sintimbrar,
      element: <UnsignedInvoice />,
      rule: getBovedaRouteRuleByKey("sintimbrar"),
    },
    {
      key: "sinAcceso",
      path: BOVEDA_PATHS.detalle,
      element: <InvoiceDetail />,
      rule: getBovedaRouteRuleByKey("detalle"),
    }
  ];

  const defaultAllowedPath = BOVEDA_PATHS.emitidosSATvSAP;


  return (
    <Routes>
      {routes.map((r) => (
        <Route
  key={r.key}
  path={r.path}
  element={r.element}
/>
      ))}

      <Route path="/*" element={<Navigate to={defaultAllowedPath} replace />} />
    </Routes>
  );
});

export const MainRoutes = () => {
  const { data } = usePollingVerifyToken(true);
  const userData = getUser();

  if (userData == null || data?.sessionExpired) {
    clearAllStores();
    return <Navigate to={"/liquidaciones/identity/login"} replace={true} />;
  }

  if (!userData) {
    return <div>Cargando datos de usuario...</div>;
  }

  return (
    <MainLayout>
      <BovedaFiscalRoutesList access={userData.employeeAccess} />
    </MainLayout>
  );
};
