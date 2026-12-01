if (estaLogado()) {
  window.location.href = 'home.html';
}

const form           = document.querySelector('#form-cadastro');
const campoNome      = document.querySelector('#nome');
const campoEmail     = document.querySelector('#email');
const campoSenha     = document.querySelector('#senha');
const campoConfirmar = document.querySelector('#confirmar-senha');
const botao          = document.querySelector('#btn-cadastrar');


function erroNoCampo(campo, mensagem) {
  const caixa = campo.closest('.campo');
  caixa.classList.add('invalido');
  caixa.querySelector('.erro-campo').textContent = mensagem;
}

function limparErros() {
  document.querySelectorAll('.campo').forEach(caixa => {
    caixa.classList.remove('invalido');
    caixa.querySelector('.erro-campo').textContent = '';
  });
  esconderAlerta();
}

[campoNome, campoEmail, campoSenha, campoConfirmar].forEach(campo => {
  campo.addEventListener('input', () => {
    campo.closest('.campo').classList.remove('invalido');
  });
});


function validar(nome, email, senha, confirmar) {
  let valido = true;

  if (nome === '') {
    erroNoCampo(campoNome, 'Informe seu nome.');
    valido = false;
  }

  const formatoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === '') {
    erroNoCampo(campoEmail, 'Informe seu e-mail.');
    valido = false;
  } else if (!formatoEmail.test(email)) {
    erroNoCampo(campoEmail, 'E-mail inválido.');
    valido = false;
  }

  if (senha.length < 8) {
    erroNoCampo(campoSenha, 'A senha precisa ter pelo menos 8 caracteres.');
    valido = false;
  }

  if (confirmar !== senha) {
    erroNoCampo(campoConfirmar, 'As senhas não são iguais.');
    valido = false;
  }

  return valido;
}


form.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  limparErros();

  const nome      = campoNome.value.trim();
  const email     = campoEmail.value.trim();
  const senha     = campoSenha.value;
  const confirmar = campoConfirmar.value;

  if (!validar(nome, email, senha, confirmar)) {
    return;
  }

  botaoCarregando(botao, true, 'Criar conta');

  try {
    await api('/auth/register', {
      method: 'POST',
      body: { name: nome, email: email, password: senha }
    });

    const resposta = await api('/auth/login', {
      method: 'POST',
      body: { email: email, password: senha }
    });

    salvarToken(resposta.token);
    window.location.href = 'home.html';

  } catch (erro) {
    if (erro instanceof TypeError) {
      mostrarAlerta(`Não foi possível conectar ao servidor. O backend está rodando em ${API_URL}?`);
    } else if (erro.message.includes('E-mail já cadastrado')) {
      erroNoCampo(campoEmail, 'Este e-mail já tem uma conta. Tente entrar.');
    } else {
      mostrarAlerta(erro.message);
    }
    botaoCarregando(botao, false, 'Criar conta');
  }
});
