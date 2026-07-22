// Seleciona a tag raiz html para podermos alterar o atributo de tema visual
const htmlElemento = document.documentElement;

// Seleciona o botão responsável por alternar o tema claro e escuro
const btnTema = document.querySelector('#btn-tema');

// Seleciona o elemento de texto/ícone dentro do botão do tema
const iconeTema = document.querySelector('#icone-tema');

// Seleciona o formulário principal de agendamento de consultas
const form = document.querySelector('#form-consulta');

// Seleciona a seção da página onde os cards de consulta serão exibidos
const containerLista = document.querySelector('#lista-consultas');

// Seleciona o botão que aciona a geração do relatório geral
const btnRelatorioGeral = document.querySelector('#btn-relatorio-geral');

// Seleciona o botão de iniciar a leitura por voz da página
const btnLerPagina = document.querySelector('#btn-ler-pagina');

// Seleciona o botão de interromper a reprodução da leitura de voz
const btnPararVoz = document.querySelector('#btn-parar-voz');

// Seleciona a caixa de seleção com os tipos de voz (feminina/masculina)
const selectVoz = document.querySelector('#select-voz');

// Carrega as consultas salvas no localStorage ou inicia um array vazio caso não existam
let consultas = JSON.parse(localStorage.getItem('consultas_pro')) || [];

// Instancia o objeto do sintetizador de voz do próprio navegador web
const sintetizadorVoz = window.speechSynthesis;

// Variável para armazenar a lista de vozes disponibilizadas pelo sistema do usuário
let vozesDisponiveis = [];

// Função responsável por carregar e filtrar as vozes em português disponíveis
const carregarVozes = () => {
  // Obtém todas as vozes instaladas no navegador/sistema operacional
  vozesDisponiveis = sintetizadorVoz.getVoices().filter(voz => voz.lang.includes('pt'));
};

// Dispara a carga de vozes quando a API do navegador estiver pronta
sintetizadorVoz.onvoiceschanged = carregarVozes;

// Tenta executar o carregamento inicial de vozes imediatamente
carregarVozes();

// Função que gerencia o modo escuro/claro e salva no navegador do paciente
const alternarTema = () => {
  // Verifica se o tema atual aplicado na raiz HTML é escuro
  const temaAtual = htmlElemento.getAttribute('data-tema');

  // Define qual será o novo tema com base no estado atual
  const novoTema = temaAtual === 'dark' ? 'light' : 'dark';

  // Aplica o novo tema no atributo data-tema do HTML
  htmlElemento.setAttribute('data-tema', novoTema);

  // Atualiza o texto e ícone exibidos no botão
  iconeTema.textContent = novoTema === 'dark' ? '☀️' : '🌙';

  // Grava no localStorage a preferência de tema do usuário
  localStorage.setItem('tema_preferido', novoTema);
};

// Executa o ouvinte de clique no botão de tema para disparar a troca
btnTema.addEventListener('click', alternarTema);

// Carrega o tema salvo anteriormente assim que a página é aberta
const temaSalvo = localStorage.getItem('tema_preferido');

// Se houver um tema salvo anteriormente, aplica ele na inicialização
if (temaSalvo) {
  htmlElemento.setAttribute('data-tema', temaSalvo);
  iconeTema.textContent = temaSalvo === 'dark' ? '☀️' : '🌙';
}

