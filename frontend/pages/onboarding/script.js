/**
 * GymTrack - Onboarding Minimalista Pós-Cadastro
 * Coleta em etapas curtas os campos exigidos pelos DTOs do Backend Spring Boot:
 *   - EnderecoCreateRequest (POST /endereco)
 *   - AlunoCreateRequest (POST /aluno)
 *   - ProfessorCreateRequest (POST /professor)
 *   - InstituicaoCreateRequest (POST /instituicao)
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.GymTrack) window.GymTrack.init();

  const MAPA_ESTADOS = {
    AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia',
    CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás',
    MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais',
    PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí',
    RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul',
    RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo',
    SE: 'Sergipe', TO: 'Tocantins'
  };

  const params = new URLSearchParams(window.location.search);
  const isNovo = params.get('novo') === 'true';
  const isForcar = params.get('forcar') === 'true';
  const tipoParam = params.get('tipo');

  const usuario = (window.GymTrack && window.GymTrack.getUsuario()) || JSON.parse(localStorage.getItem('gymtrack_usuario') || 'null');
  const cadastroPendente = JSON.parse(sessionStorage.getItem('gymtrack_cadastro_pendente') || 'null');

  if (usuario && usuario.onboardingConcluido && !isNovo && !isForcar) {
    window.location.replace(usuario.tipo === 'aluno' ? '../AlunoPortal/portal-aluno.html' : '../Dashboard/Dashboard.html');
    return;
  }

  let selectedRole = (tipoParam && ['professor', 'aluno', 'instituicao'].includes(tipoParam))
    ? tipoParam
    : (usuario && usuario.tipo === 'aluno' ? 'aluno' : 'professor');
  let currentStep = 1;

  // Navegação e feedback
  const btnPrev = document.getElementById('btn-onb-voltar');
  const btnNext = document.getElementById('btn-onb-avancar');
  const btnSkip = document.getElementById('btn-skip');
  const footerBar = document.getElementById('onb-footer');
  const progressContainer = document.getElementById('progress-container');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const toastEl = document.getElementById('onb-toast');
  const toastMsg = document.getElementById('onb-toast-msg');

  const metaStep1 = document.getElementById('meta-step-1');
  const metaStep2 = document.getElementById('meta-step-2');
  const metaStep4 = document.getElementById('meta-step-4');

  function showToast(msg, tipo = 'error') {
    toastMsg.textContent = msg;
    toastEl.className = `onb-toast ${tipo} show`;
    setTimeout(() => toastEl.classList.remove('show'), 3200);
  }

  // Cards Passo 1
  const roleOptions = document.querySelectorAll('.role-option');
  roleOptions.forEach(opt => {
    opt.classList.toggle('selected', opt.dataset.role === selectedRole);
    opt.addEventListener('click', () => {
      selectedRole = opt.dataset.role;
      roleOptions.forEach(o => o.classList.toggle('selected', o.dataset.role === selectedRole));
      configurarCamposPasso2();
      atualizarProgresso();
    });
  });

  // Campos Passo 2
  const step2Title = document.getElementById('step2-title');
  const step2Subtitle = document.getElementById('step2-subtitle');
  const labelNome = document.getElementById('label-onb-nome');
  const inputNome = document.getElementById('onb-nome');
  const inputCpf = document.getElementById('onb-cpf');
  const inputNasc = document.getElementById('onb-nascimento');
  const selectSexo = document.getElementById('onb-sexo');
  const inputTel = document.getElementById('onb-telefone');
  const selectRede = document.getElementById('onb-rede');
  const inputTelInst = document.getElementById('onb-telefone-inst');
  const inputResp = document.getElementById('onb-responsavel');

  const rowPf1 = document.getElementById('row-pf-1');
  const rowPf2 = document.getElementById('row-pf-2');
  const rowInst1 = document.getElementById('row-inst-1');
  const rowInst2 = document.getElementById('row-inst-2');

  // Campos Passo 3
  const selectProfInst = document.getElementById('onb-prof-instituicao');
  const wrapProfNovaInst = document.getElementById('wrap-prof-nova-inst');
  const inputProfNovaInst = document.getElementById('onb-prof-nova-inst');
  const inputProfCref = document.getElementById('onb-prof-cref');
  const selectAlunoInst = document.getElementById('onb-aluno-instituicao');
  const wrapAlunoNovaInst = document.getElementById('wrap-aluno-nova-inst');
  const inputAlunoNovaInst = document.getElementById('onb-aluno-nova-inst');
  const selectAlunoProf = document.getElementById('onb-aluno-professor');
  const inputAlunoMat = document.getElementById('onb-aluno-matricula');
  const inputAlunoTurma = document.getElementById('onb-aluno-turma');
  const selectAlunoTurno = document.getElementById('onb-aluno-turno');

  // Campos Passo 4 (Endereço)
  const inputCep = document.getElementById('onb-cep');
  const selectUf = document.getElementById('onb-uf');
  const inputEstado = document.getElementById('onb-estado');
  const inputCidade = document.getElementById('onb-cidade');
  const inputBairro = document.getElementById('onb-bairro');
  const inputRua = document.getElementById('onb-rua');
  const inputNumero = document.getElementById('onb-numero');
  const inputComplemento = document.getElementById('onb-complemento');

  function sincronizarCampoNovaInst(sel, wrap) {
    if (!sel || !wrap) return;
    wrap.classList.toggle('field-hidden', sel.value !== '__nova__');
  }

  // Popular selects escolares (suporta banco 100% zerado criando nova instituição)
  function carregarSelects() {
    if (!window.GymTrack) return;
    const instituicoes = window.GymTrack.getInstituicoes();
    const professores = window.GymTrack.getProfessores();

    [
      [selectProfInst, wrapProfNovaInst],
      [selectAlunoInst, wrapAlunoNovaInst]
    ].forEach(([sel, wrap]) => {
      if (!sel) return;
      sel.innerHTML = '<option value="">Selecione a instituição</option>';
      instituicoes.forEach((inst, idx) => {
        const opt = document.createElement('option');
        opt.value = inst.id;
        opt.dataset.numericId = String(idx + 1);
        opt.dataset.nome = inst.nome;
        opt.textContent = inst.nome;
        sel.appendChild(opt);
      });
      const optNova = document.createElement('option');
      optNova.value = '__nova__';
      optNova.textContent = '+ Cadastrar nova instituição';
      sel.appendChild(optNova);

      if (instituicoes.length === 0) {
        sel.value = '__nova__';
      } else if (instituicoes.length === 1) {
        sel.selectedIndex = 1;
      }
      sincronizarCampoNovaInst(sel, wrap);
      sel.addEventListener('change', () => sincronizarCampoNovaInst(sel, wrap));
    });

    if (selectAlunoProf) {
      selectAlunoProf.innerHTML = professores.length === 0
        ? '<option value="">Nenhum professor cadastrado</option>'
        : '<option value="">Selecione</option>';
      professores.forEach((prof, idx) => {
        const opt = document.createElement('option');
        opt.value = prof.id;
        opt.dataset.numericId = String(idx + 1);
        opt.dataset.nome = prof.nome;
        opt.textContent = prof.nome;
        selectAlunoProf.appendChild(opt);
      });
      if (professores.length === 1) selectAlunoProf.selectedIndex = 1;
    }
  }

  carregarSelects();

  function configurarCamposPasso2() {
    const isInst = selectedRole === 'instituicao';
    rowPf1.classList.toggle('field-hidden', isInst);
    rowPf2.classList.toggle('field-hidden', isInst);
    rowInst1.classList.toggle('field-hidden', !isInst);
    rowInst2.classList.toggle('field-hidden', !isInst);

    if (isInst) {
      step2Title.textContent = 'Dados da instituição';
      step2Subtitle.textContent = 'Informações básicas da escola.';
      labelNome.textContent = 'Nome da instituição';
      inputNome.placeholder = 'Ex: IFAL Campus Palmeira dos Índios';
    } else {
      step2Title.textContent = 'Seus dados';
      step2Subtitle.textContent = 'Informações básicas para identificação.';
      labelNome.textContent = 'Nome completo';
      inputNome.placeholder = selectedRole === 'professor' ? 'Ex: Marcos André' : 'Ex: Gabriel Torres';
    }
  }

  // Máscaras
  function aplicarMascaraTelefone(input) {
    input.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '').substring(0, 11);
      if (v.length > 6) v = v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
      else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
      e.target.value = v;
    });
  }

  aplicarMascaraTelefone(inputTel);
  aplicarMascaraTelefone(inputTelInst);

  inputCpf.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 11);
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;
  });

  // CEP + autopreenchimento ViaCEP (silencioso se offline)
  inputCep.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 8);
    e.target.value = v.length > 5 ? v.replace(/^(\d{5})(\d{0,3})/, '$1-$2') : v;

    if (v.length === 8 && navigator.onLine) {
      fetch(`https://viacep.com.br/ws/${v}/json/`)
        .then(r => r.json())
        .then(data => {
          if (!data || data.erro) return;
          if (data.uf) {
            selectUf.value = data.uf;
            inputEstado.value = MAPA_ESTADOS[data.uf] || '';
          }
          if (data.localidade) inputCidade.value = data.localidade;
          if (data.bairro) inputBairro.value = data.bairro;
          if (data.logradouro) inputRua.value = data.logradouro;
          inputNumero.focus();
        })
        .catch(() => {});
    }
  });

  selectUf.addEventListener('change', () => {
    inputEstado.value = MAPA_ESTADOS[selectUf.value] || '';
  });

  // Pular
  if (btnSkip) {
    btnSkip.addEventListener('click', (e) => {
      e.preventDefault();
      const u = (window.GymTrack && window.GymTrack.getUsuario()) || {};
      u.onboardingConcluido = true;
      u.onboardingPendente = false;
      if (window.GymTrack) window.GymTrack.setUsuario(u);
      window.location.href = selectedRole === 'aluno' ? '../AlunoPortal/portal-aluno.html' : '../Dashboard/Dashboard.html';
    });
  }

  function getTelefoneAtivo() {
    return selectedRole === 'instituicao' ? inputTelInst : inputTel;
  }

  function validarPassoAtual() {
    if (currentStep === 2) {
      const nome = inputNome.value.trim();
      const telEl = getTelefoneAtivo();
      const telLimpo = telEl.value.replace(/\D/g, '');

      if (!nome) {
        showToast('Informe o nome.');
        inputNome.focus();
        return false;
      }

      if (selectedRole !== 'instituicao') {
        const cpfLimpo = inputCpf.value.replace(/\D/g, '');
        if (!cpfLimpo || (window.GymTrack && !window.GymTrack.validarCPF(cpfLimpo))) {
          showToast('Informe um CPF válido.');
          inputCpf.focus();
          return false;
        }
        if (!inputNasc.value) {
          showToast('Informe a data de nascimento.');
          inputNasc.focus();
          return false;
        }
        if (!selectSexo.value) {
          showToast('Selecione o sexo biológico.');
          selectSexo.focus();
          return false;
        }
      }

      if (telLimpo.length !== 11 || telLimpo.charAt(2) !== '9') {
        showToast('Informe um celular válido com DDD e 9 dígitos.');
        telEl.focus();
        return false;
      }
    }

    if (currentStep === 3) {
      if (selectedRole === 'professor') {
        if (!selectProfInst.value) {
          showToast('Selecione ou cadastre uma instituição.');
          selectProfInst.focus();
          return false;
        }
        if (selectProfInst.value === '__nova__' && !inputProfNovaInst.value.trim()) {
          showToast('Informe o nome da instituição.');
          inputProfNovaInst.focus();
          return false;
        }
      }
      if (selectedRole === 'aluno') {
        if (!selectAlunoInst.value) {
          showToast('Selecione ou cadastre sua instituição.');
          selectAlunoInst.focus();
          return false;
        }
        if (selectAlunoInst.value === '__nova__' && !inputAlunoNovaInst.value.trim()) {
          showToast('Informe o nome da sua instituição.');
          inputAlunoNovaInst.focus();
          return false;
        }
        if (!inputAlunoMat.value.trim()) {
          showToast('Informe a matrícula.');
          inputAlunoMat.focus();
          return false;
        }
        if (!inputAlunoTurma.value.trim()) {
          showToast('Informe a turma.');
          inputAlunoTurma.focus();
          return false;
        }
      }
    }

    if (currentStep === 4) {
      const cepLimpo = inputCep.value.replace(/\D/g, '');
      const num = parseInt(inputNumero.value, 10);
      if (cepLimpo.length !== 8) {
        showToast('Informe um CEP válido com 8 dígitos.');
        inputCep.focus();
        return false;
      }
      if (!selectUf.value || !inputCidade.value.trim() || !inputBairro.value.trim() || !inputRua.value.trim() || isNaN(num) || num <= 0 || !inputComplemento.value.trim()) {
        showToast('Preencha todos os campos de endereço.');
        return false;
      }
    }

    return true;
  }

  function atualizarProgresso() {
    const totalVisivel = selectedRole === 'instituicao' ? 3 : 4;
    const passoVisivel = (selectedRole === 'instituicao' && currentStep === 4) ? 3 : currentStep;

    if (metaStep1) metaStep1.textContent = `1 de ${totalVisivel}`;
    if (metaStep2) metaStep2.textContent = `2 de ${totalVisivel}`;
    if (metaStep4) metaStep4.textContent = `${totalVisivel} de ${totalVisivel}`;

    if (currentStep <= 4) {
      progressBarFill.style.width = `${Math.round((passoVisivel / totalVisivel) * 100)}%`;
    }
  }

  function renderizarPasso() {
    document.querySelectorAll('.step-panel').forEach(p => (p.style.display = 'none'));

    btnPrev.style.visibility = currentStep === 1 ? 'hidden' : 'visible';
    atualizarProgresso();

    if (currentStep === 4) {
      btnNext.innerHTML = `<span>Finalizar</span> <i class="fa-solid fa-check"></i>`;
    } else if (currentStep === 5) {
      footerBar.style.display = 'none';
      progressContainer.style.display = 'none';
      if (btnSkip) btnSkip.style.display = 'none';
      salvarPerfilCompleto();
    } else {
      btnNext.innerHTML = `<span>Continuar</span> <i class="fa-solid fa-arrow-right"></i>`;
    }

    switch (currentStep) {
      case 1:
        document.getElementById('step-1-role').style.display = 'block';
        break;
      case 2:
        configurarCamposPasso2();
        document.getElementById('step-2-personal').style.display = 'block';
        break;
      case 3:
        document.getElementById(selectedRole === 'professor' ? 'step-3-professor' : 'step-3-aluno').style.display = 'block';
        break;
      case 4:
        document.getElementById('step-4-endereco').style.display = 'block';
        break;
      case 5:
        document.getElementById('step-5-success').style.display = 'block';
        break;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  btnNext.addEventListener('click', () => {
    if (!validarPassoAtual()) return;
    if (currentStep === 2 && selectedRole === 'instituicao') {
      currentStep = 4;
    } else if (currentStep < 5) {
      currentStep++;
    }
    renderizarPasso();
  });

  btnPrev.addEventListener('click', () => {
    if (currentStep === 4 && selectedRole === 'instituicao') {
      currentStep = 2;
    } else if (currentStep > 1) {
      currentStep--;
    }
    renderizarPasso();
  });

  function salvarPerfilCompleto() {
    const email = (cadastroPendente && cadastroPendente.email) || (usuario && usuario.email) || 'usuario@ifal.edu.br';
    const senha = (cadastroPendente && cadastroPendente.senha) || null;

    const nome = inputNome.value.trim();
    const cpfRaw = inputCpf.value.trim();
    const cpfLimpo = cpfRaw.replace(/\D/g, '');
    const dataNascimento = inputNasc.value;
    const sexo = selectSexo.value || 'MASCULINO';
    const sexoAbrev = sexo === 'FEMININO' ? 'F' : 'M';
    const telRaw = getTelefoneAtivo().value.trim();
    const telLimpo = telRaw.replace(/\D/g, '');

    const cepLimpo = inputCep.value.replace(/\D/g, '');
    const uf = selectUf.value;
    const estado = inputEstado.value || MAPA_ESTADOS[uf] || '';
    const cidade = inputCidade.value.trim();
    const bairro = inputBairro.value.trim();
    const rua = inputRua.value.trim();
    const numeroCasa = parseInt(inputNumero.value, 10);
    const complemento = inputComplemento.value.trim();

    // Contrato: EnderecoCreateRequest (POST /endereco)
    const enderecoPayload = { rua, bairro, complemento, cidade, estado, numeroCasa, cep: cepLimpo, uf };

    let contaPayload = null;
    let destino = '../Dashboard/Dashboard.html';
    let labelBotao = 'Entrar no GymTrack';

    if (selectedRole === 'aluno') {
      let instIdLocal = selectAlunoInst.value;
      let instNome = '';
      let instNumericId = null;

      if (instIdLocal === '__nova__') {
        instNome = inputAlunoNovaInst.value.trim();
        if (window.GymTrack && instNome) {
          const criada = window.GymTrack.saveInstituicao({
            nome: instNome,
            rede: 'Pública',
            cidade,
            estado: uf,
            endereco: enderecoPayload
          });
          instIdLocal = criada && criada.instituicao ? criada.instituicao.id : '';
          instNumericId = window.GymTrack.getInstituicoes().length;
        }
      } else {
        const instOpt = selectAlunoInst.options[selectAlunoInst.selectedIndex];
        instNome = instOpt && instOpt.dataset.nome ? instOpt.dataset.nome : '';
        instNumericId = instOpt && instOpt.dataset.numericId ? Number(instOpt.dataset.numericId) : null;
      }

      const profOpt = selectAlunoProf.options[selectAlunoProf.selectedIndex];
      const profNome = profOpt && profOpt.dataset.nome ? profOpt.dataset.nome : '';

      contaPayload = {
        nome,
        matricula: inputAlunoMat.value.trim(),
        dataNascimento,
        sexo,
        turma: inputAlunoTurma.value.trim(),
        turno: selectAlunoTurno.value,
        observacoes: null,
        email,
        senha,
        telefone: telLimpo,
        cpf: cpfLimpo,
        endereco: enderecoPayload,
        professorId: profOpt && profOpt.dataset.numericId ? Number(profOpt.dataset.numericId) : null,
        instituicaoId: instNumericId
      };

      const nasc = new Date(dataNascimento);
      const hoje = new Date();
      let idade = hoje.getFullYear() - nasc.getFullYear();
      const m = hoje.getMonth() - nasc.getMonth();
      if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;

      if (window.GymTrack) {
        window.GymTrack.saveAluno({
          nome,
          cpf: cpfRaw,
          matricula: inputAlunoMat.value.trim(),
          dataNascimento,
          idade,
          sexo: sexoAbrev,
          instituicaoId: instIdLocal,
          escola: instNome,
          professorId: selectAlunoProf.value,
          professorNome: profNome,
          turma: inputAlunoTurma.value.trim(),
          turno: selectAlunoTurno.value,
          telefone: telRaw,
          email,
          endereco: enderecoPayload,
          status: 'Ativo',
          consentimentoLgpd: true,
          dataConsentimentoLgpd: new Date().toISOString().split('T')[0]
        });
        window.GymTrack.setUsuario({
          nome,
          papel: `Estudante (${inputAlunoTurma.value.trim()}${instNome ? ` • ${instNome}` : ''})`,
          email,
          escola: instNome,
          cidade,
          estado: uf,
          tipo: 'aluno',
          autenticado: true,
          onboardingConcluido: true,
          onboardingPendente: false
        });
      }

      destino = '../AlunoPortal/portal-aluno.html';
      labelBotao = 'Abrir Portal do Estudante';
    } else if (selectedRole === 'professor') {
      let instIdLocal = selectProfInst.value;
      let instNome = '';
      let instNumericId = null;

      if (instIdLocal === '__nova__') {
        instNome = inputProfNovaInst.value.trim();
        if (window.GymTrack && instNome) {
          const criada = window.GymTrack.saveInstituicao({
            nome: instNome,
            rede: 'Pública',
            responsavel: nome,
            telefone: telRaw,
            email,
            cidade,
            estado: uf,
            endereco: enderecoPayload
          });
          instIdLocal = criada && criada.instituicao ? criada.instituicao.id : '';
          instNumericId = window.GymTrack.getInstituicoes().length;
        }
      } else {
        const instOpt = selectProfInst.options[selectProfInst.selectedIndex];
        instNome = instOpt && instOpt.dataset.nome ? instOpt.dataset.nome : '';
        instNumericId = instOpt && instOpt.dataset.numericId ? Number(instOpt.dataset.numericId) : null;
      }

      contaPayload = {
        nome,
        cref: inputProfCref.value.trim() || null,
        dataNascimento,
        sexo,
        cpf: cpfLimpo,
        telefone: telLimpo,
        email,
        senha,
        endereco: enderecoPayload,
        instituicaoId: instNumericId
      };

      if (window.GymTrack) {
        window.GymTrack.saveProfessor({
          nome,
          cref: inputProfCref.value.trim(),
          cpf: cpfRaw,
          dataNascimento,
          sexo: sexoAbrev,
          email,
          telefone: telRaw,
          instituicaoId: instIdLocal,
          instituicaoNome: instNome,
          endereco: enderecoPayload
        });
        window.GymTrack.setUsuario({
          nome,
          papel: `Professor${instNome ? ` • ${instNome}` : ''}`,
          email,
          escola: instNome,
          cidade,
          estado: uf,
          cref: inputProfCref.value.trim(),
          tipo: 'professor',
          autenticado: true,
          onboardingConcluido: true,
          onboardingPendente: false
        });
      }
    } else {
      contaPayload = {
        nome,
        rede: selectRede.value,
        responsavel: inputResp.value.trim() || null,
        endereco: enderecoPayload,
        telefone: telLimpo,
        email,
        senha
      };

      if (window.GymTrack) {
        window.GymTrack.saveInstituicao({
          nome,
          rede: selectRede.value,
          responsavel: inputResp.value.trim(),
          telefone: telRaw,
          email,
          cidade,
          estado: uf,
          endereco: enderecoPayload
        });
        window.GymTrack.setUsuario({
          nome,
          papel: `Instituição (${selectRede.value})`,
          email,
          escola: nome,
          cidade,
          estado: uf,
          tipo: 'professor',
          autenticado: true,
          onboardingConcluido: true,
          onboardingPendente: false
        });
      }
    }

    window.__GYMTRACK_ULTIMO_CADASTRO__ = {
      perfil: selectedRole,
      enderecoPayload,
      contaPayload
    };
    sessionStorage.removeItem('gymtrack_cadastro_pendente');

    const ctaBtn = document.getElementById('btn-cta-final');
    const ctaLabel = document.getElementById('btn-cta-final-label');
    if (ctaBtn) ctaBtn.href = destino;
    if (ctaLabel) ctaLabel.textContent = labelBotao;
  }

  configurarCamposPasso2();
  renderizarPasso();
});
