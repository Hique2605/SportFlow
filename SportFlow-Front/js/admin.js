const usuario = exigirLogin();
const ehAdmin = usuario?.perfil === 'ADMIN';
let eu;

const dados = {};
let abaAtual = 'estabelecimentos';
let textoBusca = '';


const nomeEstab   = (id) => dados.estabelecimentos?.find(e => e.id === id)?.nome || '—';
const nomeQuadra  = (id) => {
  const q = dados.quadras?.find(x => x.id === id);
  return q ? `${q.nome} · ${nomeEstab(q.estabelecimentoId)}` : '—';
};
const nomeEsporte = (id) => dados.esportes?.find(e => e.id === id)?.nome || '—';
const nomeUsuario = (id) => dados.usuarios?.find(u => u.id === id)?.nome || '—';

const badgeAtivo = (ativo) => ativo === false
  ? '<span class="badge badge-inativo">Inativo</span>'
  : '<span class="badge badge-confirmado">Ativo</span>';


const ENTIDADES = {
  estabelecimentos: {
    titulo: 'Estabelecimentos', singular: 'estabelecimento', endpoint: '/api/estabelecimentos',
    gestorPodeCriar: false, gestorPodeExcluir: false,
    doGestor: e => eu.gerenciados.has(e.id),
    colunas: [
      { titulo: 'Nome', html: e => `<span class="principal">${escaparHtml(e.nome)}</span><span class="secundario">${escaparHtml(e.email)}</span>` },
      { titulo: 'Local', html: e => escaparHtml([e.bairro, e.cidade && e.estado ? `${e.cidade}/${e.estado}` : e.cidade].filter(Boolean).join(' · ') || '—') },
      { titulo: 'Quadras', html: e => dados.quadras.filter(q => q.estabelecimentoId === e.id).length },
      { titulo: 'Status', html: e => badgeAtivo(e.ativo) }
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', obrigatorio: true, inteiro: true },
      { nome: 'email', rotulo: 'E-mail', tipo: 'email', obrigatorio: true },
      { nome: 'telefone', rotulo: 'Telefone' },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea', inteiro: true },
      { nome: 'logradouro', rotulo: 'Rua' },
      { nome: 'numero', rotulo: 'Número' },
      { nome: 'bairro', rotulo: 'Bairro' },
      { nome: 'cidade', rotulo: 'Cidade' },
      { nome: 'estado', rotulo: 'UF', dica: '2 letras, ex.: RS' },
      { nome: 'cep', rotulo: 'CEP', dica: '00000-000' },
      { nome: 'ativo', rotulo: 'Ativo (aparece para os clientes)', tipo: 'checkbox', soNaEdicao: true, inteiro: true }
    ],
    busca: e => [e.nome, e.email, e.bairro, e.cidade].join(' '),
    paraApi: (v, original) => ({ ...v, estado: v.estado ? v.estado.toUpperCase() : null, funcionarioId: original?.funcionarioId ?? null })
  },

  quadras: {
    titulo: 'Quadras', singular: 'quadra', feminino: true, endpoint: '/api/quadras',
    doGestor: q => eu.gerenciados.has(q.estabelecimentoId),
    colunas: [
      { titulo: 'Quadra', html: q => `<span class="principal">${escaparHtml(q.nome)}</span><span class="secundario">${escaparHtml(q.descricao || '')}</span>` },
      { titulo: 'Estabelecimento', html: q => escaparHtml(nomeEstab(q.estabelecimentoId)) },
      { titulo: 'Esportes', html: q => `<div class="tags">${(q.esporteIds || []).map(id => `<span class="tag">${escaparHtml(nomeEsporte(id))}</span>`).join('')}</div>` },
      { titulo: 'Valor/hora', html: q => formatarDinheiro(q.valorHora) },
      { titulo: 'Horários', html: q => dados.horarios.filter(h => h.quadraId === q.id).length },
      { titulo: 'Status', html: q => badgeAtivo(q.ativo) }
    ],
    campos: [
      { nome: 'estabelecimentoId', rotulo: 'Estabelecimento', tipo: 'select', obrigatorio: true, inteiro: true,
        opcoes: () => estabelecimentosPermitidos().map(e => ({ valor: e.id, texto: e.nome })) },
      { nome: 'nome', rotulo: 'Nome da quadra', obrigatorio: true },
      { nome: 'valorHora', rotulo: 'Valor por hora (R$)', tipo: 'number', obrigatorio: true },
      { nome: 'esporteIds', rotulo: 'Esportes que a quadra aceita', tipo: 'multipla', obrigatorio: true, inteiro: true,
        dica: 'Os horários desta quadra só poderão usar estes esportes.',
        opcoes: () => dados.esportes.map(e => ({ valor: e.id, texto: e.nome })) },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea', inteiro: true },
      { nome: 'ativo', rotulo: 'Ativa', tipo: 'checkbox', soNaEdicao: true, inteiro: true }
    ],
    busca: q => [q.nome, nomeEstab(q.estabelecimentoId)].join(' ')
  },

  horarios: {
    titulo: 'Horários', singular: 'horário', endpoint: '/api/horarios',
    doGestor: h => eu.gerenciados.has(dados.quadras.find(q => q.id === h.quadraId)?.estabelecimentoId),
    colunas: [
      { titulo: 'Quadra', html: h => `<span class="principal">${escaparHtml(nomeQuadra(h.quadraId))}</span>` },
      { titulo: 'Dia', html: h => DIAS_SEMANA[h.diaSemana] },
      { titulo: 'Horário', html: h => `${formatarHora(h.horaInicio)} – ${formatarHora(h.horaFim)}` },
      { titulo: 'Esporte', html: h => escaparHtml(nomeEsporte(h.esporteId)) },
      { titulo: 'Status', html: h => badgeAtivo(h.ativo) }
    ],
    campos: [
      { nome: 'quadraId', rotulo: 'Quadra', tipo: 'select', obrigatorio: true, inteiro: true,
        opcoes: () => quadrasPermitidas().map(q => ({ valor: q.id, texto: nomeQuadra(q.id) })) },
      { nome: 'esporteId', rotulo: 'Esporte', tipo: 'select', obrigatorio: true, dependeDe: 'quadraId',
        dica: 'Só aparecem os esportes que a quadra aceita.',
        opcoes: (valores) => {
          const quadra = dados.quadras.find(q => q.id === valores.quadraId);
          return (quadra?.esporteIds || []).map(id => ({ valor: id, texto: nomeEsporte(id) }));
        } },
      { nome: 'diaSemana', rotulo: 'Dia da semana', tipo: 'select', obrigatorio: true,
        opcoes: () => ORDEM_DIAS.map(d => ({ valor: d, texto: DIAS_SEMANA[d] })) },
      { nome: 'horaInicio', rotulo: 'Início', tipo: 'time', obrigatorio: true },
      { nome: 'horaFim', rotulo: 'Fim', tipo: 'time', obrigatorio: true },
      { nome: 'ativo', rotulo: 'Ativo (pode ser reservado)', tipo: 'checkbox', inteiro: true, padrao: true }
    ],
    busca: h => [nomeQuadra(h.quadraId), DIAS_SEMANA[h.diaSemana], nomeEsporte(h.esporteId)].join(' '),
    ordenar: (a, b) => nomeQuadra(a.quadraId).localeCompare(nomeQuadra(b.quadraId))
      || ORDEM_DIAS.indexOf(a.diaSemana) - ORDEM_DIAS.indexOf(b.diaSemana)
      || a.horaInicio.localeCompare(b.horaInicio),
    paraApi: v => ({ ...v, diaSemana: Number(v.diaSemana), horaInicio: comSegundos(v.horaInicio), horaFim: comSegundos(v.horaFim) })
  },

  esportes: {
    soAdmin: true,
    titulo: 'Esportes', singular: 'esporte', endpoint: '/api/esportes',
    colunas: [
      { titulo: 'Esporte', html: e => `<span class="principal">${escaparHtml(e.nome)}</span>` },
      { titulo: 'Descrição', html: e => escaparHtml(e.descricao || '—') },
      { titulo: 'Horários', html: e => dados.horarios.filter(h => h.esporteId === e.id).length }
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', obrigatorio: true, inteiro: true },
      { nome: 'descricao', rotulo: 'Descrição', tipo: 'textarea', inteiro: true }
    ],
    busca: e => e.nome
  },

  usuarios: {
    soAdmin: true,
    titulo: 'Usuários', singular: 'usuário', endpoint: '/usuarios',
    colunas: [
      { titulo: 'Nome', html: u => `<span class="principal">${escaparHtml(u.nome)}</span><span class="secundario">${escaparHtml(u.email)}</span>` },
      { titulo: 'Telefone', html: u => escaparHtml(u.telefone || '—') },
      { titulo: 'Perfil', html: u => `<span class="badge badge-sem-ponto badge-${u.perfil.toLowerCase()}">${u.perfil}</span>` },
      { titulo: 'Status', html: u => badgeAtivo(u.ativo) }
    ],
    campos: [
      { nome: 'nome', rotulo: 'Nome', obrigatorio: true, inteiro: true },
      { nome: 'email', rotulo: 'E-mail', tipo: 'email', obrigatorio: true },
      { nome: 'telefone', rotulo: 'Telefone' },
      { nome: 'senha', rotulo: 'Senha', tipo: 'password', dica: 'Mínimo de 8 caracteres. Na edição, deixe vazio para manter.' },
      { nome: 'perfil', rotulo: 'Perfil', tipo: 'select', obrigatorio: true,
        opcoes: () => [{ valor: 'CLIENTE', texto: 'Cliente' }, { valor: 'ADMIN', texto: 'Administrador' }] },
      { nome: 'ativo', rotulo: 'Ativo (pode entrar no sistema)', tipo: 'checkbox', inteiro: true, padrao: true }
    ],
    busca: u => [u.nome, u.email].join(' '),
    paraApi: v => ({ ...v, senha: v.senha || null })
  },

  funcionarios: {
    soAdmin: true,
    titulo: 'Funcionários', singular: 'funcionário', endpoint: '/api/funcionarios',
    colunas: [
      { titulo: 'Funcionário', html: f => `<span class="principal">${escaparHtml(nomeUsuario(f.usuarioId))}</span><span class="secundario">${escaparHtml(f.cargo)}</span>` },
      { titulo: 'Estabelecimento', html: f => escaparHtml(nomeEstab(f.estabelecimentoId)) },
      { titulo: 'Admissão', html: f => f.dataAdmissao ? paraData(f.dataAdmissao).toLocaleDateString('pt-BR') : '—' },
      { titulo: 'Status', html: f => badgeAtivo(f.ativo) }
    ],
    campos: [
      { nome: 'usuarioId', rotulo: 'Usuário', tipo: 'select', obrigatorio: true, inteiro: true,
        opcoes: () => dados.usuarios.map(u => ({ valor: u.id, texto: `${u.nome} (${u.email})` })) },
      { nome: 'estabelecimentoId', rotulo: 'Estabelecimento', tipo: 'select', obrigatorio: true, inteiro: true,
        opcoes: () => dados.estabelecimentos.map(e => ({ valor: e.id, texto: e.nome })) },
      { nome: 'cargo', rotulo: 'Cargo', obrigatorio: true },
      { nome: 'dataAdmissao', rotulo: 'Data de admissão', tipo: 'date', obrigatorio: true },
      { nome: 'ativo', rotulo: 'Ativo', tipo: 'checkbox', inteiro: true, padrao: true }
    ],
    busca: f => [nomeUsuario(f.usuarioId), f.cargo, nomeEstab(f.estabelecimentoId)].join(' ')
  },

  avaliacoes: {
    soAdmin: true,
    titulo: 'Avaliações', singular: 'avaliação', feminino: true, endpoint: '/avaliacao', somenteLeitura: true,
    colunas: [
      { titulo: 'Nota', html: a => estrelasHtml(a.nota) },
      { titulo: 'Comentário', html: a => escaparHtml(a.comentario || '—') },
      { titulo: 'Reserva', html: a => {
          const ag = dados.agendamentos.find(x => x.id === a.agendamentoId);
          if (!ag) return '—';
          const h = dados.horarios.find(x => x.id === ag.horarioId);
          return `<span class="principal">${escaparHtml(h ? nomeQuadra(h.quadraId) : 'Quadra')}</span>
                  <span class="secundario">${escaparHtml(nomeUsuario(ag.usuarioId))} · ${paraData(ag.dataAgendamento).toLocaleDateString('pt-BR')}</span>`;
        } }
    ],
    busca: a => a.comentario || ''
  }
};

