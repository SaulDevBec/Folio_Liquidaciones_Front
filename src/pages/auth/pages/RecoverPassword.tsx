import { useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router";
import { AuthLayout } from "../components/AuthLayout";
import { useRecoveryPassword } from "@/hooks/authQueries";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import planLogo from "@/assets/PlanPadrino2.png";

// Esquema de validación con Zod
const recoverySchema = z.object({
  email: z
    .string()
    .min(1, "El correo es requerido")
    .email("El correo tiene un formato incorrecto")
    .min(8, "El correo debe ser mayor a 8 caracteres")
    .max(100, "El correo no puede tener más de 100 caracteres")
    .refine((email) => email.includes("tracusa"), {
      message: "El correo no pertenece a la organización",
    }),
});

type RecoveryFormData = z.infer<typeof recoverySchema>;

export const RecoverPassword = () => {
  const [error, setError] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [isEnvironmentQAS, setIsEnvironmentQAS] = useState(false);

  const navigate = useNavigate();

  // Hook de recuperación de contraseña
  const recoveryMutation = useRecoveryPassword();

  const form = useForm<RecoveryFormData>({
    resolver: zodResolver(recoverySchema),
    defaultValues: {
      email: "",
    },
  });

  // Manejar envío del formulario
  const onSubmit = async (data: RecoveryFormData) => {
    setError("");

    try {
      await recoveryMutation.mutateAsync({
        email: data.email,
        ambiente: isEnvironmentQAS ? "QAS" : "PRD",
        url: window.location.href,
      });

      // Si llegamos aquí, el email fue enviado correctamente
      setEmailSent(true);
    } catch (error: any) {
      console.error("Recovery error:", error);
      setError(error.message || "No se pudo enviar el correo de recuperación");
    }
  };

  return (
    <AuthLayout>
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <div className="">
            <img
              src={planLogo}
              className={"inline-flex w-52 items-center justify-center md:w-64"}
            />
          </div>
        </div>
        <Card className="shadow-lg">
          <CardHeader className="space-y-1">
            <CardTitle className="text-center text-2xl">
              Recuperación de contraseña
            </CardTitle>
            <CardDescription className="text-center">
              {!emailSent
                ? "Ingresa tu correo electrónico de la organización y recibirás un link para la recuperación de tu contraseña."
                : "Hemos enviado un correo a tu bandeja de entrada"}
            </CardDescription>
          </CardHeader>

          <CardContent>
            {!emailSent ? (
              <>
                {error && (
                  <Alert
                    variant="destructive"
                    className="animate__animated animate__fadeInDown mb-4"
                  >
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-4"
                  >
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Correo electrónico</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="ejemplo@tracusa.com.mx"
                              className="h-11 bg-gray-50"
                              type="email"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button
                      type="submit"
                      className="mt-2 h-11 w-full"
                      disabled={
                        form.formState.isSubmitting ||
                        recoveryMutation.isPending
                      }
                    >
                      {form.formState.isSubmitting || recoveryMutation.isPending
                        ? "Enviando..."
                        : "Recuperar contraseña"}
                    </Button>
                  </form>
                </Form>

                <Separator className="my-6" />

                <div className="text-center">
                  <Link
                    to="/bovedaFiscal/identity/login"
                    className="text-blue-600 hover:text-blue-500 hover:underline"
                  >
                    Iniciar sesión
                  </Link>
                </div>
              </>
            ) : (
              <div className="animate__animated animate__fadeIn space-y-6">
                <Alert
                  variant="default"
                  className="border-green-200 bg-green-50"
                >
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <AlertTitle className="text-green-700">
                    Correo enviado
                  </AlertTitle>
                  <AlertDescription className="text-green-600">
                    Hemos enviado un correo a tu bandeja de entrada.
                    <br />
                    Sigue las instrucciones para restablecer tu contraseña.
                  </AlertDescription>
                </Alert>

                <div className="mx-auto max-w-md space-y-4 text-left">
                  <div className="mb-2 flex items-start gap-2">
                    <span>⚠️</span>
                    <strong>¿No lo encuentras?</strong>
                  </div>

                  <ol className="list-decimal space-y-2 pl-6">
                    <li>
                      Revisa la carpeta de <strong>spam</strong> o{" "}
                      <strong>correo no deseado</strong>.
                    </li>
                    <li>
                      Asegúrate de que el correo ingresado es el mismo que
                      usaste al registrarte.
                    </li>
                  </ol>

                  <p className="mt-4 text-sm italic">
                    Si aún no lo recibes, es posible que tu cuenta no esté
                    asociada a este correo electrónico.
                  </p>
                </div>

                <Button asChild variant="outline" className="mt-4 w-full">
                  <Link to="/bovedaFiscal/identity/login">
                    Volver a iniciar sesión
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="mt-6 text-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Sistema de Apadrinamiento</p>
          <p className="mt-1">Versión 1.0 - Acceso seguro</p>
        </div>
      </div>
    </AuthLayout>
  );
};
