"use client";

import { useState } from "react";
import { TrendingUp, Calendar, DollarSign, FileText } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { saveEntradas } from "@/lib/utils-financeiro";

interface AddEntradaDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddEntradaDialog({ open, onClose, onSuccess }: AddEntradaDialogProps) {
  const [valor, setValor] = useState("");
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [observacao, setObservacao] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const novaEntrada = {
      id: Date.now().toString(),
      valor: parseFloat(valor),
      data,
      observacao: observacao.trim() || undefined,
    };

    // Usar função utilitária para salvar
    const entradas = JSON.parse(localStorage.getItem("araujo_entradas") || "[]");
    entradas.push(novaEntrada);
    saveEntradas(entradas);

    // Resetar formulário
    setValor("");
    setData(new Date().toISOString().split('T')[0]);
    setObservacao("");

    onSuccess();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-white border-gray-200 text-gray-900 max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-emerald-600 flex items-center gap-2">
            <TrendingUp size={24} />
            Nova Entrada
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Valor */}
          <div className="space-y-2">
            <Label htmlFor="valor" className="text-gray-700 flex items-center gap-2">
              <DollarSign size={16} />
              Valor
            </Label>
            <Input
              id="valor"
              type="number"
              step="0.01"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
              className="bg-white border-gray-300"
              required
            />
          </div>

          {/* Data */}
          <div className="space-y-2">
            <Label htmlFor="data" className="text-gray-700 flex items-center gap-2">
              <Calendar size={16} />
              Data
            </Label>
            <Input
              id="data"
              type="date"
              value={data}
              onChange={(e) => setData(e.target.value)}
              className="bg-white border-gray-300"
              required
            />
          </div>

          {/* Observação */}
          <div className="space-y-2">
            <Label htmlFor="observacao" className="text-gray-700 flex items-center gap-2">
              <FileText size={16} />
              Observação (opcional)
            </Label>
            <Textarea
              id="observacao"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Ex: Venda de carnes, pagamento de cliente, etc."
              className="bg-white border-gray-300"
              rows={3}
            />
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white"
            >
              Adicionar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}