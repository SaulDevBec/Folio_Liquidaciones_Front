import * as Yup from "yup";

import {
  Backdrop,
  Button,
  CircularProgress,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  OutlinedInput,
} from "@mui/material";
import { Campaign, Visibility, VisibilityOff } from "@mui/icons-material";
import { Form, Formik } from "formik";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  useLazyResetPasswordQuery,
  useLazyVerifyLinkQuery,
} from "../../../apis/authApi.ts";

import { AuthLayout } from "../components/AuthLayout";
import Box from "@mui/material/Box";
import { CustomAlert } from "../../../shared/CustomAlert.tsx";

export const ResetPassword = () => {
  const params = useParams();

  const [openSnack, setOpenSnack] = useState<boolean>(false);
  const [messageSnack, setMessageSnack] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  const [isLinkValid, setIsLinkValid] = useState(false);
  const [errorLink, setErrorLink] = useState(false);
  const [errorMessageLink, setErrorMessageLink] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [userID, setUserID] = useState("");
  const [environmentType, setEnvironmentType] = useState("");

  const [resetPassword, { status }] = useLazyResetPasswordQuery();
  const [reqStatusReset, setReqStatusReset] = useState(0);

  const [verifyLink, { data: dataLink }] = useLazyVerifyLinkQuery();

  useEffect(() => {
    let isCancelled = false;

    if (!isCancelled) {
      verifyMutation();
    }

    return () => {
      isCancelled = true;
    };
  }, []);

  const verifyMutation = async () => {
    try {
      const decode = window.atob(params.uniqueString!);

      const ambiente = decode.substring(0, decode.indexOf("$"));
      const idUsuario = decode.substring(
        decode.indexOf("$") + 1,
        decode.indexOf("/"),
      );
      const uniqueKey = decode.substring(decode.indexOf("/") + 1);

      setUserID(idUsuario);
      setEnvironmentType(ambiente);

      // dataLink = await verifyLink(
      //   JSON.stringify({
      //     idUsuario,
      //     uniqueKey,
      //     ambiente: ambiente,
      //   })
      // );

      if (dataLink.data.isValid) {
        setIsLinkValid(true);
      } else {
        localStorage.removeItem("ambienteTmp");
        setErrorMessageLink(dataLink.data.message.toString());
        setErrorLink(true);
      }
    } catch (err) {
      setErrorMessageLink("Los datos no son validos, intentalo nuevamente.");
      setErrorLink(true);
    }
  };

  return (
    <AuthLayout>
      {isLinkValid ? (
        <>
          {reqStatusReset === 200 ? (
            <>
              <div
                className={
                  "animate__animated animate__fadeIn auth__recoverPassword__message"
                }
              >
                Su contraseña fue actualizada correctamente, ahora puedes tener
                acceso a tu cuenta nuevamente. En caso de presentar problemas
                con su inicio de sesión, pongase en contacto con SOPORTE TI
              </div>

              <Grid
                container
                direction={"row"}
                justifyContent={"center"}
                sx={{ mb: 3 }}
              >
                <Link color="inherit" to="/bovedaFiscal/identity/login">
                  Iniciar sesión
                </Link>
              </Grid>
            </>
          ) : (
            <div className={"lg:p-6"}>
              <h2
                className={
                  "mb-8 text-center text-2xl font-semibold lg:text-3xl"
                }
              >
                Nueva Contraseña
              </h2>
              {openSnack && (
                <>
                  <CustomAlert message={messageSnack} severity={"warning"} />
                </>
              )}
              {isLoading && (
                <Backdrop
                  sx={{
                    color: "#fff",
                    zIndex: (theme) => theme.zIndex.drawer + 1,
                  }}
                  open={isLoading}
                >
                  <CircularProgress color="primary" />
                </Backdrop>
              )}
              <Formik
                initialValues={{
                  password: "",
                  confirmPassword: "",
                }}
                validationSchema={Yup.object().shape({
                  password: Yup.string()
                    .required("Requerido")
                    .min(
                      5,
                      "La contraseña debe ser mayor o igual a 5 caracteres",
                    ),
                  confirmPassword: Yup.string().oneOf(
                    [Yup.ref("password")],
                    "Las contraseñas no coinciden",
                  ),
                })}
                onSubmit={async (values, { setErrors }) => {
                  setOpenSnack(false);
                  setIsLoading(true);

                  resetPassword(
                    JSON.stringify({
                      password: values.password,
                      confirmPassword: values.confirmPassword,
                      idUsuario: userID,
                      ambiente: environmentType,
                    }),
                  ).then((resp) => {
                    setIsLoading(false);
                    setReqStatusReset(resp.data.status);
                  });
                }}
              >
                {({
                  errors,
                  handleBlur,
                  handleChange,
                  isSubmitting,
                  touched,
                  values,
                }) => (
                  <Form className="space-y-6 px-3">
                    <div>
                      <FormControl variant="outlined" fullWidth>
                        <InputLabel>Contraseña</InputLabel>
                        <OutlinedInput
                          error={Boolean(touched.password && errors.password)}
                          onBlur={handleBlur}
                          onChange={handleChange}
                          autoComplete="off"
                          value={values.password}
                          name="password"
                          type={showPassword ? "text" : "password"}
                          className={"bg-[#eceef0]"}
                          endAdornment={
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                edge="end"
                                onClick={() =>
                                  setShowPassword((value) => !value)
                                }
                              >
                                {showPassword ? (
                                  <VisibilityOff />
                                ) : (
                                  <Visibility />
                                )}
                              </IconButton>
                            </InputAdornment>
                          }
                          label="Contraseña"
                        />
                        {touched.password && errors.password && (
                          <FormHelperText
                            error
                            id="standard-weight-helper-text-password-login"
                          >
                            {errors.password}
                          </FormHelperText>
                        )}
                      </FormControl>
                    </div>
                    <div>
                      <FormControl variant="outlined" fullWidth>
                        <InputLabel>Confirmar contraseña</InputLabel>
                        <OutlinedInput
                          error={Boolean(
                            touched.confirmPassword && errors.confirmPassword,
                          )}
                          onBlur={handleBlur}
                          onChange={handleChange}
                          autoComplete="off"
                          value={values.confirmPassword}
                          name="confirmPassword"
                          type={showPassword ? "text" : "password"}
                          className={"bg-[#eceef0]"}
                          endAdornment={
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle password visibility"
                                edge="end"
                                onClick={() =>
                                  setShowPassword((value) => !value)
                                }
                              >
                                {showPassword ? (
                                  <VisibilityOff />
                                ) : (
                                  <Visibility />
                                )}
                              </IconButton>
                            </InputAdornment>
                          }
                          label="Confirmar contraseña"
                        />
                        {touched.confirmPassword && errors.confirmPassword && (
                          <FormHelperText
                            error
                            id="standard-weight-helper-text-password-login"
                          >
                            {errors.confirmPassword}
                          </FormHelperText>
                        )}
                      </FormControl>
                    </div>
                    <div>
                      <Button
                        variant={"contained"}
                        type={"submit"}
                        disabled={isSubmitting}
                        className="mb-6 block w-full rounded-full !bg-[#143722] p-4 text-[#e8eeea] uppercase transition-colors duration-200 hover:!bg-[#2c4b38]"
                      >
                        Nueva contraseña
                      </Button>
                    </div>
                    <div className="flex items-center justify-center">
                      <div className="text-md">
                        <Link
                          color="inherit"
                          to="/bovedaFiscal/identity/login"
                          className="block w-full text-center"
                        >
                          <span
                            className={
                              "underline-anim relative text-lg font-normal lg:text-xl"
                            }
                          >
                            Iniciar sesión
                          </span>
                        </Link>
                      </div>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          )}
        </>
      ) : (
        <div className={"flex items-center justify-center lg:h-[70%]"}>
          {errorLink ? (
            <div
              className={
                "animate__animated animate__fadeIn flex flex-col items-center justify-center"
              }
            >
              <Campaign
                style={{
                  height: "5rem",
                  width: "5rem",
                  filter: "blur(0.5px)",
                  marginBottom: "1.5rem",
                }}
              />

              <h4 style={{ textAlign: "center" }}>{errorMessageLink}</h4>
            </div>
          ) : (
            <div
              className={
                isLinkValid ? "animate__animated animate__fadeOut" : ""
              }
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  marginBottom: "2.5rem",
                }}
              >
                <CircularProgress />
              </Box>
              <div style={{ textAlign: "center", marginBottom: "2rem" }}>
                <h4>Validando datos...</h4>
              </div>
            </div>
          )}
        </div>
      )}
    </AuthLayout>
  );
};