function estabelecimentosPermitidos() {
  return ehAdmin ? dados.estabelecimentos : dados.estabelecimentos.filter(e => eu.gerenciados.has(e.id));
}
function quadrasPermitidas() {
  return ehAdmin ? dados.quadras : dados.quadras.filter(q => eu.gerenciados.has(q.estabelecimentoId));
}

function abasVisiveis() {
  return Object.entries(ENTIDADES).filter(([, cfg]) => ehAdmin || !cfg.soAdmin);
}

function itensVisiveis(id) {
  const cfg = ENTIDADES[id];
  const lista = dados[id] || [];
  return ehAdmin || !cfg.doGestor ? lista : lista.filter(cfg.doGestor);
}

function podeCriar(cfg)   { return !cfg.somenteLeitura && (ehAdmin || cfg.gestorPodeCriar !== false); }
function podeExcluir(cfg) { return ehAdmin || cfg.gestorPodeExcluir !== false; }

function comGenero(cfg, palavra) {
  const nome = cfg.singular[0].toUpperCase() + cfg.singular.slice(1);
  return `${nome} ${cfg.feminino ? palavra.replace(/o$/, 'a') : palavra}`;
}

function comSegundos(hora) {
  return hora && hora.length === 5 ? hora + ':00' : hora;
}


