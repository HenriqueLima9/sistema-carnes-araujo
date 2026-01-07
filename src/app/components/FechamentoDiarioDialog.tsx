"use client";

import { useState, useEffect } from "react";
import { Calculator, Plus, Trash2, Save } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import {
  formatCurrency,
  DespesaDiaria,
  FechamentoDiario,
  getFechamentosDiarios,
  saveFechamentosDiarios
} from "@/lib/utils-financeiro";

interface FechamentoDiarioDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export default function FechamentoDiarioDialog({ open, onClose, onSuccess }: FechamentoDiarioDialogProps) {
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [receitaTotal, setReceitaTotal] = useState("");
  const [despesas, setDespesas] = useState<DespesaDiaria[]>([
    { id: "1", descricao: "", valor: 0 }
  ]);
  const [saldo, setSaldo] = useState(0);

  useEffect(() => {
    if (open) {
      // Reset form
      setData(new Date().toISOString().split('T')[0]);
      setReceitaTotal("");
      setDespesas([{ id: "1", descricao: "", valor: 0 }]);
      setSaldo(0);
    }
  }, [open]);

  useEffect(() => {
    calcularSaldo();
  }, [receitaTotal, despesas]);

  const calcularSaldo = () => {
    const receita = parseFloat(receitaTotal) || 0;
    const totalDespesas = despesas.reduce((sum, d) => sum + (parseFloat(String(d.valor)) || 0), 0);
    setSaldo(receita - totalDespesas);
  };

  const adicionarDespesa = () => {
    const novaDespesa: DespesaDiaria = {
      id: Date.now().toString(),
      descricao: "",
      valor: 0
    };
    setDespesas([...despesas, novaDespesa]);
  };

  const removerDespesa = (id: string) => {
    if (despesas.length > 1) {
      setDespesas(despesas.filter(d => d.id !== id));
    }
  };

  const atualizarDespesa = (id: string, campo: 'descricao' | 'valor', valor: string | number) => {
    setDespesas(despesas.map(d =>
      d.id === id ? { ...d, [campo]: valor } : d
    ));
  };

  const salvarFechamento = () => {
    if (!receitaTotal || parseFloat(receitaTotal) <= 0) {
      alert("Por favor, insira um valor válido para a receita total.");
      return;
    }

    const fechamentos = getFechamentosDiarios();

    // Verificar se já existe fechamento para esta data
    const existente = fechamentos.find(f => f.data === data);
    if (existente) {
      if (!confirm("Já existe um fechamento para esta data. Deseja sobrescrever?")) {
        return;
      }
      // Remove o existente
      const index = fechamentos.findIndex(f => f.id === existente.id);
      fechamentos.splice(index, 1);
    }

    const novoFechamento: FechamentoDiario = {
      id: Date.now().toString(),
      data,
      receitaTotal: parseFloat(receitaTotal),
      despesas: despesas.filter(d => d.descricao.trim() && d.valor > 0),
      saldo
    };

    fechamentos.push(novoFechamento);
    saveFechamentosDiarios(fechamentos);

    onSuccess?.();
    onClose();
  };

  const totalDespesas = despesas.reduce((sum, d) => sum + (parseFloat(String(d.valor)) || 0), 0);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-white border-gray-200 text-gray-900 max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-fuchsia-600 flex items-center gap-2">
            <Calculator size={28} />
            Fechamento Diário
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Data */}
          <div className="space-y-2">
            <Label htmlFor="data" className="text-gray-700 font-medium">Data do Fechamento</Label>
            <Input
              id="data"
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="bg-white border-gray-300"
            />
          </div>

          {/* Receita Total */}
          <div className="space-y-2">
            <Label htmlFor="receita" className="text-gray-700 font-medium">Receita Total do Dia (Vendas)</Label>
            <Input
              id="receita"
              type="number"
              placeholder="Ex: 7000"
              value={receitaTotal}
              onChange={(e) => setReceitaTotal(e.target.value)}
              className="bg-white border-gray-300"
            />
            <p className="text-sm text-gray-500">Exemplo: R$ 7.000 de vendas</p>
          </div>

          {/* Despesas */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-gray-700 font-medium">Despesas Detalhadas</Label>
              <Button
                onClick={adicionarDespesa}
                variant="outline"
                size="sm"
                className="border-purple-300 text-purple-600 hover:bg-purple-50"
              >
                <Plus size={16} className="mr-1" />
                Adicionar Despesa
              </Button>
            </div>

            <div className="space-y-3">
              {despesas.map((despesa, index) => (
                <Card key={despesa.id} className="p-4 bg-gray-50 border-gray-200">
                  <div className="flex items-center gap-3">
                    <div className="flex-1">
                      <Label className="text-sm text-gray-600">Descrição</Label>
                      <Input
                        placeholder={`Ex: ${index === 0 ? 'Bebidas' : 'Carne'}`}
                        value={despesa.descricao}
                        onChange={(e) => atualizarDespesa(despesa.id, 'descricao', e.target.value)}
                        className="bg-white border-gray-300"
                      />
                    </div>
                    <div className="w-32">
                      <Label className="text-sm text-gray-600">Valor</Label>
                      <Input
                        type="number"
                        placeholder="0"
                        value={despesa.valor || ""}
                        onChange={(e) => atualizarDespesa(despesa.id, 'valor', parseFloat(e.target.value) || 0)}
                        className="bg-white border-gray-300"
                      />
                    </div>
                    {despesas.length > 1 && (
                      <Button
                        onClick={() => removerDespesa(despesa.id)}
                        variant="outline"
                        size="sm"
                        className="border-red-300 text-red-600 hover:bg-red-50 mt-6"
                      >
                        <Trash2 size={16} />
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>

            <div className="text-right text-sm text-gray-600">
              Total de Despesas: {formatCurrency(totalDespesas)}
            </div>
          </div>

          {/* Resumo */}
          <Card className="p-4 bg-gradient-to-r from-purple-50 to-fuchsia-50 border-purple-200">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Receita Total:</span>
                <span className="text-green-600 font-bold">{formatCurrency(parseFloat(receitaTotal) || 0)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-700 font-medium">Total Despesas:</span>
                <span className="text-red-600 font-bold">{formatCurrency(totalDespesas)}</span>
              </div>
              <div className="border-t border-purple-300 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-900 font-bold">Saldo Final:</span>
                  <span className={`font-bold text-lg ${saldo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(Math.abs(saldo))}
                    {saldo < 0 && ' (Prejuízo)'}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {/* Botões */}
          <div className="flex gap-3 justify-end">
            <Button
              onClick={onClose}
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </Button>
            <Button
              onClick={salvarFechamento}
              className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-700 hover:to-fuchsia-700 text-white"
            >
              <Save size={18} className="mr-2" />
              Salvar Fechamento
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}