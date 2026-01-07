"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, DollarSign, AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getBoletos,
  getEntradas,
  formatCurrency,
  calcularTotalEntradasDiarias,
  calcularTotalSaidasDiarias,
  calcularLucroDiario
} from "@/lib/utils-financeiro";

interface FinancialData {
  totalEntradas: number;
  totalSaidas: number;
  lucro: number;
  boletosAbertos: number;
  boletosPagos: number;
  totalBoletosAbertos: number;
  entradasDiarias: number;
  saidasDiarias: number;
  lucroDiario: number;
}

export default function FinancialSummary() {
  const [data, setData] = useState<FinancialData>({
    totalEntradas: 0,
    totalSaidas: 0,
    lucro: 0,
    boletosAbertos: 0,
    boletosPagos: 0,
    totalBoletosAbertos: 0,
    entradasDiarias: 0,
    saidasDiarias: 0,
    lucroDiario: 0,
  });

  useEffect(() => {
    calculateFinancials();
  }, []);

  const calculateFinancials = () => {
    const entradas = getEntradas();
    const boletos = getBoletos();

    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    // Calcular total de entradas do mês atual
    const totalEntradas = entradas
      .filter((e) => {
        const date = new Date(e.data);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      })
      .reduce((sum, e) => sum + parseFloat(String(e.valor)), 0);

    // Calcular total de saídas (boletos pagos) do mês atual
    const totalSaidas = boletos
      .filter((b) => {
        if (b.status !== "pago" || !b.dataPagamento) return false;
        const date = new Date(b.dataPagamento);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      })
      .reduce((sum, b) => sum + parseFloat(String(b.valor)), 0);

    // Contar boletos
    const boletosAbertos = boletos.filter((b) => b.status === "aberto").length;
    const boletosPagos = boletos.filter((b) => b.status === "pago").length;

    // Total de boletos em aberto (valor)
    const totalBoletosAbertos = boletos
      .filter((b) => b.status === "aberto")
      .reduce((sum, b) => sum + parseFloat(String(b.valor)), 0);

    const lucro = totalEntradas - totalSaidas;

    // Cálculos diários
    const entradasDiarias = calcularTotalEntradasDiarias();
    const saidasDiarias = calcularTotalSaidasDiarias();
    const lucroDiario = calcularLucroDiario();

    setData({
      totalEntradas,
      totalSaidas,
      lucro,
      boletosAbertos,
      boletosPagos,
      totalBoletosAbertos,
      entradasDiarias,
      saidasDiarias,
      lucroDiario
    });
  };

  return (
    <div className="space-y-6">
      {/* Card Lucro Diário */}
      <Card className="bg-gradient-to-br from-blue-50 to-slate-50 border-l-4 border-l-blue-500 border-blue-200 p-6 hover:shadow-lg transition-all duration-300">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <p className="text-blue-700 text-sm font-semibold mb-1">Lucro Diário</p>
            <p className="text-4xl font-bold text-blue-700">
              {formatCurrency(data.lucroDiario)}
            </p>
            <div className="flex gap-4 mt-2 text-sm">
              <span className="text-green-600">
                Entradas: {formatCurrency(data.entradasDiarias)}
              </span>
              <span className="text-red-600">
                Saídas: {formatCurrency(data.saidasDiarias)}
              </span>
            </div>
          </div>
          <div className="bg-blue-100 p-4 rounded-xl">
            <DollarSign size={32} className="text-blue-600" />
          </div>
        </div>
        <p className="text-blue-600 text-xs font-medium">
          Vendas do dia menos despesas pagas hoje
        </p>
      </Card>

      {/* Cards Principais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card Entradas */}
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-l-green-500 border-green-200 p-6 hover:shadow-lg transition-all duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <p className="text-green-700 text-sm font-semibold mb-1">Total de Entradas</p>
              <p className="text-3xl font-bold text-green-700">{formatCurrency(data.totalEntradas)}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-xl">
              <TrendingUp size={28} className="text-green-600" />
            </div>
          </div>
          <p className="text-green-600 text-xs font-medium">Mês atual</p>
        </Card>

        {/* Card Saídas */}
        <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-l-4 border-l-red-500 border-red-200 p-6 hover:shadow-lg transition-all duration-300">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <p className="text-red-700 text-sm font-semibold mb-1">Total de Saídas</p>
              <p className="text-3xl font-bold text-red-700">{formatCurrency(data.totalSaidas)}</p>
            </div>
            <div className="bg-red-100 p-3 rounded-xl">
              <TrendingDown size={28} className="text-red-600" />
            </div>
          </div>
          <p className="text-red-600 text-xs font-medium">Boletos pagos este mês</p>
        </Card>

        {/* Card Lucro/Prejuízo */}
        <Card
          className={`border-l-4 p-6 hover:shadow-lg transition-all duration-300 ${
            data.lucro >= 0
              ? "bg-gradient-to-br from-blue-50 to-slate-50 border-l-blue-500 border-blue-200"
              : "bg-gradient-to-br from-red-50 to-orange-50 border-l-red-500 border-red-200"
          }`}
        >
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <p className={`text-sm font-semibold mb-1 ${data.lucro >= 0 ? "text-blue-700" : "text-red-700"}`}>
                {data.lucro >= 0 ? "Lucro" : "Prejuízo"}
              </p>
              <p className={`text-3xl font-bold ${data.lucro >= 0 ? "text-blue-700" : "text-red-700"}`}>
                {formatCurrency(Math.abs(data.lucro))}
              </p>
            </div>
            <div className={`p-3 rounded-xl ${data.lucro >= 0 ? "bg-blue-100" : "bg-red-100"}`}>
              <DollarSign size={28} className={data.lucro >= 0 ? "text-blue-600" : "text-red-600"} />
            </div>
          </div>
          <p className={`text-xs font-medium ${data.lucro >= 0 ? "text-blue-600" : "text-red-600"}`}>
            Resultado do mês
          </p>
        </Card>
      </div>

      {/* Cards de Informações Adicionais */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Boletos em Aberto */}
        <Card className="bg-white border-l-4 border-l-amber-500 border-gray-200 p-5 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Boletos em Aberto</p>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-bold text-amber-600">{data.boletosAbertos}</p>
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300">
                  {formatCurrency(data.totalBoletosAbertos)}
                </Badge>
              </div>
            </div>
            <div className="bg-amber-50 p-3 rounded-xl">
              <AlertCircle size={24} className="text-amber-600" />
            </div>
          </div>
        </Card>

        {/* Boletos Pagos */}
        <Card className="bg-white border-l-4 border-l-green-500 border-gray-200 p-5 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Boletos Pagos</p>
              <p className="text-2xl font-bold text-green-600">{data.boletosPagos}</p>
            </div>
            <div className="bg-green-50 p-3 rounded-xl">
              <TrendingUp size={24} className="text-green-600" />
            </div>
          </div>
        </Card>

        {/* Total de Boletos */}
        <Card className="bg-white border-l-4 border-l-slate-500 border-gray-200 p-5 hover:shadow-lg transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium mb-1">Total de Boletos</p>
              <div className="flex items-center gap-2">
                <p className="text-2xl font-bold text-slate-600">{data.boletosAbertos + data.boletosPagos}</p>
                <div className="flex gap-1">
                  <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-300 text-xs">
                    {data.boletosAbertos} abertos
                  </Badge>
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-300 text-xs">
                    {data.boletosPagos} pagos
                  </Badge>
                </div>
              </div>
            </div>
            <div className="bg-slate-50 p-3 rounded-xl">
              <DollarSign size={24} className="text-slate-600" />
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}