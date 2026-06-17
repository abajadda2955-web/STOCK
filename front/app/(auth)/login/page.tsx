"use client";

import toast from "react-hot-toast";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLoginMutation } from "@/apis/User.api";
import { loginSchema } from "./loginSchema";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import { isApiError, getErrorMessage } from "../../../utils/errorHandler";
import { useAppDispatch } from "../../../store/hooks";
import { setCredentials } from "../../../store/authSlice";
import { useEffect } from "react";

export default function Login() {
  const router   = useRouter();
  const dispatch = useAppDispatch();
  const [login, { isLoading }] = useLoginMutation();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      router.replace("/dashboard");
    }
  }, [router]);

  const formik = useFormik({
    initialValues: { email: "", password: "" },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      try {
        // 1. Login → récupère le token
        const data = await login(values).unwrap();

        // 2. Appel /me pour récupérer les infos complètes de l'utilisateur
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/me`, {
          headers: { Authorization: `Bearer ${data.token}` },
        });

        if (!response.ok) {
          throw new Error("Impossible de récupérer l'utilisateur");
        }
        

        const me = await response.json();

        // 3. Construire l'objet user avec exactement les champs voulus
        const user = {
          id:        me.id,
          firstname: me.firstname,
          lastname:  me.lastname,
          email:     me.email,
          roles:     me.roles,        
        };

        // 4. Dispatcher → Redux store + localStorage (géré dans authSlice)
        dispatch(setCredentials({ user, token: data.token }));

        toast.success("Connexion réussie !");
        router.push("/dashboard");
      } catch (err) {
        if (isApiError(err)) {
          toast.error(getErrorMessage(err));
        } else {
          toast.error("Erreur de connexion");
        }
      }
    },
  });

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <form
        onSubmit={formik.handleSubmit}
        className="w-96 p-6 bg-white shadow-lg rounded-xl"
      >
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          Connexion
        </h2>

        <Input
          label="Email"
          type="email"
          name="email"
          value={formik.values.email}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.email ? formik.errors.email : undefined}
        />

        <Input
          label="Mot de passe"
          type="password"
          name="password"
          value={formik.values.password}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          error={formik.touched.password ? formik.errors.password : undefined}
        />

        <Button
          text={isLoading ? "Connexion..." : "Se connecter"}
          disabled={isLoading}
        />

        <div className="flex justify-between mt-4 text-sm">
          <Link href="/register" className="text-blue-600 hover:underline">
            Créer un compte
          </Link>
          <Link href="/forget-password" className="text-blue-600 hover:underline">
            Mot de passe oublié ?
          </Link>
        </div>
      </form>
    </div>
  );
}