const usuario = exigirLogin();
const ehAdmin = usuario?.perfil === 'ADMIN';

let eu, catalogo, todosPagamentos = [], agendamentos = [];
let pagamentos = [];
let abaAtual = 'todos';
let visao = 'meus';

function agendamentoDe(p) { return agendamentos.find(a => a.id === p.agendamentoId); }
function estabelecimentoDe(p) {
  const ag = agendamentoDe(p);
  return ag ? catalogo.descrever(ag.horarioId).quadra?.estabelecimentoId : null;
}

function aplicarVisao() {
  if (ehAdmin) pagamentos = todosPagamentos;
  else if (visao === 'meus') pagamentos = todosPagamentos.filter(p => agendamentoDe(p)?.usuarioId === eu.id);
  else pagamentos = todosPagamentos.filter(p => eu.gerenciados.has(estabelecimentoDe(p)));
}

const ABAS = [
  { id: 'todos',      texto: 'Todos',       filtro: () => true },
  { id: 'analise',    texto: 'Em análise',  filtro: p => p.status === 'PENDENTE' },
  { id: 'pagos',      texto: 'Pagos',       filtro: p => p.status === 'PAGO' },
  { id: 'cancelados', texto: 'Cancelados',  filtro: p => p.status === 'CANCELADO' || p.status === 'ESTORNADO' }
];


function somar(lista) {
  return lista.reduce((total, p) => total + Number(p.valor), 0);
}

function desenharResumo() {
  const itens = [
    { rotulo: (ehAdmin || visao === 'estabelecimento') ? 'Receita confirmada' : 'Total pago', valor: somar(pagamentos.filter(p => p.status === 'PAGO')), icone: 'dinheiro', cor: 'lima' },
    { rotulo: 'Em análise', valor: somar(pagamentos.filter(p => p.status === 'PENDENTE')), icone: 'ampulheta', cor: 'amarelo' },
    { rotulo: 'Pagamentos', valor: pagamentos.length, icone: 'cartao', cor: 'azul', inteiro: true }
  ];
  const container = document.querySelector('#resumo');
  container.innerHTML = itens.map((item, i) => `
    <div class="resumo-item entrar" style="--i:${i}">
      <div class="resumo-icone ${item.cor}">${icone(item.icone)}</div>
      <div><span>${item.rotulo}</span><strong>0</strong></div>
    </div>`).join('');
  container.querySelectorAll('strong').forEach((el, i) =>
    animarNumero(el, itens[i].valor, itens[i].inteiro ? undefined : formatarDinheiro));
}

function desenharAbas() {
  document.querySelector('#abas').innerHTML = ABAS.map(aba => `
    <button type="button" class="aba ${aba.id === abaAtual ? 'ativa' : ''}" data-aba="${aba.id}">
      ${aba.texto}<span class="contagem">${pagamentos.filter(aba.filtro).length}</span>
    </button>`).join('');
}

document.querySelector('#abas').addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-aba]');
  if (!botao) return;
  abaAtual = botao.dataset.aba;
  desenharAbas();
  desenharLinhas();
});


function botoesDe(p) {
  const botoes = [];
  const souGestor = podeGerenciar(eu, estabelecimentoDe(p));
  if (p.status === 'PENDENTE') {
    if (souGestor) {
      botoes.push(`<button class="btn btn-primario btn-pequeno" data-acao="confirmar" data-id="${p.id}">${icone('check')} Confirmar</button>`);
    }
    if (ehAdmin) {
      botoes.push(`<button class="btn-icone" title="Editar" data-acao="editar" data-id="${p.id}">${icone('editar')}</button>`);
    }
    botoes.push(`<button class="btn-icone perigo" title="Cancelar pagamento" data-acao="cancelar" data-id="${p.id}">${icone('x')}</button>`);
  }
  if (ehAdmin && p.status !== 'PAGO') {
    botoes.push(`<button class="btn-icone perigo" title="Excluir" data-acao="excluir" data-id="${p.id}">${icone('lixo')}</button>`);
  }
  return botoes.join(' ');
}

function desenharLinhas() {
  const aba = ABAS.find(a => a.id === abaAtual);
  const lista = pagamentos.filter(aba.filtro).sort((a, b) => (b.criadoEm || '').localeCompare(a.criadoEm || ''));
  const corpo = document.querySelector('#linhas');
  const mostrarCliente = ehAdmin || visao === 'estabelecimento';
  const colunas = mostrarCliente ? 6 : 5;

  if (lista.length === 0) {
    corpo.innerHTML = `<tr><td colspan="${colunas}">${vazioHtml('Nenhum pagamento aqui', ehAdmin ? '' : 'Pague uma reserva em "Meus agendamentos".', '', 'cartao')}</td></tr>`;
    return;
  }

  corpo.innerHTML = lista.map((p, i) => {
    const ag = agendamentos.find(a => a.id === p.agendamentoId);
    const info = ag ? catalogo.descrever(ag.horarioId) : null;

    return `
      <tr class="entrar" style="--i:${i}">
        <td>
          <span class="principal">${escaparHtml(info?.local || 'Reserva')}</span>
          <span class="secundario">${ag ? `${dataPorExtenso(ag.dataAgendamento)} · ${formatarHora(ag.horaInicio)}` : ''}</span>
        </td>
        ${mostrarCliente ? `<td>${escaparHtml(ag?.usuarioNome || '—')}</td>` : ''}
        <td><span class="pagamento-forma">${iconeDaForma(p.forma)} ${escaparHtml(p.forma)}</span></td>
        <td class="principal">${formatarDinheiro(p.valor)}</td>
        <td>${badgeStatus(p.status)}</td>
        <td class="acoes-linha">${botoesDe(p)}</td>
      </tr>`;
  }).join('');
}


