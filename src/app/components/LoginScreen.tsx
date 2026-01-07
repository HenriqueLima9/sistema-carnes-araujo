"use client";

import { useState } from "react";
import { Eye, EyeOff, Fingerprint } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface LoginScreenProps {
  onLogin: () => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);

  // Credenciais padrão (em produção, usar backend seguro)
  const ADMIN_USER = "admin";
  const ADMIN_PASS = "araujo2024";

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsAnimating(true);

    setTimeout(() => {
      if (username === ADMIN_USER && password === ADMIN_PASS) {
        onLogin();
      } else {
        setError("Usuário ou senha incorretos");
        setIsAnimating(false);
      }
    }, 800);
  };

  const handleBiometric = () => {
    setIsAnimating(true);
    // Simulação de biometria (em produção, usar Web Authentication API)
    setTimeout(() => {
      onLogin();
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-fuchsia-800 to-pink-700 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Efeito de fundo animado */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-20 left-20 w-72 h-72 bg-fuchsia-500 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-purple-400 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-pink-500 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Card de Login */}
        <div className={`bg-gradient-to-br from-purple-950/90 to-fuchsia-950/90 rounded-3xl shadow-2xl border border-pink-400/30 p-8 backdrop-blur-xl transition-all duration-500 ${isAnimating ? "scale-95 opacity-80" : "scale-100 opacity-100"}`}>
          {/* Logo */}
          <div className="flex justify-center mb-8 animate-fade-in">
            <div className="relative">
              <img
                src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/2acd37ba-2bf5-4972-ac13-0766e493c6dc.jpg"
                alt="Casa de Carnes Araújo"
                className="h-32 w-32 object-contain drop-shadow-2xl"
              />
              <div className="absolute inset-0 bg-fuchsia-500/30 rounded-full blur-2xl -z-10"></div>
            </div>
          </div>

          {/* Título */}
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-pink-300 via-fuchsia-300 to-purple-300 mb-2">
              Sistema Financeiro
            </h1>
            <p className="text-pink-200/80 text-sm">Casa de Carnes Araújo</p>
          </div>

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-pink-100 font-medium">
                Usuário
              </Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-purple-950/50 border-fuchsia-500/50 text-white placeholder:text-pink-300/50 focus:border-pink-400 focus:ring-pink-400 h-12 text-lg"
                placeholder="Digite seu usuário"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-pink-100 font-medium">
                Senha
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-purple-950/50 border-fuchsia-500/50 text-white placeholder:text-pink-300/50 focus:border-pink-400 focus:ring-pink-400 h-12 text-lg pr-12"
                  placeholder="Digite sua senha"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-pink-300/70 hover:text-pink-300 transition-colors"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-900/30 border border-red-400/50 rounded-lg p-3 text-red-300 text-sm text-center animate-shake">
                {error}
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-fuchsia-600 to-pink-600 hover:from-fuchsia-500 hover:to-pink-500 text-white font-semibold text-lg shadow-lg shadow-fuchsia-500/50 transition-all duration-300 hover:scale-105"
            >
              Entrar
            </Button>
          </form>

          {/* Divisor */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-pink-400/30"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-purple-950/90 text-pink-200/70">ou</span>
            </div>
          </div>

          {/* Biometria */}
          <Button
            type="button"
            onClick={handleBiometric}
            variant="outline"
            className="w-full h-12 border-pink-400/50 text-pink-300 hover:bg-pink-400/10 hover:border-pink-300 transition-all duration-300 group"
          >
            <Fingerprint className="mr-2 group-hover:scale-110 transition-transform" size={20} />
            Entrar com Biometria
          </Button>

          {/* Credenciais de teste */}
          <div className="mt-6 p-4 bg-purple-950/50 rounded-lg border border-pink-400/20">
            <p className="text-xs text-pink-200/70 text-center mb-2">
              <span className="text-pink-300 font-semibold">Credenciais de teste:</span>
            </p>
            <p className="text-xs text-pink-300/60 text-center">
              Usuário: <span className="text-white font-mono">admin</span> | Senha: <span className="text-white font-mono">araujo2024</span>
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 text-pink-200/60 text-sm">
          <p>© 2024 Casa de Carnes Araújo</p>
          <p className="text-xs mt-1">Sistema Premium de Gestão Financeira</p>
        </div>
      </div>
    </div>
  );
}
