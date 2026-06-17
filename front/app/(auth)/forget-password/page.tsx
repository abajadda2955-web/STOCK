"use client";
import toast from "react-hot-toast";
import { useState } from "react";
import { useFormik } from "formik";
import Link from "next/link";
import { useForgotPasswordMutation } from '@/apis/User.api';
import { forgotPasswordSchema } from "./forgotPasswordSchema";
import { getErrorMessage } from '../../../utils/errorHandler';  
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";

export default function ForgotPassword() {
   const [forgotPassword, { isLoading }] = useForgotPasswordMutation();
   const [submitted, setSubmitted] = useState<boolean>(false);

   const formik = useFormik({
    initialValues: { email: "" },
    validationSchema: forgotPasswordSchema,
    validateOnChange: true,
    validateOnBlur: true,
    onSubmit: async (values) => {
      try {
        await forgotPassword({ email: values.email }).unwrap();
        setSubmitted(true);
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    },
  });

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-center p-6 bg-white shadow-lg rounded-xl">
          <h2 className="text-2xl font-bold mb-4">Email envoyé !</h2>
          <p className="text-gray-600 mb-4">
            Vérifiez votre boîte mail pour réinitialiser votre mot de passe.
          </p>
          <Link href="/login" className="text-blue-600 hover:underline">
            Retour à la connexion
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form onSubmit={formik.handleSubmit} className="w-96 p-6 bg-white shadow-lg rounded-xl">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Mot de passe oublié
        </h2>

        <p className="text-gray-600 mb-4 text-center">
          Entrez votre email pour recevoir un lien de réinitialisation
        </p>

        <Input
          label="Email"
          type="email"
          name="email"
          value={formik.values.email}
          onChange={formik.handleChange}
          error={formik.touched.email ? formik.errors.email : undefined}
          onBlur={formik.handleBlur}
        />
  <div className="mt-6">
          <Button 
            text={isLoading ? "Envoi en cours..." : "Envoyer"} 
            disabled={isLoading} 
          />
        </div>

        <p className="text-center mt-4 text-sm">
          <Link href="/login" className="text-blue-600 hover:underline">
            Retour à la connexion
          </Link>
        </p>
      </form>
    </div>
  );
}