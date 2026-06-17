"use client";

import toast from "react-hot-toast";
import { useFormik } from "formik";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {resetPasswordSchema} from "./resetPasswordSchema";
import { useResetPasswordMutation } from '@/apis/User.api';
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";



export default function ResetPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') ?? null ;
  const [resetPassword, { isLoading }] = useResetPasswordMutation();

  const formik = useFormik({
    initialValues: { newPassword: "", confirmPassword: "" },
    validationSchema: resetPasswordSchema,
    onSubmit: async (values) => {
      if (!token) {
        toast.error("Token invalide");
        return;
      }
      
      try {
        await resetPassword({ 
          resetToken: token, 
          newPassword: values.newPassword, 
          confirmPassword: values.confirmPassword
        }).unwrap();
        toast.success("Mot de passe réinitialisé avec succès !");
        router.push("/login");
      } catch (error) {
        toast.error("Token invalide ou expiré");
      }
    },
  });

  if (!token) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center p-6 bg-white shadow-lg rounded-xl">
          <h2 className="text-2xl font-bold mb-4 text-red-600">Lien invalide</h2>
          <p className="text-gray-600 mb-4">
            Le lien de réinitialisation est invalide ou a expiré.
          </p>
          <Link href="/forgot-password" className="text-blue-600 hover:underline">
            Demander un nouveau lien
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form onSubmit={formik.handleSubmit} className="w-96 p-6 bg-white shadow-lg rounded-xl">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Nouveau mot de passe
        </h2>

        <Input
          label="Nouveau mot de passe"
          type="password"
          name="newPassword"
          value={formik.values.newPassword}
          onChange={formik.handleChange}
          error={formik.touched.newPassword ? formik.errors.newPassword : undefined}
          onBlur={formik.handleBlur}
        />

        <Input
          label="Confirmer le mot de passe"
          type="password"
          name="confirmPassword"
          value={formik.values.confirmPassword}
          onChange={formik.handleChange}
          error={formik.touched.confirmPassword ? formik.errors.confirmPassword : undefined}
          onBlur={formik.handleBlur}
        />

        <Button text={isLoading ? "Réinitialisation..." : "Réinitialiser"} disabled={isLoading} />

        <p className="text-center mt-4 text-sm">
          <Link href="/login" className="text-blue-600 hover:underline">
            Retour à la connexion
          </Link>
        </p>
      </form>
    </div>
  );
}