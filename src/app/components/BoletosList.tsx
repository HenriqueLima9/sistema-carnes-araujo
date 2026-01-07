"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle, Trash2, Calendar, Receipt, CreditCard } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Boleto,
  getBoletos,
  saveBoletos,
  formatCurrency,
  formatDate,
  isVencido,
  isVenceHoje
} from "@/lib/utils-financeiro";

interface BoletosListProps {
  onUpdate: () => void;
}

export default function BoletosList({ onUpdate }: BoletosListProps) {
  const [boletos, setBoletos] = useState<Boleto[]>([]);

  useEffect(() => {
    loadBoletos();
  }, []);

  const loadBoletos = () => {
    const stored = getBoletos();
    // Ordenar por data de vencimento
    stored.sort((a, b) =>
      new Date(a.dataVencimento).getTime() - new Date(b.dataVencimento).getTime()
    );
    setBoletos(stored);
  };

  const toggleStatus = (id: string) => {
    const updated = boletos.map((b) => {
      if (b.id === id) {
        const newStatus = b.status === "pago" ? "aberto" : "pago";
        return {
          ...b,
          status: newStatus,
          dataPagamento: newStatus === "pago" ? new Date().toISOString() : undefined
        } as Boleto;
      }
      return b;
    });
    saveBoletos(updated);
    setBoletos(updated);
    onUpdate();
  };

  const deleteBoleto = (id: string) => {
    if (confirm("Deseja realmente excluir este boleto?")) {
      const updated = boletos.filter((b) => b.id !== id);
      saveBoletos(updated);
      setBoletos(updated);
      onUpdate();
    }
  };

  const boletosAbertos = boletos.filter((b) => b.status === "aberto");
  const boletosPagos = boletos.filter((b) => b.status === "pago");

  const getStatusColor = (boleto: Boleto) => {
    if (boleto.status === "pago") return "green";
    if (isVencido(boleto.dataVencimento, boleto.status)) return "red";
    if (isVenceHoje(boleto.dataVencimento, boleto.status)) return "yellow";
    return "blue";
  };

  const getStatusBadge = (boleto: Boleto) => {
    if (boleto.status === "pago") {
      return <Badge className="bg-green-600 text-white">PAGO</Badge>;
    }
    if (isVencido(boleto.dataVencimento, boleto.status)) {
      return <Badge className="bg-red-600 text-white">VENCIDO</Badge>;
    }
    if (isVenceHoje(boleto.dataVencimento, boleto.status)) {
      return <Badge className="bg-yellow-600 text-white">VENCE HOJE</Badge>;
    }
    return <Badge className="bg-blue-600 text-white">PENDENTE</Badge>;
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="abertos" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-gray-100">
          <TabsTrigger value="abertos" className="data-[state=active]:bg-blue-600 data-[state=active]:text-white">
            <AlertCircle size={18} className="mr-2" />
            Em Aberto ({boletosAbertos.length})
          </TabsTrigger>
          <TabsTrigger value="pagos" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
            <CheckCircle size={18} className="mr-2" />
            Pagos ({boletosPagos.length})
          </TabsTrigger>
        </TabsList>

        {/* Boletos Abertos */}
        <TabsContent value="abertos" className="mt-6">
          {boletosAbertos.length === 0 ? (
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 p-8 text-center">
              <CheckCircle className="mx-auto mb-3 text-green-600" size={48} />
              <p className="text-gray-700 font-medium">Nenhum boleto em aberto</p>
              <p className="text-gray-500 text-sm mt-1">Todos os boletos estão pagos!</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {boletosAbertos.map((boleto) => (
                <Card
                  key={boleto.id}
                  className={`p-6 border-l-4 hover:shadow-lg transition-all duration-300 ${
                    getStatusColor(boleto) === "red"
                      ? "border-l-red-500 bg-red-50 border-red-200"
                      : getStatusColor(boleto) === "yellow"
                      ? "border-l-yellow-500 bg-yellow-50 border-yellow-200"
                      : "border-l-blue-500 bg-blue-50 border-blue-200"
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{boleto.nome}</h3>
                        {getStatusBadge(boleto)}
                        <Badge variant="outline" className="text-xs">
                          {boleto.categoria === "fixo" ? "Fixo" : "Variável"}
                        </Badge>
                      </div>
                      <p className="text-3xl font-bold text-blue-700 mb-3">
                        {formatCurrency(boleto.valor)}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar size={16} className="text-blue-600" />
                          <span className="font-medium">Vencimento:</span>
                          <span>{formatDate(boleto.dataVencimento)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => toggleStatus(boleto.id)}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                    >
                      <CheckCircle size={18} className="mr-2" />
                      Marcar como Pago
                    </Button>
                    <Button
                      onClick={() => deleteBoleto(boleto.id)}
                      variant="destructive"
                      size="icon"
                      className="bg-red-600 hover:bg-red-700"
                    >
                      <Trash2 size={18} />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Boletos Pagos */}
        <TabsContent value="pagos" className="mt-6">
          {boletosPagos.length === 0 ? (
            <Card className="bg-gray-50 border-gray-200 p-8 text-center">
              <AlertCircle className="mx-auto mb-3 text-gray-400" size={48} />
              <p className="text-gray-600 font-medium">Nenhum boleto pago ainda</p>
              <p className="text-gray-500 text-sm mt-1">Os boletos pagos aparecerão aqui</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {boletosPagos.map((boleto) => (
                <Card
                  key={boleto.id}
                  className="bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-l-green-500 border-green-200 p-6 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{boleto.nome}</h3>
                        <Badge className="bg-green-600 text-white">
                          <CheckCircle size={12} className="mr-1" />
                          PAGO
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {boleto.categoria === "fixo" ? "Fixo" : "Variável"}
                        </Badge>
                      </div>
                      <p className="text-2xl font-bold text-green-700 mb-3">
                        {formatCurrency(boleto.valor)}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar size={16} className="text-green-600" />
                          <span className="font-medium">Vencimento:</span>
                          <span>{formatDate(boleto.dataVencimento)}</span>
                        </div>
                        {boleto.dataPagamento && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <CreditCard size={16} className="text-green-600" />
                            <span className="font-medium">Pago em:</span>
                            <span>{formatDate(boleto.dataPagamento)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => toggleStatus(boleto.id)}
                        variant="outline"
                        size="sm"
                        className="border-blue-300 text-blue-700 hover:bg-blue-50"
                      >
                        Reabrir
                      </Button>
                      <Button
                        onClick={() => deleteBoleto(boleto.id)}
                        variant="ghost"
                        size="icon"
                        className="text-gray-400 hover:text-red-600"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}