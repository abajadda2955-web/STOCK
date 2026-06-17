import * as yup from "yup";

export const forgotPasswordSchema = yup.object({
  email: yup
    .string()
    .email("*Email invalide")
    .required("L'email est requis"),
});