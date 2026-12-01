async function api(caminho, opcoes = {}) {

  const headers = { 'Content-Type': 'application/json' };

  const token = pegarToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const resposta = await fetch(API_URL + caminho, {
    method: opcoes.method || 'GET',
    headers: headers,
    body: opcoes.body ? JSON.stringify(opcoes.body) : undefined
  });

  const texto = await resposta.text();
  const dados = texto ? JSON.parse(texto) : null;

  if (resposta.status === 401 && !caminho.startsWith('/auth/')) {
    sair();
    throw new Error('Sua sessão expirou. Entre novamente.');
  }

  if (!resposta.ok) {
    const mensagem = dados?.detail || `Erro ${resposta.status} ao chamar a API.`;
    throw new Error(mensagem);
  }

  return dados;
}