function desenharAbas() {
  document.querySelector('#abas').innerHTML = abasVisiveis().map(([id, cfg]) => `
    <button type="button" class="aba ${id === abaAtual ? 'ativa' : ''}" data-aba="${id}">
      ${cfg.titulo}<span class="contagem">${itensVisiveis(id).length}</span>
    </button>`).join('');
}

document.querySelector('#abas').addEventListener('click', (evento) => {
  const botao = evento.target.closest('[data-aba]');
  if (!botao) return;
  abaAtual = botao.dataset.aba;
  textoBusca = '';
  document.querySelector('#busca').value = '';
  desenharAbas();
  desenharTabela();
});

document.querySelector('#busca').addEventListener('input', (evento) => {
  textoBusca = evento.target.value.toLowerCase();
  desenharTabela();
});


function desenharTabela() {
  const cfg = ENTIDADES[abaAtual];
  const botaoNovo = document.querySelector('#btn-novo');
  botaoNovo.hidden = !podeCriar(cfg);
  botaoNovo.textContent = `+ ${cfg.feminino ? 'Nova' : 'Novo'} ${cfg.singular}`;
  document.querySelector('#busca').placeholder = `Buscar ${cfg.titulo.toLowerCase()}...`;

  document.querySelector('#cabecalho-tabela').innerHTML = `
    <tr>${cfg.colunas.map(c => `<th>${c.titulo}</th>`).join('')}<th class="acoes-linha"></th></tr>`;

  let lista = itensVisiveis(abaAtual).filter(item => cfg.busca(item).toLowerCase().includes(textoBusca));
  if (cfg.ordenar) lista = [...lista].sort(cfg.ordenar);

  const corpo = document.querySelector('#linhas');
  if (lista.length === 0) {
    corpo.innerHTML = `<tr><td colspan="${cfg.colunas.length + 1}">${vazioHtml(`Nenhum ${cfg.singular} encontrado`, '', '', 'ajustes')}</td></tr>`;
    return;
  }

  corpo.innerHTML = lista.map((item, i) => `
    <tr class="entrar" style="--i:${Math.min(i, 12)}">
      ${cfg.colunas.map(c => `<td>${c.html(item)}</td>`).join('')}
      <td class="acoes-linha">
        ${cfg.somenteLeitura ? '' : `<button class="btn-icone" title="Editar" data-editar="${item.id}">${icone('editar')}</button>`}
        ${podeExcluir(cfg) ? `<button class="btn-icone perigo" title="Excluir" data-excluir="${item.id}">${icone('lixo')}</button>` : ''}
      </td>
    </tr>`).join('');
}

