const ICONES = {
  calendario: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  relogio:    '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  local:      '<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  telefone:   '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  email:      '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
  cartao:     '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
  pix:        '<path d="M12 2.5 21.5 12 12 21.5 2.5 12z"/><path d="M8.5 12h7"/>',
  dinheiro:   '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
  estrela:    '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
  check:      '<path d="M20 6 9 17l-5-5"/>',
  x:          '<path d="M18 6 6 18M6 6l12 12"/>',
  mais:       '<path d="M12 5v14M5 12h14"/>',
  editar:     '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  lixo:       '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/>',
  seta:       '<path d="M5 12h14M13 6l6 6-6 6"/>',
  voltar:     '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  usuario:    '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  usuarios:   '<circle cx="9" cy="8" r="4"/><path d="M1 21a8 8 0 0 1 16 0M17 4a4 4 0 0 1 0 8M23 21a8 8 0 0 0-5-7.4"/>',
  quadra:     '<rect x="2" y="5" width="20" height="14" rx="1"/><path d="M12 5v14"/><circle cx="12" cy="12" r="2.5"/>',
  trofeu:     '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  ampulheta:  '<path d="M6 2h12M6 22h12M7 2v4a5 5 0 0 0 10 0V2M7 22v-4a5 5 0 0 1 10 0v4"/>',
  grafico:    '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
  predio:     '<rect x="4" y="2" width="16" height="20" rx="1"/><path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01"/>',
  bola:       '<circle cx="12" cy="12" r="10"/><path d="m12 7 4 3-1.5 5h-5L8 10z"/>',
  ajustes:    '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  sair:       '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  info:       '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
  alerta:     '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01"/>',
  faisca:     '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  enviar:     '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  recomecar:  '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
};

function icone(nome, classe = 'icone') {
  return `<svg class="${classe}" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            aria-hidden="true">${ICONES[nome] || ''}</svg>`;
}


function abrirModal({ titulo, subtitulo = '', conteudo = '', rodape = '', largo = false, aoFechar = null }) {
  const fundo = document.createElement('div');
  fundo.className = 'modal-fundo';
  fundo.innerHTML = `
    <div class="modal ${largo ? 'largo' : ''}" role="dialog" aria-modal="true">
      <div class="modal-cabecalho">
        <div>
          <h2>${titulo}</h2>
          ${subtitulo ? `<p>${subtitulo}</p>` : ''}
        </div>
        <button type="button" class="btn-icone" data-fechar aria-label="Fechar">${icone('x')}</button>
      </div>
      <div class="modal-corpo">${conteudo}</div>
      ${rodape ? `<div class="modal-rodape">${rodape}</div>` : ''}
    </div>`;

  document.body.appendChild(fundo);
  document.body.style.overflow = 'hidden';

  requestAnimationFrame(() => fundo.classList.add('aberto'));

  function fechar() {
    fundo.classList.remove('aberto');
    document.removeEventListener('keydown', aoApertarTecla);
    setTimeout(() => {
      fundo.remove();
      if (!document.querySelector('.modal-fundo')) document.body.style.overflow = '';
      if (aoFechar) aoFechar();
    }, 250);
  }

  function aoApertarTecla(evento) {
    if (evento.key === 'Escape') fechar();
  }
  document.addEventListener('keydown', aoApertarTecla);

  fundo.addEventListener('click', (evento) => {
    if (evento.target === fundo || evento.target.closest('[data-fechar]')) fechar();
  });

  return { el: fundo, corpo: fundo.querySelector('.modal-corpo'), fechar };
}


function confirmar({ titulo, mensagem, textoConfirmar = 'Confirmar', perigo = false }) {
  return new Promise((resolve) => {
    let respondeu = false;

    const modal = abrirModal({
      titulo,
      conteudo: `<p style="margin:0;color:var(--texto-suave)">${mensagem}</p>`,
      rodape: `
        <button type="button" class="btn btn-secundario" data-fechar>Voltar</button>
        <button type="button" class="btn ${perigo ? 'btn-perigo' : 'btn-primario'}" data-sim>${textoConfirmar}</button>`,
      aoFechar: () => { if (!respondeu) resolve(false); }
    });

    modal.el.querySelector('[data-sim]').addEventListener('click', () => {
      respondeu = true;
      resolve(true);
      modal.fechar();
    });
  });
}


function toast(mensagem, tipo = 'sucesso') {
  let trilho = document.querySelector('.toasts');
  if (!trilho) {
    trilho = document.createElement('div');
    trilho.className = 'toasts';
    document.body.appendChild(trilho);
  }

  const el = document.createElement('div');
  el.className = `toast ${tipo}`;
  el.innerHTML = `<span class="marca">${icone(tipo === 'erro' ? 'x' : 'check')}</span><span></span>`;
  el.lastElementChild.textContent = mensagem;
  trilho.appendChild(el);

  requestAnimationFrame(() => el.classList.add('visivel'));
  setTimeout(() => {
    el.classList.remove('visivel');
    setTimeout(() => el.remove(), 350);
  }, 3500);
}


function estrelasHtml(nota) {
  let html = '<span class="estrelas" title="Nota ' + nota + ' de 5">';
  for (let i = 1; i <= 5; i++) {
    html += `<span class="${i <= nota ? 'cheia' : ''}">${icone('estrela')}</span>`;
  }
  return html + '</span>';
}

function vazioHtml(titulo, texto = '', botao = '', nomeIcone = 'calendario') {
  return `
    <div class="vazio">
      <div class="icone-grande">${icone(nomeIcone)}</div>
      <strong>${titulo}</strong>
      ${texto ? `<span>${texto}</span>` : ''}
      ${botao ? `<div>${botao}</div>` : ''}
    </div>`;
}

function textoStatus(status) {
  const nomes = {
    PENDENTE: 'Pendente', CONFIRMADO: 'Confirmado', CANCELADO: 'Cancelado',
    CONCLUIDO: 'Concluído', PAGO: 'Pago', ESTORNADO: 'Estornado'
  };
  return nomes[status] || status;
}

function badgeStatus(status) {
  return `<span class="badge badge-${status.toLowerCase()}">${textoStatus(status)}</span>`;
}

function animarNumero(elemento, valorFinal, formatar = (n) => Math.round(n)) {
  const duracao = 600;
  const inicio = performance.now();

  function passo(agora) {
    const progresso = Math.min((agora - inicio) / duracao, 1);
    const suavizado = 1 - Math.pow(1 - progresso, 3);
    elemento.textContent = formatar(valorFinal * suavizado);
    if (progresso < 1) requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
}
