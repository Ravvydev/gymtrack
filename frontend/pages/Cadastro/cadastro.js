/**
 * GymTrack - Cadastro de Contas (Aluno, Professor e Instituição)
 * 100% alinhado aos DTOs do Backend Spring Boot:
 *   - POST /endereco    -> EnderecoCreateRequest
 *   - POST /aluno       -> AlunoCreateRequest
 *   - POST /professor   -> ProfessorCreateRequest
 *   - POST /instituicao -> InstituicaoCreateRequest
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.GymTrack) {
    window.GymTrack.init();
  }

  const MAPA_ESTADOS = {
    AC: 'Acre', AL: 'Alagoas', AP: 'Amapá', AM: 'Amazonas', BA: 'Bahia',
    CE: 'Ceará', DF: 'Distrito Federal', ES: 'Espírito Santo', GO: 'Goiás',
    MA: 'Maranhão', MT: 'Mato Grosso', MS: 'Mato Grosso do Sul', MG: 'Minas Gerais',
    PA: 'Pará', PB: 'Paraíba', PR: 'Paraná', PE: 'Pernambuco', PI: 'Piauí',
    RJ: 'Rio de Janeiro', RN: 'Rio Grande do Norte', RS: 'Rio Grande do Sul',
    RO: 'Rondônia', RR: 'Roraima', SC: 'Santa Catarina', SP: 'São Paulo',
    SE: 'Sergipe', TO: 'Tocantins'
  };

  let papelAtual = 'aluno'; // 'aluno' | 'professor' | 'instituicao'

  // Elementos do Formulário
  const form = document.getElementById('form-cadastro');
  const toggleBtns = document.querySelectorAll('.type-toggle-btn');
  const tituloSecaoDados = document.getElementById('titulo-secao-dados');
  const labelNome = document.getElementById('label-nome');

  // Grupos condicionais
  const grupoDadosPf = document.getElementById('grupo-dados-pf');
  const grupoProfCref = document.getElementById('grupo-prof-cref');
  const grupoInstExtra = document.getElementById('grupo-inst-extra');
  const secaoVinculoEscolar = document.getElementById('secao-vinculo-escolar');
  const grupoProfessorId = document.getElementById('grupo-professor-id');
  const grupoAlunoEscolar = document.getElementById('grupo-aluno-escolar');
  const grupoAlunoObs = document.getElementById('grupo-aluno-obs');

  // Campos de Dados Pessoais / Institucionais
  const nomeInput = document.getElementById('cad-nome');
  const cpfInput = document.getElementById('cad-cpf');
  const dataNascInput = document.getElementById('cad-data-nascimento');
  const sexoSelect = document.getElementById('cad-sexo');
  const crefInput = document.getElementById('cad-cref');
  const redeSelect = document.getElementById('cad-rede');
  const responsavelInput = document.getElementById('cad-responsavel');
  const emailInput = document.getElementById('cad-email');
  const telefoneInput = document.getElementById('cad-telefone');

  // Campos de Vínculo Escolar
  const instituicaoSelect = document.getElementById('cad-instituicao-id');
  const professorSelect = document.getElementById('cad-professor-id');
  const matriculaInput = document.getElementById('cad-matricula');
  const turmaInput = document.getElementById('cad-turma');
  const turnoSelect = document.getElementById('cad-turno');
  const obsInput = document.getElementById('cad-observacoes');

  // Campos de Endereço (EnderecoCreateRequest)
  const cepInput = document.getElementById('cad-cep');
  const ufSelect = document.getElementById('cad-uf');
  const estadoInput = document.getElementById('cad-estado');
  const cidadeInput = document.getElementById('cad-cidade');
  const ruaInput = document.getElementById('cad-rua');
  const bairroInput = document.getElementById('cad-bairro');
  const numeroCasaInput = document.getElementById('cad-numero-casa');
  const complementoInput = document.getElementById('cad-complemento');

  // Campos de Senha e Termos
  const senhaInput = document.getElementById('cad-senha');
  const confirmarInput = document.getElementById('cad-confirmar');
  const termosCheckbox = document.getElementById('cad-termos');
  const btnToggle = document.getElementById('btn-toggle-senha');
  const iconToggle = document.getElementById('icon-toggle-senha');
  const strengthFill = document.getElementById('strength-fill');
  const strengthText = document.getElementById('strength-text');
  const btnSubmit = document.getElementById('btn-submit-cad');
  const toast = document.getElementById('auth-toast');
  const toastMsg = document.getElementById('toast-message');

  // Indicadores individuais de regras de senha (SenhaValidator.java)
  const ruleLen = document.getElementById('rule-len');
  const ruleUpper = document.getElementById('rule-upper');
  const ruleLower = document.getElementById('rule-lower');
  const ruleNum = document.getElementById('rule-num');
  const ruleSpec = document.getElementById('rule-spec');

  function exibirToast(mensagem, tipo = 'success') {
    toastMsg.textContent = mensagem;
    toast.className = `auth-toast ${tipo} show`;
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3600);
  }

  // -------------------------------------------------------------------------
  // CARREGAR SELECTS DE INSTITUIÇÕES E PROFESSORES (instituicaoId / professorId)
  // -------------------------------------------------------------------------
  function carregarInstituicoesEProfessores() {
    if (!window.GymTrack) return;

    const instituicoes = window.GymTrack.getInstituicoes();
    instituicaoSelect.innerHTML = '<option value="">Selecione a instituição...</option>';
    instituicoes.forEach((inst, idx) => {
      const opt = document.createElement('option');
      opt.value = inst.id;
      opt.dataset.numericId = String(idx + 1);
      opt.dataset.nome = inst.nome;
      opt.textContent = `${inst.nome} (${inst.cidade || 'Palmeira dos Índios'} - ${inst.estado || 'AL'})`;
      instituicaoSelect.appendChild(opt);
    });
    if (instituicoes.length === 1) {
      instituicaoSelect.selectedIndex = 1;
    }

    const professores = window.GymTrack.getProfessores();
    professorSelect.innerHTML = '<option value="">Selecione o professor...</option>';
    professores.forEach((prof, idx) => {
      const opt = document.createElement('option');
      opt.value = prof.id;
      opt.dataset.numericId = String(idx + 1);
      opt.dataset.nome = prof.nome;
      opt.dataset.instId = prof.instituicaoId || '';
      opt.textContent = `${prof.nome}${prof.cref ? ` (CREF: ${prof.cref})` : ''}`;
      professorSelect.appendChild(opt);
    });
    if (professores.length === 1) {
      professorSelect.selectedIndex = 1;
    }
  }

  carregarInstituicoesEProfessores();

  instituicaoSelect.addEventListener('change', () => {
    const instId = instituicaoSelect.value;
    if (!instId) return;
    for (let i = 0; i < professorSelect.options.length; i++) {
      if (professorSelect.options[i].dataset.instId === instId) {
        professorSelect.selectedIndex = i;
        break;
      }
    }
  });

  // -------------------------------------------------------------------------
  // ALTERNAR PERFIL (ALUNO / PROFESSOR / INSTITUIÇÃO)
  // -------------------------------------------------------------------------
  function atualizarFormularioPorPerfil(tipo) {
    papelAtual = tipo;

    toggleBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tipo === tipo);
    });

    const isAluno = tipo === 'aluno';
    const isProf = tipo === 'professor';
    const isInst = tipo === 'instituicao';

    // Título e placeholders
    if (isAluno) {
      tituloSecaoDados.textContent = '1. Dados Pessoais do Estudante';
      labelNome.textContent = 'Nome completo do estudante *';
      nomeInput.placeholder = 'Ex: Gabriel Torres de Lima';
    } else if (isProf) {
      tituloSecaoDados.textContent = '1. Dados Pessoais do Professor';
      labelNome.textContent = 'Nome completo do professor *';
      nomeInput.placeholder = 'Ex: Prof. Marcos André';
    } else {
      tituloSecaoDados.textContent = '1. Dados da Instituição de Ensino';
      labelNome.textContent = 'Nome da Instituição / Escola *';
      nomeInput.placeholder = 'Ex: IFAL Campus Palmeira dos Índios';
    }

    // Mostrar / ocultar blocos
    grupoDadosPf.classList.toggle('field-hidden', isInst);
    grupoProfCref.classList.toggle('field-hidden', !isProf);
    grupoInstExtra.classList.toggle('field-hidden', !isInst);
    secaoVinculoEscolar.classList.toggle('field-hidden', isInst);
    grupoProfessorId.classList.toggle('field-hidden', !isAluno);
    grupoAlunoEscolar.classList.toggle('field-hidden', !isAluno);
    grupoAlunoObs.classList.toggle('field-hidden', !isAluno);

    // Atributos required dinâmicos conforme cada DTO do Backend
    cpfInput.required = !isInst;
    dataNascInput.required = !isInst;
    sexoSelect.required = !isInst;
    instituicaoSelect.required = isProf || isAluno;
    matriculaInput.required = isAluno;
    turmaInput.required = isAluno;
    turnoSelect.required = isAluno;
  }

  toggleBtns.forEach(btn => {
    btn.addEventListener('click', () => atualizarFormularioPorPerfil(btn.dataset.tipo));
  });

  // Inicializa conforme query param (?tipo=professor ou padrão aluno)
  const params = new URLSearchParams(window.location.search);
  const tipoInicial = params.get('tipo');
  if (tipoInicial && ['aluno', 'professor', 'instituicao'].includes(tipoInicial)) {
    atualizarFormularioPorPerfil(tipoInicial);
  } else {
    atualizarFormularioPorPerfil('aluno');
  }

  // -------------------------------------------------------------------------
  // MÁSCARAS DE ENTRADA (CPF, TELEFONE, CEP) E SINCRONIA UF -> ESTADO
  // -------------------------------------------------------------------------
  cpfInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 11);
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d)/, '$1.$2');
    v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    e.target.value = v;
  });

  telefoneInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 11);
    if (v.length > 6) {
      v = v.replace(/^(\d{2})(\d{5})(\d{0,4}).*/, '($1) $2-$3');
    } else if (v.length > 2) {
      v = v.replace(/^(\d{2})(\d{0,5})/, '($1) $2');
    }
    e.target.value = v;
  });

  cepInput.addEventListener('input', (e) => {
    let v = e.target.value.replace(/\D/g, '').substring(0, 8);
    if (v.length > 5) {
      v = v.replace(/^(\d{5})(\d{0,3})/, '$1-$2');
    }
    e.target.value = v;
  });

  ufSelect.addEventListener('change', () => {
    estadoInput.value = MAPA_ESTADOS[ufSelect.value] || '';
  });

  // -------------------------------------------------------------------------
  // MOSTRAR/OCULTAR SENHA E VALIDAÇÃO EM TEMPO REAL (SenhaValidator.java)
  // -------------------------------------------------------------------------
  btnToggle.addEventListener('click', () => {
    const isPass = senhaInput.type === 'password';
    senhaInput.type = isPass ? 'text' : 'password';
    confirmarInput.type = isPass ? 'text' : 'password';
    iconToggle.className = isPass ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  });

  function atualizarRegraEl(el, ok) {
    el.classList.toggle('ok', ok);
    const icon = el.querySelector('i');
    if (icon) {
      icon.className = ok ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle';
    }
  }

  function checarRegrasSenha(val) {
    const hasLen = val.length >= 8 && val.length <= 72;
    const hasUpper = /[A-Z]/.test(val);
    const hasLower = /[a-z]/.test(val);
    const hasNum = /\d/.test(val);
    const hasSpec = /[^A-Za-z0-9]/.test(val);

    atualizarRegraEl(ruleLen, hasLen);
    atualizarRegraEl(ruleUpper, hasUpper);
    atualizarRegraEl(ruleLower, hasLower);
    atualizarRegraEl(ruleNum, hasNum);
    atualizarRegraEl(ruleSpec, hasSpec);

    const score = [hasLen, hasUpper, hasLower, hasNum, hasSpec].filter(Boolean).length;

    if (val.length === 0) {
      strengthFill.style.width = '0%';
      strengthText.textContent = 'Mín. 8 caracteres (Aa, 1, @)';
      strengthText.style.color = 'var(--text-muted)';
    } else if (score <= 2) {
      strengthFill.style.width = '30%';
      strengthFill.style.backgroundColor = '#ef4444';
      strengthText.textContent = 'Senha fraca';
      strengthText.style.color = '#ef4444';
    } else if (score <= 4) {
      strengthFill.style.width = '70%';
      strengthFill.style.backgroundColor = '#f59e0b';
      strengthText.textContent = 'Falta 1+ requisito';
      strengthText.style.color = '#f59e0b';
    } else {
      strengthFill.style.width = '100%';
      strengthFill.style.backgroundColor = '#10b981';
      strengthText.textContent = 'Senha forte (Padrão Backend)';
      strengthText.style.color = '#10b981';
    }

    return { valida: hasLen && hasUpper && hasLower && hasNum && hasSpec, hasLen, hasUpper, hasLower, hasNum, hasSpec };
  }

  senhaInput.addEventListener('input', () => checarRegrasSenha(senhaInput.value));

  // -------------------------------------------------------------------------
  // VALIDAÇÃO DE TELEFONE (Telefone.java: 11 dígitos com 9º dígito)
  // -------------------------------------------------------------------------
  function validarTelefoneBackend(tel) {
    const limpo = (tel || '').replace(/\D/g, '');
    if (limpo.length !== 11) {
      return { ok: false, erro: 'O telefone celular deve conter 11 dígitos (DDD + 9 dígitos).' };
    }
    if (limpo.charAt(2) !== '9') {
      return { ok: false, erro: 'O telefone celular deve possuir o nono dígito (ex: (82) 9XXXX-XXXX).' };
    }
    return { ok: true, limpo };
  }

  // -------------------------------------------------------------------------
  // SUBMIT DO CADASTRO
  // -------------------------------------------------------------------------
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const nome = nomeInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const telefoneRaw = telefoneInput.value.trim();
    const cpfRaw = cpfInput.value.trim();
    const cpfLimpo = cpfRaw.replace(/\D/g, '');
    const dataNascimento = dataNascInput.value;
    const sexo = sexoSelect.value; // 'MASCULINO' | 'FEMININO'

    // Endereço (EnderecoCreateRequest)
    const cepLimpo = cepInput.value.replace(/\D/g, '');
    const uf = ufSelect.value;
    const estado = estadoInput.value || MAPA_ESTADOS[uf] || '';
    const cidade = cidadeInput.value.trim();
    const rua = ruaInput.value.trim();
    const bairro = bairroInput.value.trim();
    const numeroCasa = parseInt(numeroCasaInput.value, 10);
    const complemento = complementoInput.value.trim();

    const senha = senhaInput.value;
    const confirmar = confirmarInput.value;

    // 1. Validações comuns
    if (!nome) {
      exibirToast('Informe o nome completo.', 'error');
      nomeInput.focus();
      return;
    }

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      exibirToast('Informe um e-mail válido.', 'error');
      emailInput.focus();
      return;
    }

    const telCheck = validarTelefoneBackend(telefoneRaw);
    if (!telCheck.ok) {
      exibirToast(telCheck.erro, 'error');
      telefoneInput.focus();
      return;
    }

    // 2. Validações de Pessoa Física (Aluno e Professor)
    if (papelAtual !== 'instituicao') {
      if (!cpfLimpo || (window.GymTrack && !window.GymTrack.validarCPF(cpfLimpo))) {
        exibirToast('CPF inválido. Verifique os 11 dígitos informados.', 'error');
        cpfInput.focus();
        return;
      }
      if (!dataNascimento) {
        exibirToast('Informe a data de nascimento.', 'error');
        dataNascInput.focus();
        return;
      }
      if (!sexo) {
        exibirToast('Selecione o sexo biológico (obrigatório para tabelas PROESP-Br).', 'error');
        sexoSelect.focus();
        return;
      }
    }

    // 3. Validações de Vínculo Escolar
    const instOpt = instituicaoSelect.options[instituicaoSelect.selectedIndex];
    const profOpt = professorSelect.options[professorSelect.selectedIndex];

    if (papelAtual === 'professor' && !instituicaoSelect.value) {
      exibirToast('Selecione a instituição de ensino do professor.', 'error');
      instituicaoSelect.focus();
      return;
    }

    if (papelAtual === 'aluno') {
      if (!instituicaoSelect.value) {
        exibirToast('Selecione a instituição de ensino do estudante.', 'error');
        instituicaoSelect.focus();
        return;
      }
      if (!matriculaInput.value.trim()) {
        exibirToast('Informe a matrícula escolar do estudante.', 'error');
        matriculaInput.focus();
        return;
      }
      if (!turmaInput.value.trim()) {
        exibirToast('Informe a turma/série do estudante.', 'error');
        turmaInput.focus();
        return;
      }
    }

    // 4. Validações de Endereço (EnderecoCreateRequest)
    if (cepLimpo.length !== 8) {
      exibirToast('Informe um CEP válido com 8 dígitos.', 'error');
      cepInput.focus();
      return;
    }
    if (!uf || !estado || !cidade || !rua || !bairro || !complemento || isNaN(numeroCasa) || numeroCasa <= 0) {
      exibirToast('Preencha todos os campos obrigatórios de endereço (CEP, UF, cidade, rua, bairro, número e complemento).', 'error');
      return;
    }

    // 5. Validações de Senha (SenhaValidator.java)
    const checkSenha = checarRegrasSenha(senha);
    if (!checkSenha.valida) {
      exibirToast('A senha deve ter 8+ caracteres com letra maiúscula, minúscula, número e símbolo.', 'error');
      senhaInput.focus();
      return;
    }
    if (senha !== confirmar) {
      exibirToast('As senhas não coincidem. Verifique e tente novamente.', 'error');
      confirmarInput.focus();
      return;
    }
    if (!termosCheckbox.checked) {
      exibirToast('É necessário concordar com as Normas do PROESP-Br e a LGPD.', 'error');
      return;
    }

    // =========================================================================
    // PAYLOADS EXATOS NO CONTRATO DO BACKEND SPRING BOOT
    // Fluxo API: 1) POST /endereco -> retorna { id: enderecoId }
    //            2) POST /aluno | /professor | /instituicao com enderecoId
    // =========================================================================
    const enderecoPayload = {
      rua,
      bairro,
      complemento,
      cidade,
      estado,
      numeroCasa,
      cep: cepLimpo,
      uf
    };

    const instituicaoIdBackend = instOpt && instOpt.dataset.numericId ? Number(instOpt.dataset.numericId) : null;
    const professorIdBackend = profOpt && profOpt.dataset.numericId ? Number(profOpt.dataset.numericId) : null;

    let contaPayload = null;
    if (papelAtual === 'aluno') {
      // Contrato: AlunoCreateRequest.java
      contaPayload = {
        nome,
        matricula: matriculaInput.value.trim(),
        dataNascimento,
        sexo, // MASCULINO | FEMININO
        turma: turmaInput.value.trim(),
        turno: turnoSelect.value,
        observacoes: obsInput.value.trim() || null,
        email,
        senha,
        telefone: telCheck.limpo,
        cpf: cpfLimpo,
        enderecoId: null, // preenchido com response.id de POST /endereco
        professorId: professorIdBackend,
        instituicaoId: instituicaoIdBackend
      };
    } else if (papelAtual === 'professor') {
      // Contrato: ProfessorCreateRequest.java
      contaPayload = {
        nome,
        cref: crefInput.value.trim() || null,
        dataNascimento,
        sexo, // MASCULINO | FEMININO
        cpf: cpfLimpo,
        telefone: telCheck.limpo, // Nota: ProfessorCreateRequest recebe Telefone
        email,
        senha,
        enderecoId: null, // preenchido com response.id de POST /endereco
        instituicaoId: instituicaoIdBackend
      };
    } else {
      // Contrato: InstituicaoCreateRequest.java
      contaPayload = {
        nome,
        rede: redeSelect.value,
        responsavel: responsavelInput.value.trim() || null,
        enderecoId: null, // preenchido com response.id de POST /endereco
        telefone: telCheck.limpo,
        email,
        senha
      };
    }

    // Expor último payload gerado para facilitar testes de integração com o backend
    window.__GYMTRACK_ULTIMO_CADASTRO__ = {
      perfil: papelAtual,
      enderecoPayload,
      contaPayload
    };

    btnSubmit.disabled = true;
    btnSubmit.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i> <span>Criando conta...</span>`;

    // Persistência local (Modo PWA / Protótipo) até conexão com a API Spring Boot
    setTimeout(() => {
      if (window.GymTrack) {
        const instNome = instOpt && instOpt.dataset.nome ? instOpt.dataset.nome : nome;
        const profNome = profOpt && profOpt.dataset.nome ? profOpt.dataset.nome : '';
        const sexoAbrev = sexo === 'FEMININO' ? 'F' : 'M';

        if (papelAtual === 'aluno') {
          const nascimento = new Date(dataNascimento);
          const hoje = new Date();
          let idade = hoje.getFullYear() - nascimento.getFullYear();
          const m = hoje.getMonth() - nascimento.getMonth();
          if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) idade--;

          const resAluno = window.GymTrack.saveAluno({
            nome,
            cpf: cpfRaw,
            matricula: matriculaInput.value.trim(),
            dataNascimento,
            idade,
            sexo: sexoAbrev,
            instituicaoId: instituicaoSelect.value,
            escola: instNome,
            professorId: professorSelect.value,
            professorNome: profNome || 'Prof. Marcos André',
            turma: turmaInput.value.trim(),
            turno: turnoSelect.value,
            telefone: telefoneRaw,
            email,
            observacoes: obsInput.value.trim(),
            endereco: enderecoPayload,
            status: 'Ativo',
            consentimentoLgpd: true,
            dataConsentimentoLgpd: new Date().toISOString().split('T')[0]
          });

          if (!resAluno.success) {
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = `<span>Criar Conta Oficial</span><i class="fa-solid fa-arrow-right"></i>`;
            exibirToast(resAluno.erro || 'Não foi possível cadastrar o estudante.', 'error');
            return;
          }
        } else if (papelAtual === 'professor') {
          const resProf = window.GymTrack.saveProfessor({
            nome,
            cref: crefInput.value.trim(),
            cpf: cpfRaw,
            dataNascimento,
            sexo: sexoAbrev,
            email,
            telefone: telefoneRaw,
            instituicaoId: instituicaoSelect.value,
            instituicaoNome: instNome,
            endereco: enderecoPayload
          });

          if (!resProf.success) {
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = `<span>Criar Conta Oficial</span><i class="fa-solid fa-arrow-right"></i>`;
            exibirToast(resProf.erro || 'Não foi possível cadastrar o professor.', 'error');
            return;
          }
        } else {
          window.GymTrack.saveInstituicao({
            nome,
            rede: redeSelect.value,
            responsavel: responsavelInput.value.trim(),
            telefone: telefoneRaw,
            email,
            cidade,
            estado: uf,
            endereco: enderecoPayload
          });
        }

        window.GymTrack.setUsuario({
          nome,
          papel:
            papelAtual === 'aluno'
              ? `Estudante (${turmaInput.value.trim()} - ${instNome})`
              : papelAtual === 'professor'
                ? `Professor de Educação Física (${instNome})`
                : `Gestor Institucional (${nome})`,
          email,
          escola: instNome,
          cidade,
          estado: uf,
          tipo: papelAtual === 'aluno' ? 'aluno' : 'professor',
          onboardingConcluido: false,
          onboardingPendente: true
        });
      }

      exibirToast('Conta criada com sucesso! Redirecionando...', 'success');

      setTimeout(() => {
        if (papelAtual === 'aluno') {
          window.location.href = '../AlunoPortal/portal-aluno.html';
        } else {
          window.location.href = `../onboarding/index.html?novo=true&tipo=${papelAtual}`;
        }
      }, 850);
    }, 600);
  });
});
