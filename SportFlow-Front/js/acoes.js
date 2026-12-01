function resumoReservaHtml(info, horario, textoData, valor) {
  return `
    <div class="resumo-reserva">
      <div class="linha">${icone('quadra')} <span><strong>${escaparHtml(info.nomeQuadra)}</strong> · ${escaparHtml(info.nomeEstabelecimento)}</span></div>
      <div class="linha">${icone('bola')} ${escaparHtml(info.nomeEsporte || 'Esporte')}</div>
      <div class="linha">${icone('relogio')} ${textoData ? textoData + ' · ' : DIAS_SEMANA[horario.diaSemana] + 's · '}${formatarHora(horario.horaInicio)} às ${formatarHora(horario.horaFim)}</div>
      <div class="total"><span>Total</span><strong>${formatarDinheiro(valor)}</strong></div>
    </div>`;
}

function botoesDatasHtml(datas, selecionada) {
  return datas.map(d => {
    const texto = paraTextoData(d);
    return `
      <button type="button" class="data-opcao ${texto === selecionada ? 'selecionada' : ''}" data-data="${texto}">
        <small>${d.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '')}</small>
        <strong>${d.getDate()}</strong>
        <span>${d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span>
      </button>`;
  }).join('');
}

function ligarBotoesDatas(container, aoEscolher) {
  container.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.data-opcao');
    if (!botao) return;
    container.querySelectorAll('.data-opcao').forEach(b => b.classList.remove('selecionada'));
    botao.classList.add('selecionada');
    aoEscolher(botao.dataset.data);
  });
}


function abrirReserva(horario, catalogo, { usuarios = null, aoConcluir, dataSugerida = null } = {}) {
  const info = catalogo.descrever(horario.id);
  const valor = valorDoHorario(horario, info.quadra);
  const datas = proximasDatas(horario, 8);
  if (dataSugerida && !datas.some(d => paraTextoData(d) === dataSugerida)) {
    datas.unshift(new Date(`${dataSugerida}T00:00:00`));
  }
  let dataEscolhida = dataSugerida || paraTextoData(datas[0]);

  const campoCliente = usuarios ? `
    <div class="campo">
      <label for="reserva-cliente">Reservar para</label>
      <select id="reserva-cliente">
        <option value="">Eu mesmo</option>
        ${usuarios.filter(u => u.perfil === 'CLIENTE' && u.ativo).map(u =>
          `<option value="${u.id}">${escaparHtml(u.nome)} (${escaparHtml(u.email)})</option>`).join('')}
      </select>
    </div>` : '';

  const modal = abrirModal({
    titulo: 'Reservar horário',
    subtitulo: `${horario.diaSemana === 0 || horario.diaSemana === 6 ? 'Todo' : 'Toda'} ${DIAS_SEMANA[horario.diaSemana].toLowerCase()}, das ${formatarHora(horario.horaInicio)} às ${formatarHora(horario.horaFim)}`,
    conteudo: `
      ${resumoReservaHtml(info, horario, '', valor)}
      <span class="rotulo">Escolha a data</span>
      <div class="datas" id="reserva-datas">${botoesDatasHtml(datas, dataEscolhida)}</div>
      ${campoCliente}
      <div class="campo">
        <label for="reserva-obs">Observação <span class="texto-suave">(opcional)</span></label>
        <textarea id="reserva-obs" maxlength="1000" placeholder="Ex.: vamos levar a nossa bola"></textarea>
      </div>
      <div id="reserva-erro" class="alerta alerta-erro" hidden></div>`,
    rodape: `
      <button type="button" class="btn btn-secundario" data-fechar>Cancelar</button>
      <button type="button" class="btn btn-primario" id="reserva-confirmar">Confirmar reserva</button>`
  });

  ligarBotoesDatas(modal.el.querySelector('#reserva-datas'), (data) => { dataEscolhida = data; });

  const botao = modal.el.querySelector('#reserva-confirmar');
  botao.addEventListener('click', async () => {
    botaoCarregando(botao, true, 'Confirmar reserva');
    try {
      const usuarioId = modal.el.querySelector('#reserva-cliente')?.value || null;
      const criado = await api('/agendamentos', {
        method: 'POST',
        body: {
          usuarioId,
          horarioId: horario.id,
          dataAgendamento: dataEscolhida,
          horaInicio: horario.horaInicio,
          horaFim: horario.horaFim,
          observacao: modal.el.querySelector('#reserva-obs').value.trim() || null
        }
      });
      modal.fechar();
      toast('Reserva criada! Agora é só pagar para confirmar.');
      if (aoConcluir) aoConcluir(criado);
    } catch (erro) {
      mostrarAlerta(erro.message, 'erro', '#reserva-erro');
      botaoCarregando(botao, false, 'Confirmar reserva');
    }
  });
}


