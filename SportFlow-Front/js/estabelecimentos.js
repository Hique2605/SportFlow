const usuario = exigirLogin();

let todos = [];
let esportes = [];
let filtroTexto = '';
let filtroEsporte = null;


function montarEstabelecimentos(estabelecimentos, quadras, horarios) {
  return estabelecimentos
    .filter(e => e.ativo !== false)
    .map(e => {
      const quadrasDele = quadras.filter(q => q.estabelecimentoId === e.id && q.ativo !== false);
      const idsQuadras = quadrasDele.map(q => q.id);

      const idsEsportes = [...new Set(quadrasDele.flatMap(q => q.esporteIds || []))];

      const precos = quadrasDele.map(q => Number(q.valorHora));
      const menorPreco = precos.length > 0 ? Math.min(...precos) : null;

      return { ...e, totalQuadras: quadrasDele.length, idsEsportes, menorPreco };
    })
    .sort((a, b) => a.nome.localeCompare(b.nome));
}


function normalizar(texto) {
  return (texto || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function aplicarFiltros() {
  const busca = normalizar(filtroTexto);

  return todos.filter(e => {
    const textoDoCard = normalizar([e.nome, e.bairro, e.cidade].join(' '));
    const passaBusca = textoDoCard.includes(busca);
    const passaEsporte = filtroEsporte === null || e.idsEsportes.includes(filtroEsporte);
    return passaBusca && passaEsporte;
  });
}


function nomeDoEsporte(id) {
  const esporte = esportes.find(es => es.id === id);
  return esporte ? esporte.nome : '';
}

function desenharChips() {
  const usados = new Set(todos.flatMap(e => e.idsEsportes));
  const disponiveis = esportes.filter(es => usados.has(es.id));

  const container = document.querySelector('#chips-esportes');

  container.innerHTML =
    `<button type="button" class="chip ${filtroEsporte === null ? 'ativo' : ''}" data-id="">Todos</button>` +
    disponiveis.map(es => `
      <button type="button" class="chip ${filtroEsporte === es.id ? 'ativo' : ''}" data-id="${es.id}">
        ${escaparHtml(es.nome)}
      </button>`).join('');
}

function desenharCards() {
  const lista = aplicarFiltros();
  const grade = document.querySelector('#grade-estabelecimentos');

  document.querySelector('#contador').textContent =
    lista.length === 1 ? '1 estabelecimento encontrado' : `${lista.length} estabelecimentos encontrados`;

  if (lista.length === 0) {
    grade.innerHTML = `<div class="card grade-inteira">${vazioHtml('Nada encontrado', 'Tente outra busca ou outro esporte.', '', 'local')}</div>`;
    return;
  }

  grade.innerHTML = lista.map((e, i) => {
    const endereco = [e.bairro, e.cidade && e.estado ? `${e.cidade}/${e.estado}` : e.cidade]
      .filter(Boolean)
      .join(' · ');

    const tags = e.idsEsportes
      .map(id => `<span class="tag">${escaparHtml(nomeDoEsporte(id))}</span>`)
      .join('');

    const preco = e.menorPreco !== null
      ? `a partir de <strong>${formatarDinheiro(e.menorPreco)}</strong>/hora`
      : 'Sem quadras cadastradas';

    return `
      <a class="card card-estabelecimento entrar" style="--i:${i}" href="estabelecimento.html?id=${e.id}">
        <div class="card-estabelecimento-topo">
          <span class="estabelecimento-icone grande">${escaparHtml(iniciais(e.nome))}</span>
          <div>
            <h3>${escaparHtml(e.nome)}</h3>
            <span class="texto-suave">${escaparHtml(endereco) || 'Endereço não informado'}</span>
          </div>
        </div>
        ${e.descricao ? `<p class="descricao">${escaparHtml(e.descricao)}</p>` : ''}
        <div class="tags">${tags || '<span class="texto-suave">Sem horários cadastrados</span>'}</div>
        <div class="card-estabelecimento-rodape">
          <span>${e.totalQuadras} ${e.totalQuadras === 1 ? 'quadra' : 'quadras'} · ${preco}</span>
          <span class="ir">Ver horários ${icone('seta')}</span>
        </div>
      </a>`;
  }).join('');
}


document.querySelector('#busca').addEventListener('input', (evento) => {
  filtroTexto = evento.target.value;
  desenharCards();
});

document.querySelector('#chips-esportes').addEventListener('click', (evento) => {
  const chip = evento.target.closest('.chip');
  if (!chip) return;

  filtroEsporte = chip.dataset.id || null;
  desenharChips();
  desenharCards();
});


async function carregarPagina() {
  try {
    const [, estabelecimentos, quadras, horarios, listaEsportes] = await Promise.all([
      iniciarLayout('estabelecimentos'),
      api('/api/estabelecimentos'),
      api('/api/quadras'),
      api('/api/horarios'),
      api('/api/esportes')
    ]);

    esportes = listaEsportes.sort((a, b) => a.nome.localeCompare(b.nome));
    todos = montarEstabelecimentos(estabelecimentos, quadras, horarios);

    desenharChips();
    desenharCards();

  } catch (erro) {
    console.error(erro);
    mostrarAlerta(erro.message);
    document.querySelector('#grade-estabelecimentos').innerHTML = '';
  }
}

if (usuario) {
  carregarPagina();
}
