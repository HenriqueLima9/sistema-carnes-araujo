  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const novoFiado = {
      id: Date.now().toString(),
      cliente,
      valor: parseFloat(valor),
      dataVenda,
      status: "pendente" as const,
    };

    // Usar função utilitária para salvar
    const fiados = getFiados();
    fiados.push(novoFiado);
    saveFiados(fiados);

    // Resetar formulário
    setCliente("");
    setValor("");
    setDataVenda("");

    onSuccess();
    onClose();
  };