function abrirAlterarData(agendamento, catalogo, { aoConcluir } = {}) {
  const atual = catalogo.horario(agendamento.horarioId);
  const opcoes = catalogo.horarios
    .filter(h => h.quadraId === atual.quadraId && h.ativo !== false)
    .sort((a, b) => ORDEM_DIAS.indexOf(a.diaSemana) - ORDEM_DIAS.indexOf(b.diaSemana)
                    || a.horaInicio.localeCompare(b.horaInicio));

  let horarioEscolhido = atual;
  let dataEscolhida = null;

  const modal = abrirModal({
    titulo: 'Alterar reserva',
    subtitulo: `Hoje está marcada para ${dataPorExtenso(agendamento.dataAgendamento)}, ${formatarHora(agendamento.horaInicio)}`,
    conteudo: `
      <div class="campo">
        <label for="alterar-horario">Horário</label>
        <select id="alterar-horario">
          ${opcoes.map(h => `<option value="${h.id}" ${h.id === atual.id ? 'selected' : ''}>
            ${DIAS_SEMANA[h.diaSemana]} · ${formatarHora(h.horaInicio)} às ${formatarHora(h.horaFim)}</option>`).join('')}
        </select>
      </div>
      <span class="rotulo">Nova data</span>
      <div class="datas" id="alterar-datas"></div>
      <div id="alterar-erro" class="alerta alerta-erro" hidden></div>`,
    rodape: `
      <button type="button" class="btn btn-secundario" data-fechar>Voltar</button>
      <button type="button" class="btn btn-primario" id="alterar-salvar">Salvar alteração</button>`
  });

  const containerDatas = modal.el.querySelector('#alterar-datas');

  function desenharDatas() {
    const datas = proximasDatas(horarioEscolhido, 8);
    dataEscolhida = paraTextoData(datas[0]);
    containerDatas.innerHTML = botoesDatasHtml(datas, dataEscolhida);
  }
  desenharDatas();
  ligarBotoesDatas(containerDatas, (data) => { dataEscolhida = data; });

  modal.el.querySelector('#alterar-horario').addEventListener('change', (evento) => {
    horarioEscolhido = catalogo.horario(evento.target.value);
    desenharDatas();
  });

  const botao = modal.el.querySelector('#alterar-salvar');
  botao.addEventListener('click', async () => {
    botaoCarregando(botao, true, 'Salvar alteração');
    try {
      await api(`/agendamentos/${agendamento.id}`, {
        method: 'PUT',
        body: {
          horarioId: horarioEscolhido.id,
          dataAgendamento: dataEscolhida,
          horaInicio: horarioEscolhido.horaInicio,
          horaFim: horarioEscolhido.horaFim,
          observacao: agendamento.observacao
        }
      });
      modal.fechar();
      toast('Reserva alterada.');
      if (aoConcluir) aoConcluir();
    } catch (erro) {
      mostrarAlerta(erro.message, 'erro', '#alterar-erro');
      botaoCarregando(botao, false, 'Salvar alteração');
    }
  });
}


const FORMAS_PAGAMENTO = [
  { valor: 'PIX',              icone: 'pix' },
  { valor: 'Cartão de crédito', icone: 'cartao' },
  { valor: 'Cartão de débito',  icone: 'cartao' },
  { valor: 'Dinheiro',          icone: 'dinheiro' }
];

function iconeDaForma(forma) {
  const encontrada = FORMAS_PAGAMENTO.find(f => f.valor.toLowerCase() === (forma || '').toLowerCase());
  return icone(encontrada ? encontrada.icone : 'dinheiro');
}

function abrirPagamento(agendamento, catalogo, { aoConcluir } = {}) {
  const info = catalogo.descrever(agendamento.horarioId);
  let forma = 'PIX';

  const modal = abrirModal({
    titulo: 'Pagar reserva',
    subtitulo: 'O pagamento fica em análise até o estabelecimento confirmar.',
    conteudo: `
      ${resumoReservaHtml(info, info.horario, dataPorExtenso(agendamento.dataAgendamento), agendamento.valorTotal)}
      <span class="rotulo">Forma de pagamento</span>
      <div class="opcoes" id="pagamento-formas">
        ${FORMAS_PAGAMENTO.map(f => `
          <button type="button" class="opcao ${f.valor === forma ? 'selecionada' : ''}" data-forma="${f.valor}">
            ${icone(f.icone)} ${f.valor}
          </button>`).join('')}
      </div>
      <div id="pagamento-erro" class="alerta alerta-erro" hidden></div>`,
    rodape: `
      <button type="button" class="btn btn-secundario" data-fechar>Voltar</button>
      <button type="button" class="btn btn-primario" id="pagamento-confirmar">Pagar ${formatarDinheiro(agendamento.valorTotal)}</button>`
  });

  modal.el.querySelector('#pagamento-formas').addEventListener('click', (evento) => {
    const opcao = evento.target.closest('.opcao');
    if (!opcao) return;
    modal.el.querySelectorAll('.opcao').forEach(o => o.classList.remove('selecionada'));
    opcao.classList.add('selecionada');
    forma = opcao.dataset.forma;
  });

  const botao = modal.el.querySelector('#pagamento-confirmar');
  const textoBotao = botao.textContent;
  botao.addEventListener('click', async () => {
    botaoCarregando(botao, true, textoBotao);
    try {
      await api('/pagamentos', {
        method: 'POST',
        body: { agendamentoId: agendamento.id, valor: agendamento.valorTotal, forma }
      });
      modal.fechar();
      toast('Pagamento enviado! Aguarde a confirmação.');
      if (aoConcluir) aoConcluir();
    } catch (erro) {
      mostrarAlerta(erro.message, 'erro', '#pagamento-erro');
      botaoCarregando(botao, false, textoBotao);
    }
  });
}


