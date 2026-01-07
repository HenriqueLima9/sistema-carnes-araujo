"use client";

import { useState } from "react";
import { X, Receipt, Calendar, DollarSign, Tag } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface AddBoletoDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddBoletoDialog({ open, onClose, onSuccess }: AddBoletoDialogProps) {
  const [nome, setNome] = useState("");
  const [categoria, setCategoria] = useState<"fixo" | "variavel">("fixo");
  const [valor, setValor] = useState("");
  const [dataVencimento, setDataVencimento] = useState("");
  const [formaPagamento, setFormaPagamento] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const novoBoleto = {
      id: Date.now().toString(),
      nome,
      categoria,
      valor: parseFloat(valor),
      dataVencimento,
      status: "aberto" as const,
      formaPagamento: formaPagamento || undefined,
    };

    // Salvar no localStorage
    const stored = localStorage.getItem("araujo_boletos");
    const boletos = stored ? JSON.parse(stored) : [];
    boletos.push(novoBoleto);
    localStorage.setItem("araujo_boletos", JSON.stringify(boletos));

    // Resetar formulário
    setNome("");
    setCategoria("fixo");
    setValor("");
    setDataVencimento("");
    setFormaPagamento("");

    onSuccess();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-[#1A1A1A] to-[#0A0A0A] border-[#8B0000]/50 text-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#DAA520] to-[#FFD700] flex items-center gap-2">
            <Receipt size={24} />
            Novo Boleto
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Nome do Boleto */}
          <div className="space-y-2">
            <Label htmlFor="nome" className="text-gray-300 flex items-center gap-2">
              <Tag size={16} />
              Nome do Boleto
            </Label>
            <Input
              id="nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Energia Elétrica"
              className="bg-[#0A0A0A] border-[#8B0000]/50 text-white"
              required
            />
          </div>

          {/* Categoria */}
          <div className="space-y-2">
            <Label className="text-gray-300">Categoria</Label>
            <Select value={categoria} onValueChange={(v) => setCategoria(v as "fixo" | "variavel")}>
              <SelectTrigger className="bg-[#0A0A0A] border-[#8B0000]/50 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[#1A1A1A] border-[#8B0000]/50">
                <SelectItem value="fixo">Fixo</SelectItem>
                <SelectItem value="variavel">Variável</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Valor */}
          <div className="space-y-2">
            <Label htmlFor="valor" className="text-gray-300 flex items-center gap-2">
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
              className="bg-[#0A0A0A] border-[#8B0000]/50 text-white"
              required
            />
          </div>

          {/* Data de Vencimento */}
          <div className="space-y-2">
            <Label htmlFor="dataVencimento" className="text-gray-300 flex items-center gap-2">
              <Calendar size={16} />
              Data de Vencimento
            </Label>
            <Input
              id="dataVencimento"
              type="date"
              value={dataVencimento}
              onChange={(e) => setDataVencimento(e.target.value)}
              className="bg-[#0A0A0A] border-[#8B0000]/50 text-white"
              required
            />
          </div>

          {/* Forma de Pagamento (Opcional) */}
          <div className="space-y-2">
            <Label htmlFor="formaPagamento" className="text-gray-300">
              Forma de Pagamento (Opcional)
            </Label>
            <Input
              id="formaPagamento"
              value={formaPagamento}
              onChange={(e) => setFormaPagamento(e.target.value)}
              placeholder="Ex: Débito automático"
              className="bg-[#0A0A0A] border-[#8B0000]/50 text-white"
            />
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="flex-1 border-gray-600 text-gray-300 hover:bg-gray-800"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-gradient-to-r from-[#8B0000] to-[#6B0000] hover:from-[#6B0000] hover:to-[#8B0000]"
            >
              Adicionar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
