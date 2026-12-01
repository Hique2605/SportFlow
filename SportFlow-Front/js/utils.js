function paraData(textoData) {
  return new Date(textoData + 'T00:00');
}

function formatarHora(textoHora) {
  return textoHora ? textoHora.slice(0, 5) : '';
}

function formatarDinheiro(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function iniciais(nome) {
  return nome
    .split(' ')
    .filter(p => p.length > 0)
    .slice(0, 2)
    .map(p => p[0])
    .join('')
    .toUpperCase();
}

function escaparHtml(texto) {
  const div = document.createElement('div');
  div.textContent = texto ?? '';
  return div.innerHTML;
}

function botaoCarregando(botao, carregando, textoNormal) {
  botao.disabled = carregando;
  botao.classList.toggle('carregando', carregando);
  botao.textContent = carregando ? 'Aguarde...' : textoNormal;
}

const DIAS_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

const ORDEM_DIAS = [1, 2, 3, 4, 5, 6, 0];

function emMinutos(textoHora) {
  const [h, m] = textoHora.split(':').map(Number);
  return h * 60 + m;
}

function parametroDaUrl(nome) {
  return new URLSearchParams(window.location.search).get(nome);
}

function mostrarAlerta(mensagem, tipo = 'erro', seletor = '#alerta') {
  const alerta = document.querySelector(seletor);
  alerta.className = `alerta alerta-${tipo}`;
  alerta.textContent = mensagem;
  alerta.hidden = false;
}

function esconderAlerta(seletor = '#alerta') {
  document.querySelector(seletor).hidden = true;
}