const LEGENDAS_NOTA = ['', 'Péssimo', 'Ruim', 'Ok', 'Muito bom', 'Excelente!'];

function abrirAvaliacao(agendamento, catalogo, { avaliacao = null, aoConcluir } = {}) {
  const info = catalogo.descrever(agendamento.horarioId);
  let nota = avaliacao ? avaliacao.nota : 0;

  const modal = abrirModal({
    titulo: avaliacao ? 'Editar avaliação' : 'Como foi o jogo?',
    subtitulo: `${escaparHtml(info.local)} · ${dataPorExtenso(agendamento.dataAgendamento)}`,
    conteudo: `
      <div class="escolha-estrelas" id="avaliacao-estrelas">
        ${[1, 2, 3, 4, 5].map(n => `<button type="button" data-nota="${n}" aria-label="Nota ${n}">${icone('estrela')}</button>`).join('')}
      </div>
      <div class="legenda-nota" id="avaliacao-legenda"></div>
      <div class="campo">
        <label for="avaliacao-comentario">Comentário <span class="texto-suave">(opcional)</span></label>
        <textarea id="avaliacao-comentario" maxlength="1000" placeholder="Conte como foi a quadra, o atendimento...">${escaparHtml(avaliacao?.comentario || '')}</textarea>
      </div>
      <div id="avaliacao-erro" class="alerta alerta-erro" hidden></div>`,
    rodape: `
      ${avaliacao ? `<button type="button" class="btn btn-perigo-suave esquerda" id="avaliacao-excluir">${icone('lixo')} Excluir</button>` : ''}
      <button type="button" class="btn btn-secundario" data-fechar>Voltar</button>
      <button type="button" class="btn btn-primario" id="avaliacao-salvar">Enviar avaliação</button>`
  });

  const estrelas = modal.el.querySelectorAll('#avaliacao-estrelas button');
  const legenda = modal.el.querySelector('#avaliacao-legenda');

  function pintar(n) {
    estrelas.forEach((b, i) => b.classList.toggle('acesa', i < n));
    legenda.textContent = LEGENDAS_NOTA[n] || 'Toque nas estrelas para dar sua nota';
  }
  pintar(nota);

  estrelas.forEach(b => {
    const n = Number(b.dataset.nota);
    b.addEventListener('mouseenter', () => pintar(n));
    b.addEventListener('mouseleave', () => pintar(nota));
    b.addEventListener('click', () => {
      nota = n;
      pintar(nota);
      b.classList.remove('pulso');
      void b.offsetWidth;
      b.classList.add('pulso');
    });
  });

  const botao = modal.el.querySelector('#avaliacao-salvar');
  botao.addEventListener('click', async () => {
    if (nota === 0) {
      mostrarAlerta('Escolha uma nota de 1 a 5 estrelas.', 'aviso', '#avaliacao-erro');
      return;
    }
    botaoCarregando(botao, true, 'Enviar avaliação');
    const comentario = modal.el.querySelector('#avaliacao-comentario').value.trim() || null;
    try {
      if (avaliacao) {
        await api(`/avaliacao/${avaliacao.id}`, { method: 'PUT', body: { nota, comentario } });
      } else {
        await api('/avaliacao', { method: 'POST', body: { agendamentoId: agendamento.id, nota, comentario } });
      }
      modal.fechar();
      toast('Obrigado pela avaliação!');
      if (aoConcluir) aoConcluir();
    } catch (erro) {
      mostrarAlerta(erro.message, 'erro', '#avaliacao-erro');
      botaoCarregando(botao, false, 'Enviar avaliação');
    }
  });

  modal.el.querySelector('#avaliacao-excluir')?.addEventListener('click', async () => {
    try {
      await api(`/avaliacao/${avaliacao.id}`, { method: 'DELETE' });
      modal.fechar();
      toast('Avaliação excluída.');
      if (aoConcluir) aoConcluir();
    } catch (erro) {
      mostrarAlerta(erro.message, 'erro', '#avaliacao-erro');
    }
  });
}