document.querySelector('#linhas').addEventListener('click', async (evento) => {
  const editar = evento.target.closest('[data-editar]');
  const excluir = evento.target.closest('[data-excluir]');
  const cfg = ENTIDADES[abaAtual];

  if (editar) {
    abrirFormulario(cfg, dados[abaAtual].find(x => x.id === editar.dataset.editar));
  }

  if (excluir && await confirmar({
    titulo: `Excluir ${cfg.singular}?`,
    mensagem: 'Essa ação não pode ser desfeita. Se houver registros ligados a ele, o sistema vai impedir a exclusão.',
    textoConfirmar: 'Excluir',
    perigo: true
  })) {
    try {
      await api(`${cfg.endpoint}/${excluir.dataset.excluir}`, { method: 'DELETE' });
      toast(comGenero(cfg, 'excluído') + '.');
      await carregarDados();
    } catch (erro) {
      toast(erro.message, 'erro');
    }
  }
});

document.querySelector('#btn-novo').addEventListener('click', () => abrirFormulario(ENTIDADES[abaAtual], null));


function campoHtml(campo, valor, valores = {}) {
  const id = `f-${campo.nome}`;
  const classes = `campo ${campo.inteiro ? 'inteiro' : ''} ${campo.tipo === 'checkbox' ? 'campo-check' : ''}`;
  const dica = campo.dica ? `<span class="dica">${campo.dica}</span>` : '';
  const obrig = campo.obrigatorio ? ' *' : '';
  const v = valor ?? '';

  switch (campo.tipo) {
    case 'textarea':
      return `<div class="${classes}"><label for="${id}">${campo.rotulo}${obrig}</label>
                <textarea id="${id}" name="${campo.nome}">${escaparHtml(v)}</textarea>${dica}</div>`;
    case 'select':
      return `<div class="${classes}"><label for="${id}">${campo.rotulo}${obrig}</label>
                <select id="${id}" name="${campo.nome}">
                  ${opcoesSelectHtml(campo, v, valores)}
                </select>${dica}</div>`;
    case 'multipla': {
      const marcados = Array.isArray(v) ? v.map(String) : [];
      return `<div class="${classes}"><span class="rotulo">${campo.rotulo}${obrig}</span>
                <div class="opcoes-multiplas">
                  ${campo.opcoes(valores).map(o => `
                    <label><input type="checkbox" name="${campo.nome}" value="${o.valor}" ${marcados.includes(String(o.valor)) ? 'checked' : ''}>
                    ${escaparHtml(o.texto)}</label>`).join('')}
                </div>${dica}</div>`;
    }
    case 'checkbox':
      return `<div class="${classes}"><input id="${id}" name="${campo.nome}" type="checkbox" ${v === false ? '' : 'checked'}>
                <label for="${id}">${campo.rotulo}</label></div>`;
    default:
      return `<div class="${classes}"><label for="${id}">${campo.rotulo}${obrig}</label>
                <input id="${id}" name="${campo.nome}" type="${campo.tipo || 'text'}" value="${escaparHtml(String(v))}"
                  ${campo.tipo === 'number' ? 'step="0.01" min="0"' : ''}>${dica}</div>`;
  }
}

