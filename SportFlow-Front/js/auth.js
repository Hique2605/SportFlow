const CHAVE_TOKEN = 'sportflow_token';


function salvarToken(token) {
  localStorage.setItem(CHAVE_TOKEN, token);
}

function pegarToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

function sair() {
  localStorage.removeItem(CHAVE_TOKEN);
  window.location.href = 'index.html';
}


function lerDadosDoToken(token) {
  try {
    const payloadBase64 = token.split('.')[1];
    const base64 = payloadBase64
      .replace(/-/g, '+')
      .replace(/_/g, '/');
    const textoJson = atob(base64);
    return JSON.parse(textoJson);
  } catch (erro) {
    return null;
  }
}

function tokenExpirado(dados) {
  return dados.exp * 1000 < Date.now();
}


function exigirLogin() {
  const token = pegarToken();

  if (!token) {
    window.location.href = 'index.html';
    return null;
  }

  const dados = lerDadosDoToken(token);

  if (!dados || tokenExpirado(dados)) {
    sair();
    return null;
  }

  return dados;
}

function estaLogado() {
  const token = pegarToken();
  if (!token) return false;

  const dados = lerDadosDoToken(token);
  return dados !== null && !tokenExpirado(dados);
}
