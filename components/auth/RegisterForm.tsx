"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    if (formData.password !== formData.confirmPassword) {
      setError("Las contraseñas no coinciden");
      return false;
    }

    if (formData.password.length < 7) {
      setError("La contraseña debe tener al menos 7 caracteres");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Error al registrar");
      }

      // Iniciar sesión automáticamente después del registro
      const locale = getCurrentLocale();
      await signIn("credentials", {
        email: formData.email,
        password: formData.password,
        callbackUrl: `/${locale}/chat`,
      });
      
    } catch (error: any) {
      setError(error.message || "Error al registrar el usuario");
      console.error("Error en registro:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Obtener la localización actual de la URL
  const getCurrentLocale = () => {
    if (typeof window !== "undefined") {
      const pathSegments = window.location.pathname.split('/');
      // El primer segmento después de la barra debe ser el locale
      if (pathSegments.length > 1 && pathSegments[1]) {
        return pathSegments[1]; // Por ejemplo, "es-ES", "en-US", etc.
      }
    }
    return "es-ES"; // Locale por defecto si no se puede determinar
  };
  
  const handleGoogleLogin = () => {
    const locale = getCurrentLocale();
    signIn("google", { callbackUrl: `/${locale}/chat` });
  };

  return (
    <div className="w-full max-w-lg p-10 space-y-8 bg-gray-950 rounded-2xl shadow-2xl border-2 border-gray-800">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-3">Crear Cuenta</h1>
        <p className="text-base text-gray-400">
          Regístrate para comenzar a usar la aplicación
        </p>
      </div>

      {error && (
        <div className="p-4 text-sm text-white bg-gradient-to-r from-red-600 to-red-700 rounded-xl shadow-lg">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="name" className="block text-sm font-semibold text-gray-300 mb-2">
            Nombre
          </label>
          <Input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            required
            className="!border-2 !border-gray-800 bg-gray-900 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 placeholder:text-gray-500 rounded-xl h-12"
            placeholder="Tu nombre"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-gray-300 mb-2">
            Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            value={formData.email}
            onChange={handleChange}
            required
            className="!border-2 !border-gray-800 bg-gray-900 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 placeholder:text-gray-500 rounded-xl h-12"
            placeholder="tu@email.com"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-semibold text-gray-300 mb-2">
            Contraseña
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            value={formData.password}
            onChange={handleChange}
            required
            className="!border-2 !border-gray-800 bg-gray-900 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 placeholder:text-gray-500 rounded-xl h-12"
            placeholder="********"
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-semibold text-gray-300 mb-2">
            Confirmar Contraseña
          </label>
          <Input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            className="!border-2 !border-gray-800 bg-gray-900 text-white focus:ring-2 focus:ring-purple-500 focus:border-purple-500 placeholder:text-gray-500 rounded-xl h-12"
            placeholder="********"
          />
        </div>

        <Button
          type="submit"
          className="w-full h-12 text-base"
          disabled={isLoading}
        >
          {isLoading ? "Creando cuenta..." : "Crear Cuenta"}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-800"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-gray-950 text-gray-400 font-medium">O regístrate con</span>
        </div>
      </div>

      <Button
        type="button"
        onClick={handleGoogleLogin}
        variant="outline"
        className="w-full flex items-center justify-center gap-3 h-12 text-base"
        disabled={isLoading}
      >
        <svg width="20" height="20" viewBox="0 0 24 24">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        Google
      </Button>

      <div className="mt-8 text-center text-base">
        <p className="text-gray-300">
          ¿Ya tienes una cuenta?{" "}
          <a href={`/${getCurrentLocale()}/login`} className="text-purple-400 hover:text-purple-300 font-semibold">
            Iniciar Sesión
          </a>
        </p>
      </div>
    </div>
  );
}