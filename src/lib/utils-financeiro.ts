// Utilitários compartilhados para o sistema financeiro

export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("pt-BR");
};

export const isVencido = (dateStr: string, status: string): boolean => {
  if (status === "pago") return false;
  const hoje = new Date();
  const vencimento = new Date(dateStr);
  hoje.setHours(0, 0, 0, 0);
  vencimento.setHours(0, 0, 0, 0);
  return vencimento < hoje;
};

export const isVenceHoje = (dateStr: string, status: string): boolean => {
  if (status === "pago") return false;
  const hoje = new Date();
  const vencimento = new Date(dateStr);
  hoje.setHours(0, 0, 0, 0);
  vencimento.setHours(0, 0, 0, 0);
  return vencimento.getTime() === hoje.getTime();
};

// Tipos compartilhados
export interface Boleto {
  id: string;
  nome: string;
  categoria: "fixo" | "variavel";
  valor: number;
  dataVencimento: string;
  status: "pago" | "aberto";
  formaPagamento?: string;
  dataPagamento?: string;
}

export interface Entrada {
  id: string;
  valor: number;
  data: string;
  observacao?: string;
}

export interface DespesaDiaria {
  id: string;
  descricao: string;
  valor: number;
}

export interface FechamentoDiario {
  id: string;
  data: string;
  receitaTotal: number;
  despesas: DespesaDiaria[];
  saldo: number;
}

export interface Fiado {
  id: string;
  cliente: string;
  valor: number;
  dataVenda: string;
  status: "pendente" | "pago";
  dataPagamento?: string;
}

// Funções de localStorage
export const getBoletos = (): Boleto[] => {
  const stored = localStorage.getItem("araujo_boletos");
  return stored ? JSON.parse(stored) : [];
};

export const saveBoletos = (boletos: Boleto[]): void => {
  localStorage.setItem("araujo_boletos", JSON.stringify(boletos));
};

export const getEntradas = (): Entrada[] => {
  const stored = localStorage.getItem("araujo_entradas");
  return stored ? JSON.parse(stored) : [];
};

export const saveEntradas = (entradas: Entrada[]): void => {
  localStorage.setItem("araujo_entradas", JSON.stringify(entradas));
};

export const getFechamentosDiarios = (): FechamentoDiario[] => {
  const stored = localStorage.getItem("araujo_fechamentos_diarios");
  return stored ? JSON.parse(stored) : [];
};

export const saveFechamentosDiarios = (fechamentos: FechamentoDiario[]): void => {
  localStorage.setItem("araujo_fechamentos_diarios", JSON.stringify(fechamentos));
};

export const getFiados = (): Fiado[] => {
  const stored = localStorage.getItem("araujo_fiados");
  return stored ? JSON.parse(stored) : [];
};

export const saveFiados = (fiados: Fiado[]): void => {
  localStorage.setItem("araujo_fiados", JSON.stringify(fiados));
};

// Funções de cálculo financeiro
export const calcularTotalEntradas = (mes?: number, ano?: number): number => {
  const entradas = getEntradas();
  const currentMonth = mes ?? new Date().getMonth();
  const currentYear = ano ?? new Date().getFullYear();

  return entradas
    .filter((e) => {
      const date = new Date(e.data);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    })
    .reduce((sum, e) => sum + parseFloat(String(e.valor)), 0);
};

export const calcularTotalSaidas = (mes?: number, ano?: number): number => {
  const boletos = getBoletos();
  const currentMonth = mes ?? new Date().getMonth();
  const currentYear = ano ?? new Date().getFullYear();

  return boletos
    .filter((b) => {
      if (b.status !== "pago" || !b.dataPagamento) return false;
      const date = new Date(b.dataPagamento);
      return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
    })
    .reduce((sum, b) => sum + parseFloat(String(b.valor)), 0);
};

export const calcularLucro = (mes?: number, ano?: number): number => {
  const entradas = calcularTotalEntradas(mes, ano);
  const saidas = calcularTotalSaidas(mes, ano);
  return entradas - saidas;
};

// Funções para cálculo diário
export const calcularTotalEntradasDiarias = (): number => {
  const entradas = getEntradas();
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  return entradas
    .filter((e) => {
      const date = new Date(e.data);
      date.setHours(0, 0, 0, 0);
      return date.getTime() === hoje.getTime();
    })
    .reduce((sum, e) => sum + parseFloat(String(e.valor)), 0);
};

export const calcularTotalSaidasDiarias = (): number => {
  const boletos = getBoletos();

  return boletos
    .filter((b) => {
      if (b.status !== "pago" || !b.dataPagamento) return false;
      const date = new Date(b.dataPagamento);
      const hoje = new Date();
      hoje.setHours(0, 0, 0, 0);
      date.setHours(0, 0, 0, 0);
      return date.getTime() === hoje.getTime();
    })
    .reduce((sum, b) => sum + parseFloat(String(b.valor)), 0);
};

export const calcularLucroDiario = (): number => {
  const entradas = calcularTotalEntradasDiarias();
  const saidas = calcularTotalSaidasDiarias();
  return entradas - saidas;
};