import { Navigate, Route, Routes } from "react-router";
import { Login } from "@/pages/auth/pages/Login.tsx";
import { RecoverPassword } from "@/pages/auth/pages/RecoverPassword.tsx";

export const AuthRoutes = () => {
  const token = localStorage.getItem("token");

  if (token !== null) {
    return <Navigate to="/liquidaciones/" replace={true} />;
  }

  return (
    <Routes>
      <Route path={"login"} element={<Login />} />
      <Route path={"/password"}>
        <Route path="reset" element={<RecoverPassword />} />
        {/*<Route path="reset/:uniqueString" element={<ResetPassword/>}/>*/}
      </Route>
      <Route
        path={"/*"}
        element={<Navigate to={"/liquidaciones/identity/login"} />}
      />
    </Routes>
  );
};
