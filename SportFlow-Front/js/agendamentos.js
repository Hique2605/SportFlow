const usuario = exigirLogin();
const ehAdmin = usuario?.perfil === 'ADMIN';

let eu, catalogo, agendamentos = [], pagamentos = [], avaliacoes = [];
let abaAtual = 'proximos';
let visao = 'minhas';

function estabelecimentoDe(a) {
  return catalogo.descrever(a.horarioId).quadra?.estabelecimentoId;
}

function reservasDaVisao() {
  if (ehAdmin) return agendamentos;
  if (visao === 'minhas') return agendamentos.filter(a => a.usuarioId === eu.id);
  return agendamentos.filter(a => eu.gerenciados.has(estabelecimentoDe(a)));
}

const ABAS = [
  { id: 'proximos',   texto: 'Próximos',   filtro: a => a.status !== 'CANCELADO' && a.status !== 'CONCLUIDO' && !jaAconteceu(a) },
  { id: 'anteriores', texto: 'Anteriores', filtro: a => a.status !== 'CANCELADO' && (a.status === 'CONCLUIDO' || jaAconteceu(a)) },
  { id: 'cancelados', texto: 'Cancelados', filtro: a => a.status === 'CANCELADO' }
];


function desenharAbas() {
  document.querySelector('#abas').innerHTML = ABAS.map(aba => `
    <button type="button" class="aba ${aba.id === abaAtual ? 'ativa' : ''}" data-aba="${aba.id}">
      ${aba.texto}<span class="contagem">${reservasDaVisao().filter(aba.filtro).length}</span>
    </button>`).join('');
}

document.querySelector('#abas').addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-aba]');
  if (!botao) return;
  abaAtual = botao.dataset.aba;
  desenharAbas();
  desenharLista();
});


function acoesDe(a, pagamento, avaliacao) {
  const acoes = [];
  const passou = jaAconteceu(a);
  const souDono = a.usuarioId === eu.id;
  const souGestor = podeGerenciar(eu, estabelecimentoDe(a));

  if (a.status === 'PENDENTE' && !passou && (souDono || ehAdmin)) {
    if (!pagamento) acoes.push({ acao: 'pagar', texto: 'Pagar', estilo: 'btn-primario' });
    acoes.push({ acao: 'alterar', texto: 'Alterar', estilo: 'btn-secundario' });
  }
  if (pagamento?.status === 'PENDENTE' && souGestor) {
    acoes.push({ acao: 'confirmar-pagamento', texto: 'Confirmar pagamento', estilo: 'btn-primario' });
  }
  if (pagamento?.status === 'PENDENTE' && souDono) {
    acoes.push({ acao: 'cancelar-pagamento', texto: 'Cancelar pagamento', estilo: 'btn-fantasma' });
  }
  if ((a.status === 'PENDENTE' || a.status === 'CONFIRMADO') && !passou && (souDono || souGestor)) {
    acoes.push({ acao: 'cancelar', texto: 'Cancelar reserva', estilo: 'btn-perigo-suave' });
  }
  if (souDono && (a.status === 'CONCLUIDO' || (a.status === 'CONFIRMADO' && passou))) {
    acoes.push(avaliacao
      ? { acao: 'avaliar', texto: 'Editar avaliação', estilo: 'btn-fantasma' }
      : { acao: 'avaliar', texto: 'Avaliar', estilo: 'btn-primario' });
  }
  if (souGestor && !souDono && proximosStatus(a).length > 0) {
    acoes.push({ acao: 'status', texto: 'Status', estilo: 'btn-fantasma' });
  }
  if (ehAdmin) {
    acoes.push({ acao: 'excluir', texto: 'Excluir', estilo: 'btn-fantasma' });
  }
  return acoes;
}

function situacaoPagamento(a, pagamento) {
  if (a.status === 'CANCELADO') return '';
  if (!pagamento) return a.status === 'PENDENTE' ? '<span class="texto-suave">Aguardando pagamento</span>' : '';
  const textos = { PENDENTE: 'Pagamento em análise', PAGO: 'Pago', CANCELADO: 'Pagamento cancelado', ESTORNADO: 'Estornado' };
  return `<span class="texto-suave">${iconeDaForma(pagamento.forma)} ${textos[pagamento.status]} · ${escaparHtml(pagamento.forma)}</span>`;
}


