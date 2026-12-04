/**
 * GymTrack - Fluxo Pós-Cadastro (Completar Perfil)
 * Coleta em etapas leves os atributos exigidos pelos DTOs do Backend Spring Boot:
 *   - POST /endereco    -> EnderecoCreateRequest
 *   - POST /aluno       -> AlunoCreateRequest
 *   - POST /professor   -> ProfessorCreateRequest
 *   - POST /instituicao -> InstituicaoCreateRequest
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
  let currentStep = 1; // 1: Perfil, 2: Dados, 3: Vínculo (pula se instituição), 4: Endereço, 5: Sucesso

  // Elementos de navegação
  const btnPrev = document.getElementById('btn-onb-voltar');
  const btnNext = document.getElementById('btn-onb-avancar');
  const btnSkip = document.getElementById('btn-skip');
  const footerBar = document.getElementById('onb-footer');
  const progressContainer = document.getElementById('progress-container');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const stepIndicatorText = document.getElementById('step-indicator-text');
  const stepPercentageText = document.getElementById('step-percentage-text');

  // Cards Passo 1
  const roleCards = document.querySelectorAll('.role-card-item');
  roleCards.forEach(card => {
    card.classList.toggle('selected', card.dataset.role === selectedRole);
    card.addEventListener('click', () => {
      selectedRole = card.dataset.role;
      roleCards.forEach(c => c.classList.toggle('selected', c.dataset.role === selectedRole));
      configurarCamposPasso2();
    });
  });

  // Campos Passo 2
  const step2Title = document.getElementById('step2-title');
  const step2Subtitle = document.getElementById('step2-subtitle');
  const labelOnbNome = document.getElementById('label-onb-nome');
  const inputNome = document.getElementById('onb-nome');
  const inputCpf = document.getElementById('onb-cpf');
  const inputNasc = document.getElementById('onb-nascimento');
  const selectSexo = document.getElementById('onb-sexo');
  const selectRede = document.getElementById('onb-rede');
  const inputResponsavel = document.getElementById('onb-responsavel');
  const inputTelefone = document.getElementById('onb-telefone');

  const wrapCpf = document.getElementById('wrap-onb-cpf');
  const wrapNasc = document.getElementById('wrap-onb-nascimento');
  const wrapSexo = document.getElementById('wrap-onb-sexo');
  const wrapRede = document.getElementById('wrap-onb-rede');
  const wrapResp = document.getElementById('wrap-onb-responsavel');

  // Campos Passo 3
  const selectProfInst = document.getElementById('onb-prof-instituicao');
  const inputProfCref = document.getElementById('onb-prof-cref');
  const selectAlunoInst = document.getElementById('onb-aluno-instituicao');
  const selectAlunoProf = document.getElementById('onb-aluno-professor');
  const inputAlunoMat = document.getElementById('onb-aluno-matricula');
  const inputAlunoTurma = document.getElementById('onb-aluno-turma');
  const selectAlunoTurno = document.getElementById('onb-aluno-turno');
  const inputAlunoObs = document.getElementById('onb-aluno-obs');

  // Campos Passo 4 (Endereço)
  const inputCep = document.getElementById('onb-cep');
  const selectUf = document.getElementById('onb-uf');
  const inputEstado = document.getElementById('onb-estado');
  const inputCidade = document.getElementById('onb-cidade');
  const inputRua = document.getElementById('onb-rua');
  const inputBairro = document.getElementById('onb-bairro');
  const inputNumero = document.getElementById('onb-numero');
  const inputComplemento = document.getElementById('onb-complemento');

  // Popular selects de Instituições e Professores
  function carregarSelectsEscolares() {
    if (!window.GymTrack) return;
    const instituicoes = window.GymTrack.getInstituicoes();
    const professores = window.GymTrack.getProfessores();

    [selectProfInst, selectAlunoInst].forEach(sel => {
      if (!sel) return;
      sel.innerHTML = '<option value="">Selecione a instituição...</option>';
      instituicoes.forEach((inst, idx) => {
        const opt = document.createElement('option');
        opt.value = inst.id;
        opt.dataset.numericId = String(idx + 1);
        opt.dataset.nome = inst.nome;
        opt.textContent = `${inst.nome} (${inst.cidade || 'Palmeira dos Índios'} - ${inst.estado || 'AL'})`;
        sel.appendChild(opt);
      });
      if (instituicoes.length === 1) sel.selectedIndex = 1;
    });

    if (selectAlunoProf) {
      selectAlunoProf.innerHTML = '<option value="">Selecione o professor...</option>';
      professores.forEach((prof, idx) => {
        const opt = document.createElement('option');
        opt.value = prof.id;
        opt.dataset.numericId = String(idx + 1);
        opt.dataset.nome = prof.nome;
        opt.dataset.instId = prof.instituicaoId || '';
        opt.textContent = `${prof.nome}${prof.cref ? ` (CREF: ${prof.cref})` : ''}`;
        selectAlunoProf.appendChild(opt);
      });
      if (professores.length === 1) selectAlunoProf.selectedIndex = 1;
    }
  }

  carregarSelectsEscolares();

  function configurarCamposPasso2() {
    const isInst = selectedRole === 'instituicao';
    wrapCpf.classList.toggle('field-hidden', isInst);
    wrapNasc.classList.toggle('field-hidden', isInst);
    wrapSexo.classList.toggle('field-hidden', isInst);
    wrapRede.classList.toggle('field-hidden', !isInst);
    wrapResp.classList.toggle('field-hidden', !isInst);

    if (isInst) {
      step2Title.textContent = 'Dados da instituição';
      step2Subtitle.textContent = 'Informe os dados oficiais da escola ou campus.';
      labelOnbNome.textContent = 'Nome da instituição *';
      inputNome.placeholder = 'Ex: IFAL Campus Palmeira dos Índios';
    } else if (selectedRole === 'professor') {
      step2Title.textContent = 'Seus dados pessoais';
      step2Subtitle.textContent = 'Complete seu cadastro de professor avaliador.';
      labelOnbNome.textContent = 'Nome completo *';
      inputNome.placeholder = 'Ex: Prof. Marcos André';
    } else {
      step2Title.textContent = 'Seus dados pessoais';
      step2Subtitle.textContent = 'Usados nas referências por idade e sexo do PROESP-Br.';
      labelOnbNome.textContent = 'Nome completo *';
      inputNome.placeholder = 'Ex: Gabriel Torres de Lima';
    }
  }

  configurarCamposPasso2();

  // Máscaras
  inputCpf.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 11);
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;
  });

  inputTelefone.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 11);
    if (v.length > 6) v = v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
    else if (v.length > 2) v = v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
    e.target.value = v;
  });

  inputCep.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 8);
    if (v.length > 5) v = v.replace(/^(\d{5})(\d{0,3})/, '$1-$2');
    e.target.value = v;
  });

  selectUf.addEventListener('change', () => {
    inputEstado.value = MAPA_ESTADOS[selectUf.value] || '';
  });

  // Turmas dinâmicas do Professor
  const btnInserirTurma = document.getElementById('btn-inserir-turma');
  const inputSerie = document.getElementById('add-turma-serie');
  const inputTurma = document.getElementById('add-turma-nome');
  const selectTurno = document.getElementById('add-turma-turno');
  const turmasContainer = document.getElementById('turmas-badges-container');

  if (btnInserirTurma) {
    btnInserirTurma.addEventListener('click', () => {
      const s = inputSerie.value.trim();
      const t = inputTurma.value.trim();
      const turno = selectTurno.value;
      if (!s || !t) {
        alert('Informe a série e o nome da turma.');
        return;
      }
      const chip = document.createElement('div');
      chip.className = 'turma-badge-chip';
      chip.innerHTML = `<span>${s} ${t} (${turno})</span><span class="btn-remove-chip" onclick="removerChipTurma(this)">&times;</span>`;
      turmasContainer.appendChild(chip);
      inputSerie.value = '';
      inputTurma.value = '';
      inputSerie.focus();
    });
  }

  window.removerChipTurma = function(el) {
    el.parentElement.remove();
  };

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

  // Validação por passo
  function validarPassoAtual() {
    if (currentStep === 2) {
      const nome = inputNome.value.trim();
      const telLimpo = inputTelefone.value.replace(/\D/g, '');
      if (!nome) {
        alert('Informe o nome completo.');
        inputNome.focus();
        return false;
      }
      if (selectedRole !== 'instituicao') {
        const cpfLimpo = inputCpf.value.replace(/\D/g, '');
        if (!cpfLimpo || (window.GymTrack && !window.GymTrack.validarCPF(cpfLimpo))) {
          alert('Informe um CPF válido (11 dígitos).');
          inputCpf.focus();
          return false;
        }
        if (!inputNasc.value) {
          alert('Informe a data de nascimento.');
          inputNasc.focus();
          return false;
        }
        if (!selectSexo.value) {
          alert('Selecione o sexo biológico.');
          selectSexo.focus();
          return false;
        }
      }
      if (telLimpo.length !== 11 || telLimpo.charAt(2) !== '9') {
        alert('Informe um telefone celular válido com 11 dígitos e nono dígito (ex: (82) 99123-4567).');
        inputTelefone.focus();
        return false;
      }
    }

    if (currentStep === 3) {
      if (selectedRole === 'professor' && !selectProfInst.value) {
        alert('Selecione a instituição de ensino.');
        selectProfInst.focus();
        return false;
      }
      if (selectedRole === 'aluno') {
        if (!selectAlunoInst.value) {
          alert('Selecione sua instituição de ensino.');
          selectAlunoInst.focus();
          return false;
        }
        if (!inputAlunoMat.value.trim()) {
          alert('Informe sua matrícula escolar.');
          inputAlunoMat.focus();
          return false;
        }
        if (!inputAlunoTurma.value.trim()) {
          alert('Informe sua turma/série.');
          inputAlunoTurma.focus();
          return false;
        }
      }
    }

    if (currentStep === 4) {
      const cepLimpo = inputCep.value.replace(/\D/g, '');
      const num = parseInt(inputNumero.value, 10);
      if (cepLimpo.length !== 8) {
        alert('Informe um CEP válido com 8 dígitos.');
        inputCep.focus();
        return false;
      }
      if (!selectUf.value || !inputCidade.value.trim() || !inputRua.value.trim() || !inputBairro.value.trim() || isNaN(num) || num <= 0 || !inputComplemento.value.trim()) {
        alert('Preencha todos os campos de endereço (UF, cidade, rua, bairro, número e complemento).');
        return false;
      }
    }

    return true;
  }

  // Navegação
  btnNext.addEventListener('click', () => {
    if (!validarPassoAtual()) return;
    if (currentStep === 2 && selectedRole === 'instituicao') {
      currentStep = 4; // Instituição vai direto para Endereço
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

  function renderizarPasso() {
    document.querySelectorAll('.step-panel').forEach(p => (p.style.display = 'none'));

    const totalVisivel = selectedRole === 'instituicao' ? 3 : 4;
    const passoVisivel = (selectedRole === 'instituicao' && currentStep === 4) ? 3 : currentStep;

    btnPrev.style.visibility = currentStep === 1 ? 'hidden' : 'visible';

    if (currentStep === 4) {
      btnNext.innerHTML = `<span>Finalizar Cadastro</span> <i class="fa-solid fa-check"></i>`;
    } else if (currentStep === 5) {
      footerBar.style.display = 'none';
      progressContainer.style.display = 'none';
      if (btnSkip) btnSkip.style.display = 'none';
      salvarPerfilCompleto();
    } else {
      btnNext.innerHTML = `<span>Continuar</span> <i class="fa-solid fa-arrow-right"></i>`;
    }

    if (currentStep <= 4) {
      const pct = Math.round((passoVisivel / totalVisivel) * 100);
      progressBarFill.style.width = `${pct}%`;
      stepIndicatorText.textContent = `Passo ${passoVisivel} de ${totalVisivel}`;
      stepPercentageText.textContent = `${pct}%`;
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

  function salvarPerfilCompleto() {
    const email = (cadastroPendente && cadastroPendente.email) || (usuario && usuario.email) || 'usuario@ifal.edu.br';
    const senha = (cadastroPendente && cadastroPendente.senha) || null;

    const nome = inputNome.value.trim();
    const cpfRaw = inputCpf.value.trim();
    const cpfLimpo = cpfRaw.replace(/\D/g, '');
    const dataNascimento = inputNasc.value;
    const sexo = selectSexo.value || 'MASCULINO';
    const sexoAbrev = sexo === 'FEMININO' ? 'F' : 'M';
    const telRaw = inputTelefone.value.trim();
    const telLimpo = telRaw.replace(/\D/g, '');

    const cepLimpo = inputCep.value.replace(/\D/g, '');
    const uf = selectUf.value;
    const estado = inputEstado.value || MAPA_ESTADOS[uf] || '';
    const cidade = inputCidade.value.trim();
    const rua = inputRua.value.trim();
    const bairro = inputBairro.value.trim();
    const numeroCasa = parseInt(inputNumero.value, 10);
    const complemento = inputComplemento.value.trim();

    // Payload 1: EnderecoCreateRequest (POST /endereco)
    const enderecoPayload = { rua, bairro, complemento, cidade, estado, numeroCasa, cep: cepLimpo, uf };

    // Payload 2: AlunoCreateRequest / ProfessorCreateRequest / InstituicaoCreateRequest
    let contaPayload = null;
    let destino = '../Dashboard/Dashboard.html';
    let labelBotao = 'Ir para o Dashboard';

    if (selectedRole === 'aluno') {
      const instOpt = selectAlunoInst.options[selectAlunoInst.selectedIndex];
      const profOpt = selectAlunoProf.options[selectAlunoProf.selectedIndex];
      const instNome = instOpt && instOpt.dataset.nome ? instOpt.dataset.nome : 'IFAL Campus Palmeira dos Índios';
      const profNome = profOpt && profOpt.dataset.nome ? profOpt.dataset.nome : 'Prof. Marcos André';

      contaPayload = {
        nome,
        matricula: inputAlunoMat.value.trim(),
        dataNascimento,
        sexo,
        turma: inputAlunoTurma.value.trim(),
        turno: selectAlunoTurno.value,
        observacoes: inputAlunoObs.value.trim() || null,
        email,
        senha,
        telefone: telLimpo,
        cpf: cpfLimpo,
        enderecoId: null,
        professorId: profOpt && profOpt.dataset.numericId ? Number(profOpt.dataset.numericId) : null,
        instituicaoId: instOpt && instOpt.dataset.numericId ? Number(instOpt.dataset.numericId) : null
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
          instituicaoId: selectAlunoInst.value,
          escola: instNome,
          professorId: selectAlunoProf.value,
          professorNome: profNome,
          turma: inputAlunoTurma.value.trim(),
          turno: selectAlunoTurno.value,
          telefone: telRaw,
          email,
          observacoes: inputAlunoObs.value.trim(),
          endereco: enderecoPayload,
          status: 'Ativo',
          consentimentoLgpd: true,
          dataConsentimentoLgpd: new Date().toISOString().split('T')[0]
        });
        window.GymTrack.setUsuario({
          nome,
          papel: `Estudante (${inputAlunoTurma.value.trim()} - ${instNome})`,
          email,
          escola: instNome,
          cidade,
          estado: uf,
          tipo: 'aluno',
          onboardingConcluido: true,
          onboardingPendente: false
        });
      }

      destino = '../AlunoPortal/portal-aluno.html';
      labelBotao = 'Acessar Portal do Estudante';
    } else if (selectedRole === 'professor') {
      const instOpt = selectProfInst.options[selectProfInst.selectedIndex];
      const instNome = instOpt && instOpt.dataset.nome ? instOpt.dataset.nome : 'IFAL Campus Palmeira dos Índios';
      const chips = document.querySelectorAll('#turmas-badges-container .turma-badge-chip span:first-child');
      const turmas = Array.from(chips).map(c => c.textContent);

      contaPayload = {
        nome,
        cref: inputProfCref.value.trim() || null,
        dataNascimento,
        sexo,
        cpf: cpfLimpo,
        telefone: telLimpo,
        email,
        senha,
        enderecoId: null,
        instituicaoId: instOpt && instOpt.dataset.numericId ? Number(instOpt.dataset.numericId) : null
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
          instituicaoId: selectProfInst.value,
          instituicaoNome: instNome,
          endereco: enderecoPayload
        });
        window.GymTrack.setUsuario({
          nome,
          papel: `Professor de Educação Física (${instNome})`,
          email,
          escola: instNome,
          cidade,
          estado: uf,
          cref: inputProfCref.value.trim(),
          turmas,
          tipo: 'professor',
          onboardingConcluido: true,
          onboardingPendente: false
        });
      }
    } else {
      contaPayload = {
        nome,
        rede: selectRede.value,
        responsavel: inputResponsavel.value.trim() || null,
        enderecoId: null,
        telefone: telLimpo,
        email,
        senha
      };

      if (window.GymTrack) {
        window.GymTrack.saveInstituicao({
          nome,
          rede: selectRede.value,
          responsavel: inputResponsavel.value.trim(),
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
          onboardingConcluido: true,
          onboardingPendente: false
        });
      }
    }

    // Payloads prontos para consumo da API Java (POST /endereco -> POST /aluno|/professor|/instituicao)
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

  renderizarPasso();
});
