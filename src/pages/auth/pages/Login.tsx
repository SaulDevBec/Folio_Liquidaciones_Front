import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { useLoginUser } from "@/hooks/authQueries";
import { AuthLayout } from "../components/AuthLayout";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input.tsx";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form.tsx";
import logoTrs from "@/assets/logoTrs.png";
import type { AuthError } from "@/interfaces/AuthError.ts";
import { useUserStore } from "@/stores/useUserStore.ts";
import { useThemeStore } from "@/stores/useThemeStore.ts";
import { getBovedaDefaultPath } from "@/utils/routeRegistry.ts";

const loginSchema = z.object({
  user: z.string().min(1, "El email es requerido"),
  password: z
    .string()
    .min(1, "La contraseña es requerida")
    .min(6, "La contraseña debe tener al menos 6 caracteres")
    .max(50, "La contraseña no puede tener más de 50 caracteres"),
  ambiente: z.string(),
  sistema: z.string(),
  permisoSistema: z.string(),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<AuthError>();
  // En tu componente:
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    if (error) {
      setShowAlert(true);
    } else {
      setShowAlert(false);
    }
  }, [error]);

  const navigate = useNavigate();
  const storeLogin = useUserStore((state) => state.login);
  const setTheme = useThemeStore((state) => state.setTheme);

  useEffect(() => {
    setTheme("light");
  }, []);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      user: "",
      password: "",
      ambiente: "PRD",
      sistema: window.btoa("Seguridad usuario Web"),
      permisoSistema: window.btoa("SUWeb"),
    },
  });

  const loginMutation = useLoginUser();

  const onSubmit = async (data: LoginFormData) => {
    try {
      await loginMutation
        .mutateAsync({
          ...data,
          user: window.btoa(data.user),
          password: window.btoa(data.password),
        })
        .then(async (response) => {
          const { data, token } = response;

          let isAdm = false;
          for (const e of data!.employeeAccess) {
            if (e.objeto.toLowerCase() === "bfadmin") {
              isAdm = true;
              break;
            }
          }

          storeLogin(token, data, isAdm, "PRD");

          const defaultPath = getBovedaDefaultPath(data!.employeeAccess);
          navigate(defaultPath, { replace: true });
        });
    } catch (error: unknown) {
      setError(error as AuthError);
    }
  };

  return (
    <AuthLayout>
      <div className={"w-full max-w-md"}>
        <div className="mb-8 text-center">
          <div className="mb-8 text-center">
            <img className="mx-auto w-36" src={logoTrs} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            Sistema de Liquidaciones
          </h1>
          <p className="mt-2 text-gray-600">Plataforma de finanzas</p>
        </div>
        <Card className="shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-center text-2xl">
              Iniciar Sesión
            </CardTitle>

            <CardDescription className="text-center">
              Ingresa tus credenciales para acceder al sistema
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
              >
                <div
                  className={`transform transition-all duration-300 ease-in-out ${
                    showAlert
                      ? "translate-y-0 opacity-100"
                      : "invisible h-0 -translate-y-10 opacity-0"
                  }`}
                >
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>No es posible iniciar sesión</AlertTitle>
                    <AlertDescription>{error?.message}</AlertDescription>
                  </Alert>
                </div>

                <div className="space-y-2">
                  <FormField
                    control={form.control}
                    name="user"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Nombre de Usuario</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="JPEREZ"
                            className={"h-11"}
                            {...field}
                          />
                        </FormControl>

                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <div className={"relative"}>
                    <FormField
                      control={form.control}
                      name="password"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contraseña</FormLabel>
                          <FormControl>
                            <Input
                              className="h-11 pr-10"
                              type={showPassword ? "text" : "password"}
                              placeholder="*******"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute top-7 right-0 items-center px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4 text-gray-400" />
                      ) : (
                        <Eye className="h-4 w-4 text-gray-400" />
                      )}
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-end">
                  <Link
                    to="/planPadrino/identity/password/reset"
                    className="text-sm text-blue-600 hover:text-blue-500 hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </Link>
                </div>

                <Button
                  type="submit"
                  className="h-11 w-full"
                  disabled={
                    form.formState.isSubmitting || loginMutation.isPending
                  }
                >
                  {form.formState.isSubmitting || loginMutation.isPending
                    ? "Iniciando sesión..."
                    : "Iniciar Sesión"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
        <div className="mt-6 text-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Sistema de Facturación</p>
          <p className="mt-1">Versión 1.0 - Acceso seguro</p>
        </div>
      </div>
    </AuthLayout>
  );
};