// Função para converter texto em fala através da API Web Speech
const falarTexto = (texto) => {
  // Interrompe qualquer fala prévia que esteja acontecendo no momento
  sintetizadorVoz.cancel();

  // Cria uma nova instância de fala contendo a mensagem desejada
  const mensagem = new SpeechSynthesisUtterance(texto);

  // Obtém a opção selecionada pelo usuário no select ('feminino' ou 'masculino')
  const generoDesejado = selectVoz.value;

  // Tenta encontrar uma voz em português correspondente ao gênero solicitado
  const vozSelecionada = vozesDisponiveis.find(voz => {
    const nome = voz.name.toLowerCase();
    return generoDesejado === 'masculino' 
      ? (nome.includes('ricardo') || nome.includes('felipe') || nome.includes('daniel') || nome.includes('male'))
      : (nome.includes('maria') || nome.includes('luciana') || nome.includes('helena') || nome.includes('female') || nome.includes('google'));
  });

  // Se encontrou uma voz compatível, atribui à mensagem; caso contrário usa a padrão do sistema
  if (vozSelecionada) mensagem.voice = vozSelecionada;

  // Ajusta a velocidade da fala para um ritmo agradável
  mensagem.rate = 1.0;

  // Inicia a reprodução de áudio pelo sintetizador
  sintetizadorVoz.speak(mensagem);
};

// Evento do botão para ler o conteúdo textual principal da tela
btnLerPagina.addEventListener('click', () => {
  // Monta uma frase explicativa juntando as consultas cadastradas
  let conteudoParaLer = `Sistema de agendamento médico. Você possui ${consultas.length} consultas agendadas. `;

  // Percorre todas as consultas concatenando os dados para a voz ler em sequência
  consultas.forEach((c, index) => {
    conteudoParaLer += `Consulta ${index + 1}: Paciente ${c.paciente}, com médico ${c.medico}, no dia ${c.data} às ${c.hora}. `;
  });

  // Envia a string montada para a função de fala
  falarTexto(conteudoParaLer);
});

// Evento para interromper imediatamente a fala quando o botão parar for acionado
btnPararVoz.addEventListener('click', () => sintetizadorVoz.cancel());

// Função com Arrow Function responsável por atualizar a lista de cards no DOM
const renderizarConsultas = () => {
  // Reseta o conteúdo interno do container para redesenhar atualizado
  containerLista.innerHTML = '';

  // Verifica se não há nenhuma consulta cadastrada no sistema
  if (consultas.length === 0) {
    containerLista.innerHTML = '<p>Nenhuma consulta agendada até o momento.</p>';
    return;
  }

  // Percorre cada objeto de consulta presente no array
  consultas.forEach((consulta, indice) => {
    // Cria o elemento da caixa (div) do card da consulta
    const card = document.createElement('div');

    // Adiciona a classe CSS correspondente para aplicar o design
    card.classList.add('card-consulta');

    // Monta a estrutura de dados visual com HTML dinâmico do card
    card.innerHTML = `
      <div>
        <h3>${consulta.paciente}</h3>
        <p><strong>CPF:</strong> ${consulta.cpf}</p>
        <p><strong>Contato:</strong> ${consulta.telefone}</p>

        <p><strong>Atendimento:</strong> ${consulta.convenio}</p>
        <p><strong>Especialidade:</strong> ${consulta.especialidade}</p>

        <p><strong>Médico(a):</strong> ${consulta.medico}</p>

        <p><strong>Data/Hora:</strong> ${consulta.data} às ${consulta.hora}</p>

        ${consulta.observacoes ? `<p><strong>Obs:</strong> ${consulta.observacoes}</p>` : ''}
      </div>

      <div class="card-acoes">
        <button onclick="gerarRelatorioIndividual(${indice})" class="btn-animado btn-info">🖨️ Ficha</button>

        <button onclick="excluirConsulta(${indice})" class="btn-animado btn-perigo">🗑️ Excluir</button>
      </div>
    `;

    // Adiciona o card gerado no elemento pai do DOM
    containerLista.appendChild(card);
  });
};

