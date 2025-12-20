"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { loginSchema, registerSchema } from "@/lib/schema";
import { z } from "zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Github } from "lucide-react";

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
  });

  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" }
  });

  return (
    <div className="min-h-screen bg-background px-4 py-16">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-8">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Finanzas personales
          </p>
          <h1 className="mt-2 text-3xl font-semibold">Accede a tu panel</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Controla tu dinero con seguridad y datos locales.
          </p>
        </div>

        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>
              {mode === "login" ? "Iniciar sesion" : "Crear cuenta"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {mode === "login" ? (
              <form
                className="space-y-4"
                onSubmit={loginForm.handleSubmit(async (values) => {
                  const result = await signIn("credentials", {
                    ...values,
                    redirect: true,
                    callbackUrl: "/"
                  });
                  if (result?.error) {
                    toast.error("Credenciales invalidas");
                  }
                })}
              >
                <div className="space-y-2">
                  <Label htmlFor="login-email">Correo</Label>
                  <Input id="login-email" {...loginForm.register("email")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="login-password">Contrasena</Label>
                  <Input
                    id="login-password"
                    type="password"
                    {...loginForm.register("password")}
                  />
                </div>
                <Button type="submit" className="w-full">
                  Entrar
                </Button>
              </form>
            ) : (
              <form
                className="space-y-4"
                onSubmit={registerForm.handleSubmit(async (values) => {
                  const res = await fetch("/api/auth/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(values)
                  });
                  if (!res.ok) {
                    toast.error("No se pudo crear el usuario");
                    return;
                  }
                  toast.success("Cuenta creada. Inicia sesion");
                  setMode("login");
                })}
              >
                <div className="space-y-2">
                  <Label htmlFor="register-name">Nombre</Label>
                  <Input id="register-name" {...registerForm.register("name")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-email">Correo</Label>
                  <Input id="register-email" {...registerForm.register("email")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="register-password">Contrasena</Label>
                  <Input
                    id="register-password"
                    type="password"
                    {...registerForm.register("password")}
                  />
                </div>
                <Button type="submit" className="w-full">
                  Crear cuenta
                </Button>
              </form>
            )}

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" />
                O continua con
                <span className="h-px flex-1 bg-border" />
              </div>
              <div className="grid gap-3">
                <Button
                  variant="outline"
                  onClick={() => signIn("google", { callbackUrl: "/" })}
                >
                  Google
                </Button>
                <Button
                  variant="outline"
                  onClick={() => signIn("github", { callbackUrl: "/" })}
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </Button>
              </div>
            </div>

            <Button
              variant="ghost"
              className="w-full"
              onClick={() => setMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login"
                ? "No tienes cuenta? Crear una"
                : "Ya tienes cuenta? Inicia sesion"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
