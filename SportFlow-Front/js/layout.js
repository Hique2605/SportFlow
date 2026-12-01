const ITENS_MENU = [
  { id: 'inicio',           texto: 'Início',              link: 'home.html',             perfis: ['CLIENTE', 'ADMIN'] },
  { id: 'estabelecimentos', texto: 'Onde jogar',          link: 'estabelecimentos.html', perfis: ['CLIENTE', 'ADMIN'] },
  { id: 'agendamentos',     texto: 'Meus agendamentos',   link: 'agendamentos.html',     perfis: ['CLIENTE'] },
  { id: 'agendamentos',     texto: 'Agendamentos',        link: 'agendamentos.html',     perfis: ['ADMIN'] },
  { id: 'pagamentos',       texto: 'Pagamentos',          link: 'pagamentos.html',       perfis: ['CLIENTE', 'ADMIN'] },
  { id: 'assistente',       texto: '✦ Assistente IA',     link: 'assistente.html',       perfis: ['CLIENTE', 'ADMIN'] },
  { id: 'admin',            texto: 'Meu estabelecimento', link: 'admin.html',            perfis: ['GESTOR'] },
  { id: 'admin',            texto: 'Gerenciar',           link: 'admin.html',            perfis: ['ADMIN'] }
];

function desenharMenu(paginaAtiva, perfis) {
  document.querySelector('#topo .menu').innerHTML = ITENS_MENU
    .filter(item => item.perfis.some(p => perfis.includes(p)))
    .map(item => `<a href="${item.link}" class="${item.id === paginaAtiva ? 'ativo' : ''}">${item.texto}</a>`)
    .join('');
}

function desenharTopo(paginaAtiva, perfil) {
  document.querySelector('#topo').innerHTML = `
    <div class="topo-interno">
      <a class="logo" href="home.html"><span class="logo-icone">⚽</span> SportFlow</a>
      <nav class="menu"></nav>
      <div class="usuario-topo">
        <span id="avatar" class="avatar">·</span>
        <div class="usuario-info">
          <strong id="usuario-nome">Carregando...</strong>
          <span id="usuario-perfil" class="badge">${perfil}</span>
        </div>
        <button id="btn-sair" class="btn-icone" type="button" title="Sair">${icone('sair')}</button>
      </div>
    </div>`;

  desenharMenu(paginaAtiva, [perfil]);
  document.querySelector('#btn-sair').addEventListener('click', sair);
}

async function iniciarLayout(paginaAtiva) {
  const perfil = lerDadosDoToken(pegarToken()).perfil;
  desenharTopo(paginaAtiva, perfil);

  const [eu, gerenciados] = await Promise.all([
    api('/usuarios/me'),
    perfil === 'ADMIN' ? Promise.resolve([]) : api('/usuarios/me/estabelecimentos')
  ]);

  eu.estabelecimentosGerenciados = gerenciados;
  eu.gerenciados = new Set(gerenciados.map(e => e.id));
  eu.ehGestor = gerenciados.length > 0;

  document.querySelector('#usuario-nome').textContent = eu.nome;
  document.querySelector('#avatar').textContent = iniciais(eu.nome);

  const badge = document.querySelector('#usuario-perfil');
  badge.className = 'badge badge-' + eu.perfil.toLowerCase();
  if (eu.ehGestor) {
    badge.textContent = 'GESTOR';
    badge.className = 'badge badge-gestor';
    desenharMenu(paginaAtiva, [eu.perfil, 'GESTOR']);
  }

  return eu;
}

function podeGerenciar(eu, estabelecimentoId) {
  return eu.perfil === 'ADMIN' || eu.gerenciados.has(estabelecimentoId);
}
