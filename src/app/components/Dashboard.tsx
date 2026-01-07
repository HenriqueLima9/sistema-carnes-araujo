"use client";

import { useState, useEffect } from "react";
import { LogOut, Plus, TrendingUp, TrendingDown, DollarSign, FileText, BarChart3, Receipt, Calculator } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import FinancialSummary from "./FinancialSummary";
import BoletosList from "./BoletosList";
import AddBoletoDialog from "./AddBoletoDialog";
import AddEntradaDialog from "./AddEntradaDialog";
import RelatoriosDialog from "./RelatoriosDialog";
import FechamentoDiarioDialog from "./FechamentoDiarioDialog";

interface DashboardProps {
  onLogout: () => void;
}

export default function Dashboard({ onLogout }: DashboardProps) {
  const [showAddBoleto, setShowAddBoleto] = useState(false);
  const [showAddEntrada, setShowAddEntrada] = useState(false);
  const [showRelatorios, setShowRelatorios] = useState(false);
  const [showFechamento, setShowFechamento] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 via-blue-500 to-blue-400 border-b border-blue-200 sticky top-0 z-50 shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo e Título */}
            <div className="flex items-center gap-4">
              <div className="bg-white rounded-lg p-2 shadow-md">
                <img
                  src="https://k6hrqrxuu8obbfwn.public.blob.vercel-storage.com/temp/2acd37ba-2bf5-4972-ac13-0766e493c6dc.jpg"
                  alt="Casa de Carnes Araújo"
                  className="h-10 w-10 object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  Casa de Carnes Araújo
                </h1>
                <p className="text-xs text-blue-100">Sistema de Gestão Financeira</p>
              </div>
            </div>

            {/* Botão Sair */}
            <Button
              onClick={onLogout}
              variant="outline"
              className="border-white/30 text-white hover:bg-white/20 hover:text-white"
            >
              <LogOut size={18} className="mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Botões de Ação Rápida */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Button
            onClick={() => setShowAddBoleto(true)}
            className="h-16 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-semibold shadow-lg transition-all duration-300 hover:scale-105"
          >
            <Receipt size={20} className="mr-2" />
            Novo Boleto
          </Button>

          <Button
            onClick={() => setShowAddEntrada(true)}
            className="h-16 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold shadow-lg transition-all duration-300 hover:scale-105"
          >
            <TrendingUp size={20} className="mr-2" />
            Nova Entrada
          </Button>

          <Button
            onClick={() => setShowFechamento(true)}
            className="h-16 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-semibold shadow-lg transition-all duration-300 hover:scale-105"
          >
            <Calculator size={20} className="mr-2" />
            Fechamento Diário
          </Button>

          <Button
            onClick={() => setShowRelatorios(true)}
            className="h-16 bg-gradient-to-r from-slate-500 to-slate-600 hover:from-slate-600 hover:to-slate-700 text-white font-semibold shadow-lg transition-all duration-300 hover:scale-105"
          >
            <BarChart3 size={20} className="mr-2" />
            Relatórios
          </Button>
        </div>

        {/* Resumo Financeiro */}
        <FinancialSummary key={refreshKey} />

        {/* Lista de Boletos */}
        <BoletosList key={refreshKey} onUpdate={handleRefresh} />
      </main>

      {/* Dialogs */}
      <AddBoletoDialog
        open={showAddBoleto}
        onClose={() => setShowAddBoleto(false)}
        onSuccess={handleRefresh}
      />

      <AddEntradaDialog
        open={showAddEntrada}
        onClose={() => setShowAddEntrada(false)}
        onSuccess={handleRefresh}
      />

      <FechamentoDiarioDialog
        open={showFechamento}
        onClose={() => setShowFechamento(false)}
        onSuccess={handleRefresh}
      />

      <RelatoriosDialog
        open={showRelatorios}
        onClose={() => setShowRelatorios(false)}
      />
    </div>
  );
}