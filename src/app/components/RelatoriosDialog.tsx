"use client";

import { useState, useEffect } from "react";
import { Calendar, DollarSign, TrendingUp, TrendingDown, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getEntradas,
  getBoletos,
  formatCurrency,
  formatDate,
  getFechamentosDiarios,
  FechamentoDiario
} from "@/lib/utils-financeiro";

interface RelatoriosDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function RelatoriosDialog({ open, onClose }: RelatoriosDialogProps) {
  const [activeTab, setActiveTab] = useState("diario");
  const [dailyData, setDailyData] = useState<any[]>([]);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [yearlyData, setYearlyData] = useState<any[]>([]);
  const [fechamentos, setFechamentos] = useState<FechamentoDiario[]>([]);

  useEffect(() => {
    if (open) {
      calculateDailyData();
      calculateMonthlyData();
      calculateYearlyData();
      loadFechamentos();
    }
  }, [open]);

  const calculateDailyData = () => {
    const entradas = getEntradas();
    const boletos = getBoletos();

    // Agrupar por dia
    const dailyMap = new Map();

    entradas.forEach(entrada => {
      const date = new Date(entrada.data).toISOString().split('T')[0];
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { date, entradas: 0, saidas: 0, lucro: 0 });
      }
      dailyMap.get(date).entradas += entrada.valor;
    });

    boletos.filter(b => b.status === "pago" && b.dataPagamento).forEach(boleto => {
      const date = new Date(boleto.dataPagamento!).toISOString().split('T')[0];
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { date, entradas: 0, saidas: 0, lucro: 0 });
      }
      dailyMap.get(date).saidas += boleto.valor;
    });

    const dailyArray = Array.from(dailyMap.values())
      .map(day => ({ ...day, lucro: day.entradas - day.saidas }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 30); // Últimos 30 dias

    setDailyData(dailyArray);
  };

  const calculateMonthlyData = () => {
    const entradas = getEntradas();
    const boletos = getBoletos();

    const monthlyMap = new Map();

    entradas.forEach(entrada => {
      const date = new Date(entrada.data);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyMap.has(key)) {
        monthlyMap.set(key, { month: key, entradas: 0, saidas: 0, lucro: 0 });
      }
      monthlyMap.get(key).entradas += entrada.valor;
    });

    boletos.filter(b => b.status === "pago" && b.dataPagamento).forEach(boleto => {
      const date = new Date(boleto.dataPagamento!);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyMap.has(key)) {
        monthlyMap.set(key, { month: key, entradas: 0, saidas: 0, lucro: 0 });
      }
      monthlyMap.get(key).saidas += boleto.valor;
    });

    const monthlyArray = Array.from(monthlyMap.values())
      .map(month => ({ ...month, lucro: month.entradas - month.saidas }))
      .sort((a, b) => b.month.localeCompare(a.month))
      .slice(0, 12); // Últimos 12 meses

    setMonthlyData(monthlyArray);
  };

  const calculateYearlyData = () => {
    const entradas = getEntradas();
    const boletos = getBoletos();

    const yearlyMap = new Map();

    entradas.forEach(entrada => {
      const year = new Date(entrada.data).getFullYear().toString();
      if (!yearlyMap.has(year)) {
        yearlyMap.set(year, { year, entradas: 0, saidas: 0, lucro: 0 });
      }
      yearlyMap.get(year).entradas += entrada.valor;
    });

    boletos.filter(b => b.status === "pago" && b.dataPagamento).forEach(boleto => {
      const year = new Date(boleto.dataPagamento!).getFullYear().toString();
      if (!yearlyMap.has(year)) {
        yearlyMap.set(year, { year, entradas: 0, saidas: 0, lucro: 0 });
      }
      yearlyMap.get(year).saidas += boleto.valor;
    });

    const yearlyArray = Array.from(yearlyMap.values())
      .map(year => ({ ...year, lucro: year.entradas - year.saidas }))
      .sort((a, b) => parseInt(b.year) - parseInt(a.year));

    setYearlyData(yearlyArray);
  };

  const loadFechamentos = () => {
    const fechamentosData = getFechamentosDiarios();
    setFechamentos(fechamentosData.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()));
  };

  const formatMonthYear = (monthKey: string) => {
    const [year, month] = monthKey.split('-');
    const date = new Date(parseInt(year), parseInt(month) - 1);
    return date.toLocaleDateString('pt-BR', { year: 'numeric', month: 'long' });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-white border-gray-200 text-gray-900 max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-fuchsia-600 flex items-center gap-2">
            <FileText size={28} />
            Relatórios Financeiros
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 bg-gray-100">
            <TabsTrigger value="diario" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              Diário
            </TabsTrigger>
            <TabsTrigger value="fechamentos" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              Fechamentos
            </TabsTrigger>
            <TabsTrigger value="mensal" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              Mensal
            </TabsTrigger>
            <TabsTrigger value="anual" className="data-[state=active]:bg-purple-600 data-[state=active]:text-white">
              Anual
            </TabsTrigger>
          </TabsList>

          <TabsContent value="diario" className="space-y-4">
            <div className="text-sm text-gray-600 mb-4">
              Movimentações diárias dos últimos 30 dias
            </div>
            <div className="grid gap-4 max-h-96 overflow-y-auto">
              {dailyData.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum dado encontrado
                </div>
              ) : (
                dailyData.map((day) => (
                  <Card key={day.date} className="p-4 bg-gray-50 border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Calendar size={20} className="text-purple-600" />
                        <div>
                          <div className="font-medium text-gray-900">{formatDate(day.date)}</div>
                          <div className="text-sm text-gray-500">Relatório automático</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="text-sm text-green-600">Entradas</div>
                            <div className="font-semibold text-green-600">{formatCurrency(day.entradas)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-red-600">Saídas</div>
                            <div className="font-semibold text-red-600">{formatCurrency(day.saidas)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Lucro</div>
                            <div className={`font-bold ${day.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {formatCurrency(day.lucro)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="fechamentos" className="space-y-4">
            <div className="text-sm text-gray-600 mb-4">
              Fechamentos diários manuais realizados
            </div>
            <div className="grid gap-4 max-h-96 overflow-y-auto">
              {fechamentos.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum fechamento realizado ainda
                </div>
              ) : (
                fechamentos.map((fechamento) => (
                  <Card key={fechamento.id} className="p-4 bg-gradient-to-r from-purple-50 to-fuchsia-50 border-purple-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Calendar size={20} className="text-purple-600" />
                        <div>
                          <div className="font-medium text-gray-900">{formatDate(fechamento.data)}</div>
                          <div className="text-sm text-gray-500">Fechamento manual</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="text-sm text-green-600">Receita</div>
                            <div className="font-semibold text-green-600">{formatCurrency(fechamento.receitaTotal)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-red-600">Despesas</div>
                            <div className="font-semibold text-red-600">
                              {formatCurrency(fechamento.despesas.reduce((sum, d) => sum + d.valor, 0))}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Saldo</div>
                            <div className={`font-bold ${fechamento.saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {formatCurrency(Math.abs(fechamento.saldo))}
                              {fechamento.saldo < 0 && ' (Prejuízo)'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    {fechamento.despesas.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-purple-200">
                        <div className="text-sm text-gray-600 mb-2">Despesas detalhadas:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {fechamento.despesas.map((despesa, index) => (
                            <div key={index} className="flex justify-between text-sm">
                              <span className="text-gray-700">{despesa.descricao}:</span>
                              <span className="text-red-600 font-medium">{formatCurrency(despesa.valor)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="mensal" className="space-y-4">
            <div className="text-sm text-gray-600 mb-4">
              Movimentações mensais dos últimos 12 meses
            </div>
            <div className="grid gap-4 max-h-96 overflow-y-auto">
              {monthlyData.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum dado encontrado
                </div>
              ) : (
                monthlyData.map((month) => (
                  <Card key={month.month} className="p-4 bg-gray-50 border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Calendar size={20} className="text-purple-600" />
                        <div className="font-medium text-gray-900">{formatMonthYear(month.month)}</div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="text-sm text-green-600">Entradas</div>
                            <div className="font-semibold text-green-600">{formatCurrency(month.entradas)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-red-600">Saídas</div>
                            <div className="font-semibold text-red-600">{formatCurrency(month.saidas)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Lucro</div>
                            <div className={`font-bold ${month.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {formatCurrency(month.lucro)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="anual" className="space-y-4">
            <div className="text-sm text-gray-600 mb-4">
              Movimentações anuais
            </div>
            <div className="grid gap-4 max-h-96 overflow-y-auto">
              {yearlyData.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Nenhum dado encontrado
                </div>
              ) : (
                yearlyData.map((year) => (
                  <Card key={year.year} className="p-4 bg-gray-50 border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Calendar size={20} className="text-purple-600" />
                        <div className="font-medium text-gray-900">{year.year}</div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="text-sm text-green-600">Entradas</div>
                            <div className="font-semibold text-green-600">{formatCurrency(year.entradas)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-red-600">Saídas</div>
                            <div className="font-semibold text-red-600">{formatCurrency(year.saidas)}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Lucro</div>
                            <div className={`font-bold ${year.lucro >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                              {formatCurrency(year.lucro)}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}