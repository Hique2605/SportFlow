const usuario = exigirLogin();
const ehAdmin = usuario?.perfil === 'ADMIN';

let eu, catalogo, agendamentos, pagamentos, avaliacoes;

const estabelecimentoDe = (a) => catalogo.descrever(a.horarioId).quadra?.estabelecimentoId;


function mostrarSaudacao(eu) {
  const hora = new Date().getHours();
  const periodo = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite';
  const primeiroNome = eu.nome.split(' ')[0];

  document.querySelector('#saudacao').textContent = `${periodo}, ${primeiroNome}!`;
  document.querySelector('#data-hoje').textContent =
    new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

  const botao = document.querySelector('#acao-principal');
  if (ehAdmin) {
    document.querySelector('#frase').textContent = 'Este é o resumo do SportFlow agora.';
    botao.textContent = 'Gerenciar catálogo';
    botao.href = 'admin.html';
  } else if (eu.ehGestor) {
    const nomes = eu.estabelecimentosGerenciados.map(e => e.nome).join(', ');
    document.querySelector('#frase').textContent = `Painel de ${nomes}.`;
    botao.textContent = 'Quadras e horários';
    botao.href = 'admin.html';
  }
}

function desenharResumo(itens) {
  const container = document.querySelector('#resumo');
  container.innerHTML = itens.map((item, i) => `
    <div class="resumo-item entrar" style="--i:${i}">
      <div class="resumo-icone ${item.cor || ''}">${icone(item.icone)}</div>
      <div>
        <span>${item.rotulo}</span>
        <strong data-valor="${item.valor}">0</strong>
      </div>
    </div>`).join('');

  container.querySelectorAll('strong').forEach((el, i) => {
    animarNumero(el, Number(el.dataset.valor), itens[i].formatar);
  });
}

function proximos(lista) {
  return lista
    .filter(a => (a.status === 'PENDENTE' || a.status === 'CONFIRMADO') && !jaAconteceu(a))
    .sort((a, b) => (a.dataAgendamento + a.horaInicio).localeCompare(b.dataAgendamento + b.horaInicio));
}

function linhaAgendamentoHtml(a, i) {
  const info = catalogo.descrever(a.horarioId);
  const semana = paraData(a.dataAgendamento).toLocaleDateString('pt-BR', { weekday: 'long' });

  const detalhe = a.usuarioId !== eu.id ? ` · ${escaparHtml(a.usuarioNome || 'Cliente')}` : '';

  return `
    <li class="agendamento entrar" style="--i:${i}">
      ${dataBlocoHtml(a.dataAgendamento)}
      <div class="agendamento-info">
        <strong>${escaparHtml(info.local)}</strong>
        <span>${semana} · ${formatarHora(a.horaInicio)} às ${formatarHora(a.horaFim)}${detalhe}</span>
      </div>
      <div class="agendamento-lado">
        ${badgeStatus(a.status)}
        <span class="valor">${formatarDinheiro(a.valorTotal)}</span>
      </div>
    </li>`;
}


function desenharCliente() {
  const minhas = agendamentos.filter(a => a.usuarioId === eu.id);
  const meusPagamentos = pagamentos.filter(p => minhas.some(a => a.id === p.agendamentoId));

  const meusProximos = proximos(minhas);
  const totalPago = meusPagamentos.filter(p => p.status === 'PAGO').reduce((soma, p) => soma + Number(p.valor), 0);

  desenharResumo([
    { rotulo: 'Próximos jogos',     valor: meusProximos.length, icone: 'calendario', cor: 'lima' },
    { rotulo: 'Aguardando pagamento', valor: minhas.filter(a => a.status === 'PENDENTE' && !jaAconteceu(a)).length, icone: 'ampulheta', cor: 'amarelo' },
    { rotulo: 'Jogos concluídos',   valor: minhas.filter(a => a.status === 'CONCLUIDO').length, icone: 'trofeu', cor: 'azul' },
    { rotulo: 'Total investido',    valor: totalPago, icone: 'dinheiro', formatar: formatarDinheiro }
  ]);

  const lista = document.querySelector('#lista-principal');
  lista.innerHTML = meusProximos.length
    ? meusProximos.slice(0, 5).map(linhaAgendamentoHtml).join('')
    : `<li>${vazioHtml('Nenhum jogo marcado', 'Escolha uma quadra e garanta seu horário.',
        '<a class="btn btn-primario btn-pequeno" href="estabelecimentos.html">Encontrar quadra</a>')}</li>`;

  const ativos = catalogo.estabelecimentos.filter(e => e.ativo !== false);
  document.querySelector('#lista-lateral').innerHTML = ativos.length
    ? ativos.slice(0, 5).map((e, i) => `
        <li class="entrar" style="--i:${i}">
          <a class="estabelecimento" href="estabelecimento.html?id=${e.id}">
            <span class="estabelecimento-icone">${escaparHtml(iniciais(e.nome))}</span>
            <div>
              <strong>${escaparHtml(e.nome)}</strong>
              <span>${escaparHtml([e.bairro, e.cidade].filter(Boolean).join(' · ') || 'Ver quadras')}</span>
            </div>
            <span class="seta">${icone('seta')}</span>
          </a>
        </li>`).join('')
    : `<li>${vazioHtml('Nenhum estabelecimento', '', '', 'predio')}</li>`;
}


