const usuario = exigirLogin();
const ehAdmin = usuario?.perfil === 'ADMIN';
const idEstabelecimento = parametroDaUrl('id');

let catalogo;
let usuarios = null;


function desenharCabecalho(e) {
  document.title = `${e.nome} — SportFlow`;

  const rua = [e.logradouro, e.numero].filter(Boolean).join(', ');
  const cidade = [e.cidade, e.estado].filter(Boolean).join('/');
  const endereco = [rua, e.bairro, cidade].filter(Boolean).join(' · ');

  document.querySelector('#cabecalho-estabelecimento').innerHTML = `
    <span class="estabelecimento-icone gigante">${escaparHtml(iniciais(e.nome))}</span>
    <div>
      <h1>${escaparHtml(e.nome)}</h1>
      ${e.descricao ? `<p>${escaparHtml(e.descricao)}</p>` : ''}
      <ul class="contatos">
        ${endereco   ? `<li>${icone('local')} ${escaparHtml(endereco)}</li>` : ''}
        ${e.telefone ? `<li>${icone('telefone')} ${escaparHtml(e.telefone)}</li>` : ''}
        ${e.email    ? `<li>${icone('email')} ${escaparHtml(e.email)}</li>` : ''}
      </ul>
    </div>`;
}


function horariosHtml(horarios, quadra) {
  if (horarios.length === 0) {
    return '<p class="texto-suave" style="margin:0">Nenhum horário disponível nesta quadra.</p>';
  }

  const linhas = ORDEM_DIAS.map(dia => {
    const doDia = horarios
      .filter(h => h.diaSemana === dia)
      .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio));
    if (doDia.length === 0) return '';

    const botoes = doDia.map(h => `
      <button type="button" class="slot" data-horario="${h.id}">
        <strong>${formatarHora(h.horaInicio)} – ${formatarHora(h.horaFim)}</strong>
        <span>${escaparHtml(catalogo.esporte(h.esporteId)?.nome || '')} · ${formatarDinheiro(valorDoHorario(h, quadra))}</span>
      </button>`).join('');

    return `
      <div class="linha-dia">
        <span class="nome-dia">${DIAS_SEMANA[dia]}</span>
        <div class="slots">${botoes}</div>
      </div>`;
  }).join('');

  return `<div class="horarios">${linhas}</div>`;
}


function desenharQuadras(quadras) {
  const container = document.querySelector('#lista-quadras');
  document.querySelector('#titulo-quadras').textContent =
    quadras.length === 1 ? '1 quadra' : `${quadras.length} quadras`;

  if (quadras.length === 0) {
    container.innerHTML = `<div class="card">${vazioHtml('Nenhuma quadra por aqui ainda', 'Este lugar ainda não cadastrou quadras.', '', 'quadra')}</div>`;
    return;
  }

  container.innerHTML = quadras.map((q, i) => {
    const horarios = catalogo.horarios.filter(h => h.quadraId === q.id && h.ativo !== false);
    const nomesEsportes = (q.esporteIds || []).map(id => catalogo.esporte(id)?.nome).filter(Boolean);

    return `
      <article class="card card-quadra entrar" style="--i:${i}">
        <div class="card-quadra-topo">
          <div>
            <h3>${escaparHtml(q.nome)}</h3>
            ${q.descricao ? `<p class="texto-suave">${escaparHtml(q.descricao)}</p>` : ''}
            <div class="tags">${nomesEsportes.map(n => `<span class="tag">${escaparHtml(n)}</span>`).join('')}</div>
          </div>
          <div class="preco">
            <strong>${formatarDinheiro(q.valorHora)}</strong>
            <span>por hora</span>
          </div>
        </div>
        ${horariosHtml(horarios, q)}
      </article>`;
  }).join('');
}


document.querySelector('#lista-quadras').addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-horario]');
  if (!botao) return;

  const horario = catalogo.horario(botao.dataset.horario);
  abrirReserva(horario, catalogo, {
    usuarios,
    aoConcluir: () => setTimeout(() => { window.location.href = 'agendamentos.html'; }, 900)
  });
});


async function carregarPagina() {
  if (!idEstabelecimento) {
    mostrarAlerta('Nenhum estabelecimento informado.');
    return;
  }

  try {
    const [, estabelecimento, cat, users] = await Promise.all([
      iniciarLayout('estabelecimentos'),
      api(`/api/estabelecimentos/${idEstabelecimento}`),
      carregarCatalogo(),
      ehAdmin ? api('/usuarios') : Promise.resolve(null)
    ]);
    catalogo = cat;
    usuarios = users;

    const quadras = catalogo.quadras
      .filter(q => q.estabelecimentoId === estabelecimento.id && q.ativo !== false)
      .sort((a, b) => a.nome.localeCompare(b.nome));

    desenharCabecalho(estabelecimento);
    desenharQuadras(quadras);

  } catch (erro) {
    console.error(erro);
    mostrarAlerta(erro.message);
    document.querySelector('#cabecalho-estabelecimento').innerHTML = '';
    document.querySelector('#lista-quadras').innerHTML = '';
  }
}

if (usuario) carregarPagina();