function desenharLista() {
  const aba = ABAS.find(x => x.id === abaAtual);
  const lista = reservasDaVisao()
    .filter(aba.filtro)
    .sort((a, b) => {
      const chaveA = a.dataAgendamento + a.horaInicio;
      const chaveB = b.dataAgendamento + b.horaInicio;
      return abaAtual === 'proximos' ? chaveA.localeCompare(chaveB) : chaveB.localeCompare(chaveA);
    });

  const container = document.querySelector('#lista');

  if (lista.length === 0) {
    const mensagens = {
      proximos:   ['Nenhuma reserva marcada', 'Que tal garantir um horário?', '<a class="btn btn-primario btn-pequeno" href="estabelecimentos.html">Encontrar quadra</a>'],
      anteriores: ['Nada por aqui ainda', 'Seus jogos que já aconteceram aparecem aqui.', ''],
      cancelados: ['Nenhuma reserva cancelada', '', '']
    };
    const [titulo, texto, botao] = mensagens[abaAtual];
    container.innerHTML = `<div class="card">${vazioHtml(titulo, texto, botao)}</div>`;
    return;
  }

  container.innerHTML = lista.map((a, i) => {
    const info = catalogo.descrever(a.horarioId);
    const pagamento = pagamentos.find(p => p.agendamentoId === a.id);
    const avaliacao = avaliacoes.find(av => av.agendamentoId === a.id);
    const nomeCliente = a.usuarioId !== eu.id ? a.usuarioNome : null;

    const botoes = acoesDe(a, pagamento, avaliacao).map(b =>
      `<button type="button" class="btn btn-pequeno ${b.estilo}" data-acao="${b.acao}" data-id="${a.id}">${b.texto}</button>`
    ).join('');

    return `
      <article class="card reserva entrar ${a.status === 'CANCELADO' ? 'reserva-cancelada' : ''}" style="--i:${i}">
        ${dataBlocoHtml(a.dataAgendamento)}
        <div class="reserva-info">
          <h3>${escaparHtml(info.local)}</h3>
          <div class="reserva-meta">
            <span>${icone('calendario')} ${dataPorExtenso(a.dataAgendamento)}</span>
            <span>${icone('relogio')} ${formatarHora(a.horaInicio)} às ${formatarHora(a.horaFim)}</span>
            ${info.nomeEsporte ? `<span>${icone('bola')} ${escaparHtml(info.nomeEsporte)}</span>` : ''}
            ${nomeCliente ? `<span>${icone('usuario')} ${escaparHtml(nomeCliente)}</span>` : ''}
          </div>
          <div class="reserva-status">
            ${badgeStatus(a.status)}
            ${situacaoPagamento(a, pagamento)}
            ${avaliacao ? `<span class="reserva-avaliacao">${estrelasHtml(avaliacao.nota)}</span>` : ''}
          </div>
          ${a.observacao ? `<p class="texto-suave" style="margin:.6rem 0 0">“${escaparHtml(a.observacao)}”</p>` : ''}
        </div>
        <div class="reserva-lado">
          <span class="valor">${formatarDinheiro(a.valorTotal)}</span>
          <div class="reserva-acoes">${botoes}</div>
        </div>
      </article>`;
  }).join('');
}


document.querySelector('#lista').addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-acao]');
  if (!botao) return;

  const a = agendamentos.find(x => x.id === botao.dataset.id);
  const pagamento = pagamentos.find(p => p.agendamentoId === a.id);
  const avaliacao = avaliacoes.find(av => av.agendamentoId === a.id);
  const recarregar = () => carregarDados();

  switch (botao.dataset.acao) {
    case 'pagar':
      abrirPagamento(a, catalogo, { aoConcluir: recarregar });
      break;

    case 'alterar':
      abrirAlterarData(a, catalogo, { aoConcluir: recarregar });
      break;

    case 'avaliar':
      abrirAvaliacao(a, catalogo, { avaliacao, aoConcluir: recarregar });
      break;

    case 'cancelar':
      if (await confirmar({
        titulo: 'Cancelar reserva?',
        mensagem: `A reserva de ${dataPorExtenso(a.dataAgendamento)}, às ${formatarHora(a.horaInicio)}, será cancelada. Pagamentos pendentes também são cancelados.`,
        textoConfirmar: 'Cancelar reserva',
        perigo: true
      })) {
        await executar(() => api(`/agendamentos/${a.id}/cancelar`, { method: 'PATCH' }), 'Reserva cancelada.');
      }
      break;

    case 'confirmar-pagamento':
      await executar(() => api(`/pagamentos/${pagamento.id}/confirmar`, { method: 'PATCH' }),
        'Pagamento confirmado. A reserva foi confirmada.');
      break;

    case 'cancelar-pagamento':
      if (await confirmar({ titulo: 'Cancelar pagamento?', mensagem: 'O pagamento em análise será cancelado.', textoConfirmar: 'Cancelar pagamento', perigo: true })) {
        await executar(() => api(`/pagamentos/${pagamento.id}/cancelar`, { method: 'PATCH' }), 'Pagamento cancelado.');
      }
      break;

    case 'status':
      abrirMudarStatus(a);
      break;

    case 'excluir':
      if (await confirmar({ titulo: 'Excluir reserva?', mensagem: 'Ela some do sistema de vez. Prefira "Cancelar" se quiser manter o histórico.', textoConfirmar: 'Excluir', perigo: true })) {
        await executar(() => api(`/agendamentos/${a.id}`, { method: 'DELETE' }), 'Reserva excluída.');
      }
      break;
  }
});

