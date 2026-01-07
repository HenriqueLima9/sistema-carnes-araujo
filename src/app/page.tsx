"use client";

import { useState, useEffect } from "react";
import { redirect } from "next/navigation";
import LoginScreen from "./components/LoginScreen";
import Dashboard from "./components/Dashboard";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verifica se usuário está autenticado
    const auth = localStorage.getItem("araujo_auth");
    if (auth === "authenticated") {
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);

  const handleLogin = () => {
    localStorage.setItem("araujo_auth", "authenticated");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("araujo_auth");
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-fuchsia-800 to-pink-700 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-pink-300"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <Dashboard onLogout={handleLogout} />;
}
