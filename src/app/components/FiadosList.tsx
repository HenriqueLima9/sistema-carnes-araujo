"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CheckCircle, Trash2, Calendar, ShoppingCart, User } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Fiado,
  getFiados,
  saveFiados,
  formatCurrency,
  formatDate,
} from "@/lib/utils-financeiro";

interface FiadosListProps {
  onUpdate: () => void;
}

export default function FiadosList({ onUpdate }: FiadosListProps) {
  const [fiados, setFiados] = useState<Fiado[]>([]);

  useEffect(() => {
    loadFiados();
  }, []);

  const loadFiados = () => {
    const stored = getFiados();
    // Ordenar por data de venda
    stored.sort((a, b) =>
      new Date(a.dataVenda).getTime() - new Date(b.dataVenda).getTime()
    );
    setFiados(stored);
  };

  const toggleStatus = (id: string) => {
    const updated = fiados.map((f) => {
      if (f.id === id) {
        const newStatus = f.status === "pago" ? "pendente" : "pago";
        return {
          ...f,
          status: newStatus,
          dataPagamento: newStatus === "pago" ? new Date().toISOString() : undefined
        } as Fiado;
      }
      return f;
    });
    saveFiados(updated);
    setFiados(updated);
    onUpdate();
  };

  const deleteFiado = (id: string) => {
    if (confirm("Deseja realmente excluir este fiado?")) {
      const updated = fiados.filter((f) => f.id !== id);
      saveFiados(updated);
      setFiados(updated);
      onUpdate();
    }
  };

  const fiadosPendentes = fiados.filter((f) => f.status === "pendente");
  const fiadosPagos = fiados.filter((f) => f.status === "pago");

  return (
    <div className="space-y-6">
      <Tabs defaultValue="pendentes" className="w-full">
        <TabsList className="grid w-full grid-cols-2 bg-gray-100">
          <TabsTrigger value="pendentes" className="data-[state=active]:bg-orange-600 data-[state=active]:text-white">
            <AlertCircle size={18} className="mr-2" />
            Pendentes ({fiadosPendentes.length})
          </TabsTrigger>
          <TabsTrigger value="pagos" className="data-[state=active]:bg-green-600 data-[state=active]:text-white">
            <CheckCircle size={18} className="mr-2" />
            Pagos ({fiadosPagos.length})
          </TabsTrigger>
        </TabsList>

        {/* Fiados Pendentes */}
        <TabsContent value="pendentes" className="mt-6">
          {fiadosPendentes.length === 0 ? (
            <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 p-8 text-center">
              <CheckCircle className="mx-auto mb-3 text-green-600" size={48} />
              <p className="text-gray-700 font-medium">Nenhum fiado pendente</p>
              <p className="text-gray-500 text-sm mt-1">Todos os fiados estão em dia!</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {fiadosPendentes.map((fiado) => (
                <Card
                  key={fiado.id}
                  className="p-6 border-l-4 border-l-orange-500 bg-orange-50 border-orange-200 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">{fiado.cliente}</h3>
                        <Badge
                          variant="outline"
                          className="text-xs bg-orange-100 text-orange-700 border-orange-300"
                        >
                          <ShoppingCart size={12} className="mr-1" />
                          Fiado
                        </Badge>
                      </div>
                      <p className="text-3xl font-bold text-orange-700 mb-3">
                        {formatCurrency(fiado.valor)}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar size={16} className="text-orange-600" />
                          <span className="font-medium">Data da Venda:</span>
                          <span>{formatDate(fiado.dataVenda)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => toggleStatus(fiado.id)}
                      className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
                    >
                      <CheckCircle size={18} className="mr-2" />
                      Marcar como Pago
                    </Button>
                    <Button
                      onClick={() => deleteFiado(fiado.id)}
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

        {/* Fiados Pagos */}
        <TabsContent value="pagos" className="mt-6">
          {fiadosPagos.length === 0 ? (
            <Card className="bg-gray-50 border-gray-200 p-8 text-center">
              <AlertCircle className="mx-auto mb-3 text-gray-400" size={48} />
              <p className="text-gray-600 font-medium">Nenhum fiado pago ainda</p>
              <p className="text-gray-500 text-sm mt-1">Os fiados pagos aparecerão aqui</p>
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {fiadosPagos.map((fiado) => (
                <Card
                  key={fiado.id}
                  className="bg-gradient-to-br from-green-50 to-emerald-50 border-l-4 border-l-green-500 border-green-200 p-6 hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-bold text-gray-900">{fiado.cliente}</h3>
                        <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-700 border-blue-300">
                          <ShoppingCart size={12} className="mr-1" />
                          Fiado
                        </Badge>
                        <Badge className="bg-green-600 text-white text-xs">
                          <CheckCircle size={12} className="mr-1" />
                          PAGO
                        </Badge>
                      </div>
                      <p className="text-2xl font-bold text-green-700 mb-3">
                        {formatCurrency(fiado.valor)}
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Calendar size={16} className="text-green-600" />
                          <span className="font-medium">Data da Venda:</span>
                          <span>{formatDate(fiado.dataVenda)}</span>
                        </div>
                        {fiado.dataPagamento && (
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <CheckCircle size={16} className="text-green-600" />
                            <span className="font-medium">Pago em:</span>
                            <span>{formatDate(fiado.dataPagamento)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => toggleStatus(fiado.id)}
                        variant="outline"
                        size="sm"
                        className="border-blue-300 text-blue-700 hover:bg-blue-50"
                      >
                        Reabrir
                      </Button>
                      <Button
                        onClick={() => deleteFiado(fiado.id)}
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