document.querySelector('#linhas').addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-acao]');
  if (!botao) return;
  const p = pagamentos.find(x => x.id === botao.dataset.id);

  if (botao.dataset.acao === 'confirmar') {
    await executar(() => api(`/pagamentos/${p.id}/confirmar`, { method: 'PATCH' }), 'Pagamento confirmado. A reserva agora está confirmada.');
  }
  if (botao.dataset.acao === 'cancelar' &&
      await confirmar({ titulo: 'Cancelar pagamento?', mensagem: `O pagamento de ${formatarDinheiro(p.valor)} será cancelado.`, textoConfirmar: 'Cancelar pagamento', perigo: true })) {
    await executar(() => api(`/pagamentos/${p.id}/cancelar`, { method: 'PATCH' }), 'Pagamento cancelado.');
  }
  if (botao.dataset.acao === 'excluir' &&
      await confirmar({ titulo: 'Excluir pagamento?', mensagem: 'O registro será apagado. O cliente poderá pagar a reserva de novo.', textoConfirmar: 'Excluir', perigo: true })) {
    await executar(() => api(`/pagamentos/${p.id}`, { method: 'DELETE' }), 'Pagamento excluído.');
  }
  if (botao.dataset.acao === 'editar') {
    abrirEditarPagamento(p);
  }
});

function abrirEditarPagamento(p) {
  const modal = abrirModal({
    titulo: 'Editar pagamento',
    conteudo: `
      <div class="campo">
        <label for="edit-forma">Forma</label>
        <select id="edit-forma">
          ${FORMAS_PAGAMENTO.map(f => `<option ${f.valor === p.forma ? 'selected' : ''}>${f.valor}</option>`).join('')}
        </select>
      </div>
      <div class="campo">
        <label for="edit-valor">Valor (R$)</label>
        <input id="edit-valor" type="number" step="0.01" min="0.01" value="${p.valor}">
      </div>`,
    rodape: `
      <button type="button" class="btn btn-secundario" data-fechar>Voltar</button>
      <button type="button" class="btn btn-primario" id="edit-salvar">Salvar</button>`
  });
  modal.el.querySelector('#edit-salvar').addEventListener('click', async () => {
    const body = { forma: modal.el.querySelector('#edit-forma').value, valor: Number(modal.el.querySelector('#edit-valor').value) };
    modal.fechar();
    await executar(() => api(`/pagamentos/${p.id}`, { method: 'PUT', body }), 'Pagamento atualizado.');
  });
}

async function executar(chamada, mensagem) {
  try {
    await chamada();
    toast(mensagem);
    await carregarDados();
  } catch (erro) {
    toast(erro.message, 'erro');
  }
}


function redesenhar() {
  aplicarVisao();
  document.querySelector('#coluna-cliente').hidden = !(ehAdmin || visao === 'estabelecimento');
  desenharResumo();
  desenharAbas();
  desenharLinhas();
}

async function carregarDados() {
  const [cat, pags, ags] = await Promise.all([
    catalogo ? Promise.resolve(catalogo) : carregarCatalogo(),
    api('/pagamentos'),
    api('/agendamentos')
  ]);
  catalogo = cat; todosPagamentos = pags; agendamentos = ags;
  redesenhar();
}

function desenharVisao() {
  const container = document.querySelector('#visao');
  if (ehAdmin || !eu.ehGestor) { container.hidden = true; return; }
  container.hidden = false;
  container.innerHTML = `
    <button type="button" class="chip ${visao === 'meus' ? 'ativo' : ''}" data-visao="meus">Meus pagamentos</button>
    <button type="button" class="chip ${visao === 'estabelecimento' ? 'ativo' : ''}" data-visao="estabelecimento">Do meu estabelecimento</button>`;
}

document.querySelector('#visao').addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-visao]');
  if (!botao) return;
  visao = botao.dataset.visao;
  abaAtual = visao === 'estabelecimento' ? 'analise' : 'todos';
  desenharVisao();
  redesenhar();
});

async function carregarPagina() {
  if (ehAdmin) {
    document.querySelector('#subtitulo-pagina').textContent = 'Confirme os pagamentos dos clientes e acompanhe a receita.';
  }
  try {
    eu = await iniciarLayout('pagamentos');
    if (eu.ehGestor && parametroDaUrl('visao') === 'estabelecimento') {
      visao = 'estabelecimento';
      abaAtual = 'analise';
    }
    desenharVisao();
    await carregarDados();
  } catch (erro) {
    console.error(erro);
    mostrarAlerta(erro.message);
  }
}

if (usuario) carregarPagina();