function opcoesSelectHtml(campo, valor, valores) {
  const opcoes = campo.opcoes(valores);
  return `<option value="">${opcoes.length ? 'Selecione...' : 'Nenhuma opção disponível'}</option>` +
    opcoes.map(o => `<option value="${o.valor}" ${String(o.valor) === String(valor) ? 'selected' : ''}>${escaparHtml(o.texto)}</option>`).join('');
}

function abrirFormulario(cfg, item) {
  const editando = item !== null;
  const campos = cfg.campos.filter(c => editando || !c.soNaEdicao);

  const valorInicial = (c) => {
    if (!editando) return c.padrao ?? '';
    if (c.tipo === 'time') return formatarHora(item[c.nome]);
    if (c.tipo === 'password') return '';
    return item[c.nome];
  };

  const modal = abrirModal({
    titulo: editando ? `Editar ${cfg.singular}` : `${cfg.feminino ? 'Nova' : 'Novo'} ${cfg.singular}`,
    largo: campos.length > 5,
    conteudo: `
      <form id="form-entidade" class="form-grade" novalidate>
        ${campos.map(c => campoHtml(c, valorInicial(c), editando ? item : {})).join('')}
      </form>
      <div id="form-erro" class="alerta alerta-erro" hidden></div>`,
    rodape: `
      <button type="button" class="btn btn-secundario" data-fechar>Cancelar</button>
      <button type="button" class="btn btn-primario" id="form-salvar">${editando ? 'Salvar alterações' : 'Criar'}</button>`
  });

  function lerValores() {
    const valores = {};
    for (const c of campos) {
      if (c.tipo === 'multipla') {
        valores[c.nome] = [...modal.el.querySelectorAll(`[name="${c.nome}"]:checked`)].map(el => el.value);
        continue;
      }
      const el = modal.el.querySelector(`[name="${c.nome}"]`);
      if (c.tipo === 'checkbox') valores[c.nome] = el.checked;
      else if (c.tipo === 'number') valores[c.nome] = el.value === '' ? null : Number(el.value);
      else valores[c.nome] = el.value.trim() === '' ? null : el.value.trim();
    }
    return valores;
  }

  campos.filter(c => c.dependeDe).forEach(filho => {
    modal.el.querySelector(`[name="${filho.dependeDe}"]`).addEventListener('change', () => {
      modal.el.querySelector(`[name="${filho.nome}"]`).innerHTML = opcoesSelectHtml(filho, null, lerValores());
    });
  });

  const botao = modal.el.querySelector('#form-salvar');
  botao.addEventListener('click', async () => {
    const valores = lerValores();

    const faltando = campos.filter(c => c.obrigatorio &&
      (valores[c.nome] === null || valores[c.nome] === '' || (Array.isArray(valores[c.nome]) && valores[c.nome].length === 0)));
    if (!editando && cfg === ENTIDADES.usuarios && !valores.senha) faltando.push({ rotulo: 'Senha' });
    if (faltando.length) {
      mostrarAlerta(`Preencha: ${faltando.map(c => c.rotulo).join(', ')}.`, 'aviso', '#form-erro');
      return;
    }

    const corpo = cfg.paraApi ? cfg.paraApi(valores, item) : valores;

    botaoCarregando(botao, true, editando ? 'Salvar alterações' : 'Criar');
    try {
      await api(editando ? `${cfg.endpoint}/${item.id}` : cfg.endpoint, {
        method: editando ? 'PUT' : 'POST',
        body: corpo
      });
      modal.fechar();
      toast(editando ? 'Alterações salvas.' : comGenero(cfg, 'criado') + '.');
      await carregarDados();
    } catch (erro) {
      mostrarAlerta(erro.message, 'erro', '#form-erro');
      botaoCarregando(botao, false, editando ? 'Salvar alterações' : 'Criar');
    }
  });
}