// Escuta a submissão do formulário para salvar um novo agendamento completo
form.addEventListener('submit', (e) => {
  // Cancela o recarregamento automático padrão do navegador
  e.preventDefault();

  // Cria um objeto agrupando todas as informações dos campos do formulário
  const novaConsulta = {
    paciente: document.querySelector('#paciente').value,
    cpf: document.querySelector('#cpf').value,
    nascimento: document.querySelector('#nascimento').value,
    telefone: document.querySelector('#telefone').value,
    email: document.querySelector('#email').value,
    convenio: document.querySelector('#convenio').value,
    especialidade: document.querySelector('#especialidade').value,
    medico: document.querySelector('#medico').value,
    data: document.querySelector('#data').value,
    hora: document.querySelector('#hora').value,
    observacoes: document.querySelector('#observacoes').value
  };

  // Insere o novo objeto no array global de consultas
  consultas.push(novaConsulta);

  // Atualiza a chave no localStorage convertendo o array para JSON string
  localStorage.setItem('consultas_pro', JSON.stringify(consultas));

  // Redesenha a lista de consultas na tela com a inclusão da nova
  renderizarConsultas();

  // Reseta todos os campos do formulário para o estado limpo
  form.reset();

  // Feedback por áudio avisando que a consulta foi agendada
  falarTexto('Consulta agendada com sucesso!');
});

// Função global para excluir uma consulta pelo seu índice no array
window.excluirConsulta = (indice) => {
  // Remove 1 elemento do array na posição especificada
  consultas.splice(indice, 1);

  // Atualiza o localStorage com o array modificado
  localStorage.setItem('consultas_pro', JSON.stringify(consultas));

  // Redesenha os elementos na tela
  renderizarConsultas();
};

// Função global para gerar e imprimir o comprovante/ficha individual do paciente
window.gerarRelatorioIndividual = (indice) => {
  // Obtém os dados da consulta desejada através do índice
  const c = consultas[indice];

  // Cria uma nova janela no navegador para formatar a impressão
  const janelaImpressao = window.open('', '', 'width=800,height=600');

  // Escreve a estrutura HTML do comprovante de agendamento médico
  janelaImpressao.document.write(`
    <html>
      <head>
        <title>Comprovante de Agendamento - ${c.paciente}</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 30px; color: #333; }
          h1 { color: #1a365d; border-bottom: 2px solid #2b6cb0; padding-bottom: 10px; }
          .item { margin-bottom: 12px; font-size: 1.1rem; }
          .rodape { margin-top: 40px; font-size: 0.9rem; color: #666; border-top: 1px solid #ccc; padding-top: 10px; }
        </style>
      </head>

      <body>
        <h1>FICHA DE AGENDAMENTO MÉDICO</h1>

        <div class="item"><strong>Paciente:</strong> ${c.paciente}</div>

        <div class="item"><strong>CPF:</strong> ${c.cpf}</div>

        <div class="item"><strong>Data Nasc.:</strong> ${c.nascimento}</div>

        <div class="item"><strong>Telefone:</strong> ${c.telefone}</div>

        <div class="item"><strong>Modalidade:</strong> ${c.convenio}</div>

        <hr>

        <div class="item"><strong>Especialidade:</strong> ${c.especialidade}</div>

        <div class="item"><strong>Médico Responsável:</strong> ${c.medico}</div>

        <div class="item"><strong>Data/Hora:</strong> ${c.data} às ${c.hora}</div>

        <div class="item"><strong>Observações:</strong> ${c.observacoes || 'Nenhuma'}</div>

        <div class="rodape">Documento gerado em ${new Date().toLocaleDateString('pt-BR')} via Sistema Médico Pro.</div>
      </body>
    </html>
  `);

  // Fecha o fluxo de escrita do documento da nova janela
  janelaImpressao.document.close();

  // Dispara a caixa de diálogo de impressão do sistema operacional
  janelaImpressao.print();
};

// Dispara o relatório geral de consultas utilizando o recurso de impressão nativo da página
btnRelatorioGeral.addEventListener('click', () => {
  // Verifica se existem consultas salvas antes de gerar o relatório
  if (consultas.length === 0) {
    alert('Não há consultas cadastradas para emitir relatório.');
    return;
  }

  // Invoca a janela de impressão do navegador aplicando o CSS @media print
  window.print();
});

// Renderização inicial das consultas salvas na abertura da aplicação
renderizarConsultas();