//---------TODOS ELEMENTOS DO DOM

const botao = document.querySelector(".botao");
const orcamento = document.querySelector(".orcamento_lista");
const inputTextos = document.querySelectorAll("input[type=text]");
const orcamentoItens = document.querySelector(".orcamento_tabela");
const linhasDoOrcamento = window.document.querySelectorAll(
  ".tabela_ballons_imperial_cabecalho"
);
const tableOrcamento = window.document.querySelector(".orcamento_tabela_2");
const paragrafoTotal = document.querySelector("#totalR h4");

$(".orcamento").hide();

let orcamentoLista = [];
let totalOrcamento = 0;
let totalOrcamentoAVista = 0;
let editandoIndex = null; // guarda o índice do item em edição (null = modo "adicionar")

// TABELA DE PREÇOS -----------------------------------------------------------
const valoresBaloes = {
  Imperial: {
    N5: 9.5,
    N7: 8.5,
    N9: 15.5,
    N11: 19.5,
    N16: 20.5,
  },
  Candy: {
    N5: 5.5,
    N7: 6.5,
    N9: 8.5,
    N11: 9.5,
    N16: 19.5,
  },
  Metalizado: {
    N5: 17.5,
    N9: 24.5,
    N11: 29.5,
    N16: 35.5,
  },
  Cintilante: {
    N7: 12.5,
  },
  Canudo: {
    N7: 8.5,
  },
  Bubble: {
    N18: 5.0,
    N24: 6.0,
  },
};

//-----------------------------------------------------------------------------//

// EVENTOS ----------------------

botao.addEventListener("click", gerarItem);

const limpaEntradas = () => {
  inputTextos.forEach((e) => {
    e.value = "";
  });
};

inputTextos.forEach((elemento) => {
  elemento.addEventListener("keyup", function (e) {
    if (e.keyCode === 13) {
      gerarItem();
    }
  });
});

//------------------------------

//FUNÇÕES DO PROGRAMA ------------------------------------------------------------

function verificaInputs(descricao, quantidades) {
  if (descricao.length === 0 || quantidades.length === 0) {
    window.alert("Preencha as informações necessárias!");
    return false;
  } else if (!isNaN(descricao) || isNaN(quantidades)) {
    window.alert(
      "Cores permitem apenas palavras e quantidades apenas números."
    );
    return false;
  } else {
    return true;
  }
}

function gerarItem() {
  const tipoBalao = document.querySelector("#tipo").value;
  const numeracao = document.querySelector("#numeracao").value;
  const descricao = window.document.querySelector("#corTexto").value;
  const quantidades = document.querySelector("#quantidadeTexto").value;

  if (!verificaInputs(descricao, quantidades)) {
    return;
  }

  const valorUnico = valoresBaloes[tipoBalao]?.[numeracao];

  if (valorUnico == null) {
    window.alert("Não existe esse número para este tipo de balão");
    limpaEntradas();
    return;
  }

  const total = valorUnico * quantidades;
  const novoItem = { tipoBalao, numeracao, descricao, quantidades, total };

  if (editandoIndex !== null) {
    // estava editando um item existente: substitui no mesmo lugar
    orcamentoLista[editandoIndex] = novoItem;
    editandoIndex = null;
    botao.textContent = "ADICIONAR";
  } else {
    // fluxo normal: adiciona um item novo
    orcamentoLista.push(novoItem);
  }

  renderizarOrcamento();
  limpaEntradas();
}

function editarItem(index) {
  const item = orcamentoLista[index];

  document.querySelector("#tipo").value = item.tipoBalao;
  document.querySelector("#numeracao").value = item.numeracao;
  document.querySelector("#corTexto").value = item.descricao;
  document.querySelector("#quantidadeTexto").value = item.quantidades;

  editandoIndex = index;
  botao.textContent = "SALVAR EDIÇÃO";

  document.querySelector("#corTexto").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function excluirItem(index) {
  if (!window.confirm("Deseja realmente excluir este item do orçamento?")) {
    return;
  }

  orcamentoLista.splice(index, 1);

  // se o item excluído era o que estava sendo editado, cancela a edição
  if (editandoIndex === index) {
    editandoIndex = null;
    botao.textContent = "ADICIONAR";
    limpaEntradas();
  } else if (editandoIndex !== null && index < editandoIndex) {
    editandoIndex -= 1; // ajusta o índice pois a lista encolheu
  }

  renderizarOrcamento();
}

function renderizarOrcamento() {
  tableOrcamento.innerHTML = "";
  totalOrcamento = 0;
  totalOrcamentoAVista = 0;

  orcamentoLista.forEach((item, index) => {
    totalOrcamento += item.total;
    totalOrcamentoAVista += item.total - item.quantidades * 0.5;

    const linhaOrcamento = window.document.createElement("tr");

    const valorFormatado = item.total.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });

    const propriedades = [
      item.tipoBalao,
      item.numeracao,
      item.descricao,
      item.quantidades,
      valorFormatado,
    ];

    propriedades.forEach((valor) => {
      const celulaOrcamento = window.document.createElement("td");
      celulaOrcamento.innerHTML = `<p><strong>${valor}</strong></p>`;
      linhaOrcamento.appendChild(celulaOrcamento);
    });

    const celulaAcoes = window.document.createElement("td");
    celulaAcoes.classList.add("acoes_orcamento");
    celulaAcoes.innerHTML = `
      <button type="button" class="botao_editar" title="Editar item">✏️</button>
      <button type="button" class="botao_excluir" title="Excluir item">🗑️</button>
    `;

    celulaAcoes
      .querySelector(".botao_editar")
      .addEventListener("click", () => editarItem(index));
    celulaAcoes
      .querySelector(".botao_excluir")
      .addEventListener("click", () => excluirItem(index));

    linhaOrcamento.appendChild(celulaAcoes);
    tableOrcamento.appendChild(linhaOrcamento);
  });

  const totalOrcamentoString = totalOrcamento.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const totalOrcamentoAVistaString = totalOrcamentoAVista.toLocaleString(
    "pt-BR",
    {
      style: "currency",
      currency: "BRL",
    }
  );

  paragrafoTotal.innerHTML = `<strong>Cartão: </strong>${totalOrcamentoString} <br>
<strong>À vista: ${totalOrcamentoAVistaString}</strong>`;

  if (orcamentoLista.length > 0) {
    $(".orcamento").show();
  } else {
    $(".orcamento").hide();
  }
}

//---------------------------------------------