async function carregarDados() {
  const soDoAdmin = (caminho) => ehAdmin ? api(caminho) : Promise.resolve([]);
  const [estabelecimentos, quadras, horarios, esportes, usuarios, funcionarios, avaliacoes, agendamentos] = await Promise.all([
    api('/api/estabelecimentos'), api('/api/quadras'), api('/api/horarios'), api('/api/esportes'),
    soDoAdmin('/usuarios'), soDoAdmin('/api/funcionarios'), soDoAdmin('/avaliacao'), api('/agendamentos')
  ]);
  Object.assign(dados, { estabelecimentos, quadras, horarios, esportes, usuarios, funcionarios, avaliacoes, agendamentos });

  dados.estabelecimentos.sort((a, b) => a.nome.localeCompare(b.nome));
  dados.esportes.sort((a, b) => a.nome.localeCompare(b.nome));
  dados.usuarios.sort((a, b) => a.nome.localeCompare(b.nome));

  desenharAbas();
  desenharTabela();
}

async function carregarPagina() {
  try {
    eu = await iniciarLayout('admin');

    if (!ehAdmin && !eu.ehGestor) {
      window.location.href = 'home.html';
      return;
    }

    if (!ehAdmin) {
      const nomes = eu.estabelecimentosGerenciados.map(e => e.nome).join(', ');
      document.querySelector('#titulo-pagina').textContent = 'Meu estabelecimento';
      document.querySelector('#subtitulo-pagina').textContent = `Gerencie quadras e horários de ${nomes}.`;
    }

    await carregarDados();
  } catch (erro) {
    console.error(erro);
    mostrarAlerta(erro.message);
  }
}

if (usuario) carregarPagina();
