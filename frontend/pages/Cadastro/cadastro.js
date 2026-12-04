/**
 * GymTrack - Etapa 1 do Cadastro (Minimalista)
 * Cria as credenciais iniciais (Apple, Google ou E-mail + Senha forte)
 * e direciona para o fluxo pós-cadastro (onboarding/index.html?novo=true),
 * onde o usuário completa seu perfil e endereço conforme os DTOs do Backend.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.GymTrack) window.GymTrack.init();

  const providerOptions = document.getElementById('provider-options');
  const form = document.getElementById('form-cadastro');
  const btnShowEmail = document.getElementById('btn-show-email');
  const btnBackProviders = document.getElementById('btn-back-providers');
  const btnApple = document.getElementById('btn-cad-apple');
  const btnGoogle = document.getElementById('btn-cad-google');

  const emailInput = document.getElementById('cad-email');
  const senhaInput = document.getElementById('cad-senha');
  const confirmarInput = document.getElementById('cad-confirmar');
  const btnToggle = document.getElementById('btn-toggle-senha');
  const iconToggle = document.getElementById('icon-toggle-senha');
  const btnSubmit = document.getElementById('btn-submit-cad');
  const toast = document.getElementById('auth-toast');
  const toastMsg = document.getElementById('toast-message');

  const ruleLen = document.getElementById('rule-len');
  const ruleUpper = document.getElementById('rule-upper');
  const ruleLower = document.getElementById('rule-lower');
  const ruleNum = document.getElementById('rule-num');
  const ruleSpec = document.getElementById('rule-spec');

  function showToast(msg, tipo = 'success') {
    toastMsg.textContent = msg;
    toast.className = `auth-toast ${tipo} show`;
    setTimeout(() => toast.classList.remove('show'), 3400);
  }

  // Alternar entre Apple/Google e formulário de E-mail
  btnShowEmail.addEventListener('click', () => {
    providerOptions.style.display = 'none';
    form.classList.add('open');
    emailInput.focus();
  });

  btnBackProviders.addEventListener('click', () => {
    form.classList.remove('open');
    providerOptions.style.display = 'block';
  });

  // Mostrar / Ocultar senha
  btnToggle.addEventListener('click', () => {
    const isPass = senhaInput.type === 'password';
    senhaInput.type = isPass ? 'text' : 'password';
    confirmarInput.type = isPass ? 'text' : 'password';
    iconToggle.className = isPass ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  });

  // Validação em tempo real (SenhaValidator.java do Backend)
  function atualizarRegra(el, ok) {
    el.classList.toggle('ok', ok);
    const icon = el.querySelector('i');
    if (icon) icon.className = ok ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle';
  }

  function validarSenhaForte(val) {
    const hasLen = val.length >= 8 && val.length <= 72;
    const hasUpper = /[A-Z]/.test(val);
    const hasLower = /[a-z]/.test(val);
    const hasNum = /\d/.test(val);
    const hasSpec = /[^A-Za-z0-9]/.test(val);

    atualizarRegra(ruleLen, hasLen);
    atualizarRegra(ruleUpper, hasUpper);
    atualizarRegra(ruleLower, hasLower);
    atualizarRegra(ruleNum, hasNum);
    atualizarRegra(ruleSpec, hasSpec);

    return hasLen && hasUpper && hasLower && hasNum && hasSpec;
  }

  senhaInput.addEventListener('input', () => validarSenhaForte(senhaInput.value));

  // Cadastro via Apple ou Google -> vai para completar perfil
  function iniciarComProvedor(provedor) {
    const btn = provedor === 'Apple' ? btnApple : btnGoogle;
    btn.disabled = true;
    showToast(`Conectando com ${provedor}...`, 'success');

    const credenciais = {
      provedor: provedor.toLowerCase(),
      email: provedor === 'Apple' ? 'usuario.apple@icloud.com' : 'usuario.google@gmail.com',
      senha: null,
      criadoEm: new Date().toISOString()
    };
    sessionStorage.setItem('gymtrack_cadastro_pendente', JSON.stringify(credenciais));

    if (window.GymTrack) {
      window.GymTrack.setUsuario({
        email: credenciais.email,
        provedor: credenciais.provedor,
        onboardingConcluido: false,
        onboardingPendente: true
      });
    }

    setTimeout(() => {
      window.location.href = '../onboarding/index.html?novo=true';
    }, 600);
  }

  btnApple.addEventListener('click', () => iniciarComProvedor('Apple'));
  btnGoogle.addEventListener('click', () => iniciarComProvedor('Google'));

  // Cadastro via E-mail -> salva credenciais na sessão e segue para Completar Perfil
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const senha = senhaInput.value;
    const confirmar = confirmarInput.value;

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast('Informe um e-mail válido.', 'error');
      emailInput.focus();
      return;
    }

    if (!validarSenhaForte(senha)) {
      showToast('A senha precisa ter 8+ caracteres com maiúscula, minúscula, número e símbolo.', 'error');
      senhaInput.focus();
      return;
    }

    if (senha !== confirmar) {
      showToast('As senhas não coincidem.', 'error');
      confirmarInput.focus();
      return;
    }

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Continuando...';

    const credenciais = {
      provedor: 'email',
      email,
      senha,
      criadoEm: new Date().toISOString()
    };
    sessionStorage.setItem('gymtrack_cadastro_pendente', JSON.stringify(credenciais));

    if (window.GymTrack) {
      window.GymTrack.setUsuario({
        email,
        provedor: 'email',
        onboardingConcluido: false,
        onboardingPendente: true
      });
    }

    setTimeout(() => {
      window.location.href = '../onboarding/index.html?novo=true';
    }, 450);
  });

  // Modais de Privacidade e Termos
  const legalModal = document.getElementById('legal-modal');
  const legalTitle = document.getElementById('legal-modal-title');
  const legalBody = document.getElementById('legal-modal-body');

  function abrirLegal(tipo) {
    if (tipo === 'privacidade') {
      legalTitle.textContent = 'Política de Privacidade (LGPD)';
      legalBody.innerHTML = `
        <p>O GymTrack trata dados pessoais, antropométricos e de desempenho motor em conformidade com a <strong>Lei Geral de Proteção de Dados (Lei nº 13.709/2018)</strong>, incluindo a proteção específica a crianças e adolescentes (Art. 14).</p>
        <p><strong>Finalidade:</strong> Os dados são utilizados exclusivamente para avaliação e acompanhamento escolar de aptidão física seguindo o protocolo PROESP-Br.</p>
        <p><strong>Direitos do titular:</strong> Estudantes, responsáveis legais e docentes podem solicitar acesso, correção ou exclusão definitiva de seus dados a qualquer momento.</p>
      `;
    } else {
      legalTitle.textContent = 'Termos de Uso';
      legalBody.innerHTML = `
        <p>Ao criar uma conta no GymTrack, você concorda em utilizar a plataforma exclusivamente para fins educacionais e de acompanhamento esportivo escolar.</p>
        <p>Professores e instituições são responsáveis por obter a anuência dos responsáveis legais antes de registrar avaliações físicas de menores de idade.</p>
        <p>As classificações seguem as referências do Projeto Esporte Brasil (PROESP-Br) e não substituem avaliação médica clínica.</p>
      `;
    }
    legalModal.classList.add('open');
  }

  function fecharLegal() {
    legalModal.classList.remove('open');
  }

  document.getElementById('btn-open-privacidade').addEventListener('click', () => abrirLegal('privacidade'));
  document.getElementById('btn-open-termos').addEventListener('click', () => abrirLegal('termos'));
  document.getElementById('btn-close-legal').addEventListener('click', fecharLegal);
  document.getElementById('btn-ok-legal').addEventListener('click', fecharLegal);
  legalModal.addEventListener('click', (e) => {
    if (e.target === legalModal) fecharLegal();
  });
});
