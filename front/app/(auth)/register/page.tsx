 "use client";
import toast from "react-hot-toast";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLoginMutation, useRegisterMutation } from "@/apis/User.api";
import { registerSchema } from "./registerSchema";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import { isApiError, getErrorMessage } from '../../../utils/errorHandler';
import { get } from "http";
import { PassThrough } from "stream";
import { useEffect } from "react";




interface ApiError {
  status?: number;
  data?: {
    message?: string;
  };
}

export default function Register() {
  const router = useRouter();
   const [register, { isLoading: isRegistering, isSuccess: isRegistered, data: userCreated }] = useRegisterMutation();
  const [login, { isLoading: isLoggingIn, isSuccess: isLoggedIn, data: loginData }] = useLoginMutation();
  
  const formik = useFormik({
    initialValues: { firstname: '', lastname: '', email: '', password: '' },
    validationSchema: registerSchema,
    onSubmit: async (values) => {
      try {
        await register({
          firstname: values.firstname,
          lastname: values.lastname,
          email: values.email,
          plainPassword: values.password,
        }).unwrap();
        toast.success("Compte créé avec succès !");
        router.push("/login");
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    },
  });
  //  Auto-login après inscription réussie
  useEffect(() => {
    if (isRegistered && userCreated?.email && formik.values.password) {
      login({ email: userCreated.email, password: formik.values.password });
    }
  }, [isRegistered, userCreated, formik.values.password, login]);

  //  Stocker le token
  useEffect(() => {
    if (isLoggedIn && loginData?.token) {
      localStorage.setItem('token', loginData.token);
      toast.success('Compte créé et connexion réussie !');
      router.push('/dashboard');
    }
  }, [isLoggedIn, loginData, router]);

  const isLoading = isRegistering || isLoggingIn;

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form onSubmit={formik.handleSubmit} className="w-96 p-6 bg-white shadow-lg rounded-xl">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Inscription</h2>

        <Input
          label="Prénom"
          type="text"
          name="firstname"
          value={formik.values.firstname}
          onChange={formik.handleChange}
          error={formik.touched.firstname ? formik.errors.firstname : undefined}
          onBlur={formik.handleBlur}
        />

        <Input
          label="Nom"
          type="text"
          name="lastname"
          value={formik.values.lastname}
          onChange={formik.handleChange}
          error={formik.touched.lastname ? formik.errors.lastname : undefined}
          onBlur={formik.handleBlur}
        />

        <Input
          label="Email"
          type="email"
          name="email"
          value={formik.values.email}
          onChange={formik.handleChange}
          error={formik.touched.email ? formik.errors.email : undefined}
          onBlur={formik.handleBlur}
        />

        <Input
          label="Mot de passe"
          type="password"
          name="password"
          value={formik.values.password}
          onChange={formik.handleChange}
          error={formik.touched.password ? formik.errors.password : undefined}
          onBlur={formik.handleBlur}
        />

        <Button text={isLoading ? "Inscription..." : "S'inscrire"} disabled={isLoading} />

        <p className="text-center mt-4 text-sm text-gray-600">
          Déjà un compte ?{" "}
          <Link href="/login" className="text-blue-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </form>
    </div>
  );
}