async function executar(chamada, mensagemSucesso) {
  try {
    await chamada();
    toast(mensagemSucesso);
    await carregarDados();
  } catch (erro) {
    toast(erro.message, 'erro');
  }
}

const PROXIMOS_STATUS = {
  PENDENTE:   ['CONFIRMADO', 'CANCELADO'],
  CONFIRMADO: ['CONCLUIDO', 'CANCELADO'],
  CANCELADO:  [],
  CONCLUIDO:  []
};

function proximosStatus(a) {
  return (PROXIMOS_STATUS[a.status] || [])
    .filter(s => s !== 'CONCLUIDO' || jaAconteceu(a));
}

function abrirMudarStatus(a) {
  const opcoes = proximosStatus(a);
  const modal = abrirModal({
    titulo: 'Mudar status',
    subtitulo: `Hoje a reserva está ${textoStatus(a.status).toLowerCase()}. Concluir só fica disponível depois do horário do jogo.`,
    conteudo: `
      <div class="campo">
        <label for="novo-status">Novo status</label>
        <select id="novo-status">
          ${opcoes.map(s => `<option value="${s}">${textoStatus(s)}</option>`).join('')}
        </select>
      </div>`,
    rodape: `
      <button type="button" class="btn btn-secundario" data-fechar>Voltar</button>
      <button type="button" class="btn btn-primario" id="salvar-status">Salvar</button>`
  });

  modal.el.querySelector('#salvar-status').addEventListener('click', async () => {
    const novo = modal.el.querySelector('#novo-status').value;
    modal.fechar();
    await executar(() => api(`/agendamentos/${a.id}/status`, { method: 'PATCH', body: { status: novo } }), 'Status atualizado.');
  });
}


async function carregarDados() {
  const [cat, ags, pags, avs] = await Promise.all([
    catalogo ? Promise.resolve(catalogo) : carregarCatalogo(),
    api('/agendamentos'),
    api('/pagamentos'),
    api('/avaliacao')
  ]);
  catalogo = cat; agendamentos = ags; pagamentos = pags; avaliacoes = avs;

  desenharAbas();
  desenharLista();
}

function desenharVisao() {
  const container = document.querySelector('#visao');
  if (ehAdmin || !eu.ehGestor) { container.hidden = true; return; }
  container.hidden = false;
  document.querySelector('#titulo-pagina').textContent = visao === 'minhas' ? 'Meus agendamentos' : 'Reservas do estabelecimento';
  document.querySelector('#subtitulo-pagina').textContent = visao === 'minhas'
    ? 'Acompanhe, pague, remarque ou avalie suas reservas.'
    : `Confirme pagamentos e acompanhe as reservas de ${eu.estabelecimentosGerenciados.map(e => e.nome).join(', ')}.`;
  container.innerHTML = `
    <button type="button" class="chip ${visao === 'minhas' ? 'ativo' : ''}" data-visao="minhas">Minhas reservas</button>
    <button type="button" class="chip ${visao === 'estabelecimento' ? 'ativo' : ''}" data-visao="estabelecimento">Do meu estabelecimento</button>`;
}

document.querySelector('#visao').addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-visao]');
  if (!botao) return;
  visao = botao.dataset.visao;
  desenharVisao();
  desenharAbas();
  desenharLista();
});

async function carregarPagina() {
  if (ehAdmin) {
    document.querySelector('#titulo-pagina').textContent = 'Agendamentos';
    document.querySelector('#subtitulo-pagina').textContent = 'Todas as reservas dos clientes.';
  }
  try {
    eu = await iniciarLayout('agendamentos');
    if (eu.ehGestor && parametroDaUrl('visao') === 'estabelecimento') visao = 'estabelecimento';
    desenharVisao();
    await carregarDados();
  } catch (erro) {
    console.error(erro);
    mostrarAlerta(erro.message);
    document.querySelector('#lista').innerHTML = '';
  }
}

if (usuario) carregarPagina();
