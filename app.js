const PRODUTOS = [
  {
    id: "panetone-trufado",
    categoria: "Clássico Natalino",
    nome: "Panetone Trufado de Chocolate",
    descricao: "Massa macia com recheio cremoso de brigadeiro meio amargo (700g).",
    preco: 58.0
  },
  {
    id: "caixa-brigadeiros",
    categoria: "Presenteável",
    nome: "Caixa de Brigadeiros Natalinos (12 un.)",
    descricao: "Sabores sortidos de nozes, pistache, frutas secas e chocolate ao leite.",
    preco: 44.0
  },
  {
    id: "biscoitos-amanteigados",
    categoria: "Lembrancinha",
    nome: "Biscoitos Amanteigados com Canela",
    descricao: "Biscoitos decorados com glacê natalino e toque de canela (250g).",
    preco: 26.0
  },
  {
    id: "kit-ceia",
    categoria: "Especial de Natal",
    nome: "Kit Degustação da Ceia",
    descricao: "Mini chocotone, 6 doces finos e biscoitos natalinos em caixa especial.",
    preco: 79.0
  }
];

const CHAVE_STORAGE = "loja_doces_natalinos_pedidos_v1";

const PEDIDOS_INICIAIS = [
  {
    codigoPedido: "NAT-1001",
    clienteNome: "Ana Paula Lima",
    clienteContato: "(19) 98888-1111",
    dataEntrega: "2026-12-22",
    itens: [
      { nome: "Panetone Trufado de Chocolate", qtd: 1, preco: 58.0 },
      { nome: "Caixa de Brigadeiros Natalinos (12 un.)", qtd: 1, preco: 44.0 }
    ],
    valorTotal: 102.0,
    metodoPagamento: "Pix (Teste)",
    statusPagamento: "Aprovado (Teste)",
    codigoTransacaoFake: "FAKE-PIX-8A41F2",
    statusPedido: "Em produção",
    observacoes: "Entregar no período da tarde."
  },
  {
    codigoPedido: "NAT-1002",
    clienteNome: "Carlos Eduardo Mendes",
    clienteContato: "(19) 97777-2222",
    dataEntrega: "2026-12-23",
    itens: [
      { nome: "Kit Degustação da Ceia", qtd: 2, preco: 79.0 }
    ],
    valorTotal: 158.0,
    metodoPagamento: "Cartão de Crédito (Teste)",
    statusPagamento: "Aprovado (Teste)",
    codigoTransacaoFake: "FAKE-CRD-3C90B7",
    statusPedido: "Recebido",
    observacoes: ""
  }
];

function formatarMoeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function carregarPedidos() {
  const salvo = localStorage.getItem(CHAVE_STORAGE);
  if (!salvo) {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(PEDIDOS_INICIAIS));
    return [...PEDIDOS_INICIAIS];
  }
  try {
    return JSON.parse(salvo);
  } catch {
    return [...PEDIDOS_INICIAIS];
  }
}

function salvarPedidos(lista) {
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista));
}

function renderizarProdutos() {
  const container = document.getElementById("lista-produtos");
  container.innerHTML = PRODUTOS.map(
    (item) => `
      <article class="produto-card">
        <div>
          <span class="produto-tag">${item.categoria}</span>
          <h3>${item.nome}</h3>
          <p class="descricao-secao" style="margin-bottom: 4px;">${item.descricao}</p>
          <p class="produto-preco">${formatarMoeda(item.preco)}</p>
        </div>
        <div class="controle-qtd">
          <label for="qtd-${item.id}">Qtd:</label>
          <input
            type="number"
            id="qtd-${item.id}"
            data-id="${item.id}"
            min="0"
            max="50"
            value="0"
          />
        </div>
      </article>
    `
  ).join("");

  container.querySelectorAll('input[type="number"]').forEach((input) => {
    input.addEventListener("input", atualizarTotal);
  });
}

function obterItensSelecionados() {
  const selecionados = [];
  document.querySelectorAll('#lista-produtos input[type="number"]').forEach((input) => {
    const qtd = parseInt(input.value, 10) || 0;
    if (qtd > 0) {
      const prod = PRODUTOS.find((p) => p.id === input.dataset.id);
      if (prod) {
        selecionados.push({
          nome: prod.nome,
          qtd,
          preco: prod.preco
        });
      }
    }
  });
  return selecionados;
}

function atualizarTotal() {
  const itens = obterItensSelecionados();
  const total = itens.reduce((acc, item) => acc + item.preco * item.qtd, 0);
  document.getElementById("valor-total").textContent = formatarMoeda(total);
  return total;
}

