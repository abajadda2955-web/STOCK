
import * as yup from "yup";

export const resetPasswordSchema = yup.object({
  newPassword: yup.string()
    .required("Le mot de passe est requis")
    .min(6, "Minimum 6 caractères"),
  confirmPassword: yup.string()
    .required("Confirmation requise")
    .oneOf([yup.ref('newPassword')], "Les mots de passe ne correspondent pas"),
});