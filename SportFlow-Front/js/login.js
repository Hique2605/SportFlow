if (estaLogado()) {
  window.location.href = 'home.html';
}

const form        = document.querySelector('#form-login');
const campoEmail  = document.querySelector('#email');
const campoSenha  = document.querySelector('#senha');
const botaoEntrar = document.querySelector('#btn-entrar');
const alerta      = document.querySelector('#alerta');

function mostrarErro(mensagem) {
  alerta.textContent = mensagem;
  alerta.hidden = false;
}

form.addEventListener('submit', async (evento) => {

  evento.preventDefault();

  alerta.hidden = true;

  const email = campoEmail.value.trim();
  const senha = campoSenha.value;

  if (email === '' || senha === '') {
    mostrarErro('Preencha o e-mail (ou usuário) e a senha.');
    return;
  }

  botaoCarregando(botaoEntrar, true, 'Entrar');

  try {
    const resposta = await api('/auth/login', {
      method: 'POST',
      body: { email, password: senha }
    });

    salvarToken(resposta.token);
    window.location.href = 'home.html';

  } catch (erro) {
    if (erro instanceof TypeError) {
      mostrarErro(`Não foi possível conectar ao servidor. O backend está rodando em ${API_URL}?`);
    } else {
      mostrarErro(erro.message);
    }
    botaoCarregando(botaoEntrar, false, 'Entrar');
  }
});