function atualizarPainelPagamentoFake() {
  const metodo = document.getElementById("metodo-pagamento").value;
  const painel = document.getElementById("painel-pagamento-fake");

  if (metodo.startsWith("Pix")) {
    painel.innerHTML = `
      <strong>Simulação Pix (Teste):</strong> Ao confirmar, será gerada uma chave/código fictício
      (<code>FAKE-PIX-...</code>) com aprovação automática para teste.
    `;
  } else if (metodo.startsWith("Cartão")) {
    painel.innerHTML = `
      <strong>Simulação Cartão de Crédito (Teste):</strong> Nenhum número de cartão real é solicitado.
      Será gerado um código de autorização fictício (<code>FAKE-CRD-...</code>) para teste.
    `;
  } else {
    painel.innerHTML = `
      <strong>Simulação na Retirada (Teste):</strong> Pedido registrado com pagamento simulado na retirada
      (<code>FAKE-RET-...</code>).
    `;
  }
}

function gerarCodigoPedido() {
  const numero = Math.floor(1003 + Math.random() * 8997);
  return `NAT-${numero}`;
}

function gerarCodigoTransacaoFake(metodo) {
  const sufixo = Math.random().toString(36).substring(2, 8).toUpperCase();
  if (metodo.startsWith("Cartão")) return `FAKE-CRD-${sufixo}`;
  if (metodo.startsWith("Retirada")) return `FAKE-RET-${sufixo}`;
  return `FAKE-PIX-${sufixo}`;
}

function renderizarDetalhesPedido(pedido) {
  const itensHtml = pedido.itens
    .map((i) => `<li>${i.qtd}x ${i.nome} — ${formatarMoeda(i.preco * i.qtd)}</li>`)
    .join("");

  return `
    <h3>Pedido ${pedido.codigoPedido}</h3>
    <p><strong>Cliente:</strong> ${pedido.clienteNome} (${pedido.clienteContato})</p>
    <p><strong>Data desejada:</strong> ${pedido.dataEntrega}</p>
    <p><strong>Status do pedido:</strong> ${pedido.statusPedido}</p>
    <p><strong>Pagamento (Teste):</strong> ${pedido.metodoPagamento} • <strong>${pedido.statusPagamento}</strong></p>
    <p><strong>Código da transação fake:</strong> <code>${pedido.codigoTransacaoFake}</code></p>
    <ul style="margin: 10px 0 10px 20px;">${itensHtml}</ul>
    <p><strong>Total:</strong> ${formatarMoeda(pedido.valorTotal)}</p>
    ${pedido.observacoes ? `<p><strong>Observações:</strong> ${pedido.observacoes}</p>` : ""}
  `;
}

document.addEventListener("DOMContentLoaded", () => {
  carregarPedidos();
  renderizarProdutos();
  atualizarTotal();
  atualizarPainelPagamentoFake();

  const dataInput = document.getElementById("data-entrega");
  dataInput.value = "2026-12-20";

  document
    .getElementById("metodo-pagamento")
    .addEventListener("change", atualizarPainelPagamentoFake);

  document.getElementById("form-pedido").addEventListener("submit", (e) => {
    e.preventDefault();
    const itens = obterItensSelecionados();
    const resPedido = document.getElementById("resultado-pedido");

    if (itens.length === 0) {
      resPedido.className = "resultado-box resultado-erro";
      resPedido.innerHTML = "<p><strong>Selecione pelo menos 1 item</strong> na vitrine antes de confirmar.</p>";
      return;
    }

    const clienteNome = document.getElementById("cliente-nome").value.trim();
    const clienteContato = document.getElementById("cliente-contato").value.trim();
    const dataEntrega = document.getElementById("data-entrega").value;
    const metodoPagamento = document.getElementById("metodo-pagamento").value;
    const observacoes = document.getElementById("observacoes").value.trim();
    const valorTotal = atualizarTotal();

    const novoPedido = {
      codigoPedido: gerarCodigoPedido(),
      clienteNome,
      clienteContato,
      dataEntrega,
      itens,
      valorTotal,
      metodoPagamento,
      statusPagamento: "Aprovado (Teste)",
      codigoTransacaoFake: gerarCodigoTransacaoFake(metodoPagamento),
      statusPedido: "Recebido",
      observacoes
    };

    const pedidos = carregarPedidos();
    pedidos.unshift(novoPedido);
    salvarPedidos(pedidos);

    resPedido.className = "resultado-box";
    resPedido.innerHTML = `
      <p style="color: #1f5c3e; font-weight: bold; margin-bottom: 8px;">
        Encomenda simulada registrada com sucesso! Anote o código para consultar em #consultar.
      </p>
      ${renderizarDetalhesPedido(novoPedido)}
    `;

    document.getElementById("codigo-consulta").value = novoPedido.codigoPedido;
  });

  document.getElementById("form-consulta").addEventListener("submit", (e) => {
    e.preventDefault();
    const termo = document.getElementById("codigo-consulta").value.trim().toUpperCase();
    const pedidos = carregarPedidos();
    const encontrado = pedidos.find((p) => p.codigoPedido.toUpperCase() === termo);
    const resConsulta = document.getElementById("resultado-consulta");

    if (!encontrado) {
      resConsulta.className = "resultado-box resultado-erro";
      resConsulta.innerHTML = `<p>Nenhum pedido encontrado com o código <strong>${termo}</strong>.</p>`;
      return;
    }

    resConsulta.className = "resultado-box";
    resConsulta.innerHTML = renderizarDetalhesPedido(encontrado);
  });
});
