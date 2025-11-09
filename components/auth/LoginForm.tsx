"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email o contraseña incorrectos");
      } else {
        const locale = getCurrentLocale();
        router.push(`/${locale}/chat`);
        router.refresh();
      }
    } catch (error) {
      setError("Ocurrió un error al iniciar sesión");
      console.error("Error en login:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const locale = getCurrentLocale();
    signIn("google", { callbackUrl: `/${locale}/chat` });
  };

  return (
    <div className="w-full max-w-lg p-10 space-y-8 bg-gray-950 rounded-2xl shadow-2xl border-2 border-gray-800">
      <div className="text-center">
        <h1 className="text-4xl font-bold text-white mb-3">Iniciar Sesión</h1>
        <p className="text-base text-gray-400">
          Accede a tu cuenta para continuar
        </p>
      </div>

      {error && (
        <div className="p-4 text-sm text-white bg-gradient-to-r from-red-600 to-red-700 rounded-xl shadow-lg">{error}</div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-gray-300 mb-2">
            Email
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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
          {isLoading ? "Iniciando sesión..." : "Iniciar Sesión"}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-800"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-gray-950 text-gray-400 font-medium">O continúa con</span>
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
          ¿No tienes una cuenta?{" "}
          <a href={`/${getCurrentLocale()}/register`} className="text-purple-400 hover:text-purple-300 font-semibold">
            Regístrate
          </a>
        </p>
      </div>
    </div>
  );
}