function desenharPainel() {
  const doPainel = ehAdmin ? agendamentos : agendamentos.filter(a => eu.gerenciados.has(estabelecimentoDe(a)));
  const idsDoPainel = new Set(doPainel.map(a => a.id));
  const pagamentosDoPainel = pagamentos.filter(p => idsDoPainel.has(p.agendamentoId));
  const avaliacoesDoPainel = avaliacoes.filter(av => idsDoPainel.has(av.agendamentoId));

  const futuros = proximos(doPainel);
  const aConfirmar = pagamentosDoPainel.filter(p => p.status === 'PENDENTE');
  const receita = pagamentosDoPainel.filter(p => p.status === 'PAGO').reduce((s, p) => s + Number(p.valor), 0);
  const media = avaliacoesDoPainel.length
    ? avaliacoesDoPainel.reduce((s, a) => s + a.nota, 0) / avaliacoesDoPainel.length
    : 0;

  desenharResumo([
    { rotulo: 'Reservas futuras',        valor: futuros.length,    icone: 'calendario', cor: 'lima' },
    { rotulo: 'Pagamentos a confirmar',  valor: aConfirmar.length, icone: 'ampulheta',  cor: 'amarelo' },
    { rotulo: 'Receita confirmada',      valor: receita,           icone: 'dinheiro',   formatar: formatarDinheiro },
    { rotulo: `Nota média (${avaliacoesDoPainel.length} avaliações)`, valor: media, icone: 'estrela', cor: 'azul',
      formatar: (n) => n.toFixed(1).replace('.', ',') }
  ]);

  if (!ehAdmin) {
    document.querySelector('.card-titulo a[href="agendamentos.html"]').href = 'agendamentos.html?visao=estabelecimento';
  }

  document.querySelector('#titulo-lista-principal').textContent = ehAdmin ? 'Próximas reservas' : 'Próximas reservas no seu estabelecimento';
  const lista = document.querySelector('#lista-principal');
  lista.innerHTML = futuros.length
    ? futuros.slice(0, 6).map(linhaAgendamentoHtml).join('')
    : `<li>${vazioHtml('Nenhuma reserva futura', 'Quando os clientes reservarem, elas aparecem aqui.')}</li>`;

  document.querySelector('#titulo-lista-lateral').textContent = 'Pagamentos a confirmar';
  const link = document.querySelector('#link-lateral');
  link.href = ehAdmin ? 'pagamentos.html' : 'pagamentos.html?visao=estabelecimento';

  const lateral = document.querySelector('#lista-lateral');
  lateral.classList.add('lista-confirmar');
  lateral.innerHTML = aConfirmar.length
    ? aConfirmar.slice(0, 6).map((p, i) => {
        const ag = agendamentos.find(a => a.id === p.agendamentoId);
        const info = ag ? catalogo.descrever(ag.horarioId) : null;
        return `
          <li class="entrar" style="--i:${i}">
            <div>
              <strong>${formatarDinheiro(p.valor)} · ${escaparHtml(p.forma)}</strong>
              <span>${escaparHtml(ag?.usuarioNome || 'Cliente')} · ${escaparHtml(info?.nomeQuadra || '')}${ag ? ' · ' + paraData(ag.dataAgendamento).toLocaleDateString('pt-BR') : ''}</span>
            </div>
            <button class="btn btn-primario btn-pequeno" data-confirmar="${p.id}">${icone('check')} Confirmar</button>
          </li>`;
      }).join('')
    : `<li>${vazioHtml('Tudo em dia', 'Nenhum pagamento esperando confirmação.', '', 'check')}</li>`;
}

document.querySelector('#lista-lateral').addEventListener('click', async (evento) => {
  const botao = evento.target.closest('[data-confirmar]');
  if (!botao) return;

  botaoCarregando(botao, true, 'Confirmar');
  try {
    await api(`/pagamentos/${botao.dataset.confirmar}/confirmar`, { method: 'PATCH' });
    toast('Pagamento confirmado. A reserva foi confirmada.');
    await carregarPagina();
  } catch (erro) {
    toast(erro.message, 'erro');
    botaoCarregando(botao, false, 'Confirmar');
  }
});


async function carregarPagina() {
  try {
    const [euLogado, cat, ags, pags, avs] = await Promise.all([
      iniciarLayout('inicio'),
      carregarCatalogo(),
      api('/agendamentos'),
      api('/pagamentos'),
      api('/avaliacao')
    ]);

    eu = euLogado; catalogo = cat; agendamentos = ags; pagamentos = pags; avaliacoes = avs;

    mostrarSaudacao(eu);
    if (ehAdmin || eu.ehGestor) desenharPainel(); else desenharCliente();

  } catch (erro) {
    console.error(erro);
    mostrarAlerta(erro.message);
    document.querySelector('#lista-principal').innerHTML = '';
    document.querySelector('#lista-lateral').innerHTML = '';
  }
}

if (usuario) carregarPagina();
