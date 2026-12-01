let catalogo = null;
let enviando = false;

const IDEIAS = [
  'Quero jogar futebol sábado à noite',
  'Beach tennis amanhã de manhã até R$ 100',
  'Quais esportes tem no SportFlow?',
  'Quando é o meu próximo jogo?'
];


function textoParaHtml(texto) {
  const linhas = escaparHtml(texto).split('\n');
  let html = '';
  let emLista = false;
  for (const linha of linhas) {
    const item = linha.match(/^\s*[-*•]\s+(.*)$/);
    if (item) {
      if (!emLista) { html += '<ul>'; emLista = true; }
      html += `<li>${item[1]}</li>`;
      continue;
    }
    if (emLista) { html += '</ul>'; emLista = false; }
    if (linha.trim()) html += `<p>${linha}</p>`;
  }
  if (emLista) html += '</ul>';
  return html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
}

function adicionarMensagem(autor, html, classeExtra = '') {
  const lista = document.querySelector('#mensagens');
  const div = document.createElement('div');
  div.className = `chat-msg chat-msg-${autor} ${classeExtra}`;
  div.innerHTML = autor === 'ia'
    ? `<span class="chat-avatar">${icone('faisca')}</span><div class="chat-balao">${html}</div>`
    : `<div class="chat-balao">${html}</div>`;
  lista.appendChild(div);
  lista.scrollTop = lista.scrollHeight;
  return div;
}

function cartaoSugestaoHtml(s, indice) {
  const nota = s.notaMedia != null
    ? `<span class="sugestao-nota">${icone('estrela')} ${s.notaMedia.toFixed(1).replace('.', ',')}</span>` : '';
  return `
    <article class="sugestao">
      ${dataBlocoHtml(s.dataAgendamento)}
      <div class="sugestao-info">
        <strong>${escaparHtml(s.estabelecimentoNome)}</strong>
        <span>${escaparHtml(s.quadraNome)} · ${escaparHtml(s.esporteNome)}</span>
        <span>${icone('relogio')} ${dataPorExtenso(s.dataAgendamento)} · ${formatarHora(s.horaInicio)} às ${formatarHora(s.horaFim)}</span>
        ${nota}
      </div>
      <div class="sugestao-acao">
        <strong>${formatarDinheiro(s.valor)}</strong>
        <button type="button" class="btn btn-primario btn-pequeno" data-reservar="${indice}">Reservar</button>
      </div>
    </article>`;
}

function mostrarResposta(resposta) {
  const sugestoes = resposta.sugestoes || [];
  const html = textoParaHtml(resposta.mensagem || 'Não consegui responder agora.')
    + (sugestoes.length ? `<div class="sugestoes">${sugestoes.map(cartaoSugestaoHtml).join('')}</div>` : '');

  const div = adicionarMensagem('ia', html);

  div.querySelectorAll('[data-reservar]').forEach(botao => {
    botao.addEventListener('click', () => reservar(sugestoes[Number(botao.dataset.reservar)], botao));
  });
}

function mostrarDigitando() {
  return adicionarMensagem('ia', '<span class="digitando"><i></i><i></i><i></i></span>', 'chat-msg-digitando');
}


async function enviar(texto) {
  texto = texto.trim();
  if (!texto || enviando) return;
  enviando = true;
  document.querySelector('#ideias').hidden = true;

  const entrada = document.querySelector('#entrada');
  const botao = document.querySelector('#btn-enviar');
  entrada.value = '';
  ajustarAltura(entrada);
  botaoCarregando(botao, true, 'Enviar');

  adicionarMensagem('eu', `<p>${escaparHtml(texto)}</p>`);
  const digitando = mostrarDigitando();

  try {
    const resposta = await api('/api/ia/assistente', { method: 'POST', body: { mensagem: texto } });
    digitando.remove();
    mostrarResposta(resposta);
  } catch (erro) {
    digitando.remove();
    adicionarMensagem('ia', `<p>${escaparHtml(erro.message)}</p>`, 'chat-msg-erro');
  } finally {
    enviando = false;
    botaoCarregando(botao, false, 'Enviar');
    entrada.focus();
  }
}

async function reservar(sugestao, botao) {
  if (!catalogo) catalogo = await carregarCatalogo();
  const horario = catalogo.horario(sugestao.horarioId);
  if (!horario) {
    toast('Esse horário não está mais disponível.', 'erro');
    return;
  }
  abrirReserva(horario, catalogo, {
    dataSugerida: sugestao.dataAgendamento,
    aoConcluir: () => {
      botao.disabled = true;
      botao.textContent = 'Reservado ✓';
      adicionarMensagem('ia', `<p>Prontinho! Sua reserva em <strong>${escaparHtml(sugestao.estabelecimentoNome)}</strong> foi criada.
        Para garantir o horário, faça o pagamento em <a href="agendamentos.html">Meus agendamentos</a>.</p>`);
    }
  });
}

async function novaConversa() {
  try { await api('/api/ia/assistente', { method: 'DELETE' }); } catch (e) {  }
  document.querySelector('#mensagens').innerHTML = '';
  mostrarBoasVindas();
}

function mostrarBoasVindas() {
  const nome = (window.eu?.nome || '').split(' ')[0];
  adicionarMensagem('ia', textoParaHtml(
    `Oi${nome ? ', ' + nome : ''}! Sou o assistente de reservas do SportFlow.\n`
    + 'Me diga o esporte, o dia, o horário e quanto quer gastar, e eu encontro horários livres para você.'));
  const ideias = document.querySelector('#ideias');
  ideias.hidden = false;
  ideias.innerHTML = IDEIAS.map(t => `<button type="button" class="chip" data-ideia="${escaparHtml(t)}">${escaparHtml(t)}</button>`).join('');
}

function ajustarAltura(campo) {
  campo.style.height = 'auto';
  campo.style.height = Math.min(campo.scrollHeight, 140) + 'px';
}


async function carregarPagina() {
  window.eu = await iniciarLayout('assistente');

  const entrada = document.querySelector('#entrada');
  const form = document.querySelector('#form-chat');

  const status = await api('/api/ia/assistente/status');
  if (!status.disponivel) {
    mostrarAlerta('O assistente de IA não está configurado no servidor. '
      + 'Defina a variável de ambiente GEMINI_API_KEY no backend e reinicie.', 'aviso');
    entrada.disabled = true;
    document.querySelector('#btn-enviar').disabled = true;
  }

  await novaConversa();

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    enviar(entrada.value);
  });
  entrada.addEventListener('keydown', (evento) => {
    if (evento.key === 'Enter' && !evento.shiftKey) {
      evento.preventDefault();
      enviar(entrada.value);
    }
  });
  entrada.addEventListener('input', () => ajustarAltura(entrada));

  document.querySelector('#ideias').addEventListener('click', (evento) => {
    const chip = evento.target.closest('[data-ideia]');
    if (chip) enviar(chip.dataset.ideia);
  });
  document.querySelector('#btn-nova-conversa').addEventListener('click', novaConversa);

  catalogo = await carregarCatalogo();
  entrada.focus();
}

carregarPagina().catch(erro => mostrarAlerta(erro.message));
