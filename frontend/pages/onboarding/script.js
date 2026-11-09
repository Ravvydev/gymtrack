/**
 * GymTrack - Script do Onboarding Interativo
 * Identidade Oficial PROESP-Br (UFRGS / CNPq)
 */

let selectedRole = 'professor';
let currentStep = 1;
const totalSteps = 5; // Passos 1 a 5, sendo o 6 o painel de celebração e CTAs

document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const isNovo = params.get('novo') === 'true';
  const isForcar = params.get('forcar') === 'true';
  const tipoParam = params.get('tipo');

  const usuario = (window.GymTrack && window.GymTrack.getUsuario()) || JSON.parse(localStorage.getItem('gymtrack_usuario') || 'null');

  // REGRA: O onboarding deve aparecer apenas UMA VEZ após a criação da conta.
  // Se já foi concluído e não está forçando nem é conta nova, redireciona direto.
  if (usuario && usuario.onboardingConcluido && !isNovo && !isForcar) {
    window.location.replace('../Dashboard/Dashboard.html');
    return;
  }

  // Elementos do DOM
  const btnPrev = document.getElementById('btn-onb-voltar');
  const btnNext = document.getElementById('btn-onb-avancar');
  const btnSkip = document.getElementById('btn-skip');
  const footerBar = document.getElementById('onb-footer');
  const progressContainer = document.getElementById('progress-container');
  const progressBarFill = document.getElementById('progress-bar-fill');
  const stepIndicatorText = document.getElementById('step-indicator-text');
  const stepPercentageText = document.getElementById('step-percentage-text');

  // Botão Pular Onboarding (marca como concluído para não reaparecer)
  if (btnSkip) {
    btnSkip.addEventListener('click', (e) => {
      e.preventDefault();
      marcarOnboardingComoConcluido();
      window.location.href = '../Dashboard/Dashboard.html';
    });
  }

  // Seletores de Perfil (Passo 1)
  const cardProf = document.getElementById('card-role-professor');
  const cardAluno = document.getElementById('card-role-aluno');

  // Identificar papel vindo do cadastro ou do usuário logado
  if (tipoParam === 'aluno' || (usuario && usuario.tipo === 'aluno')) {
    selectedRole = 'aluno';
    if (cardAluno) cardAluno.classList.add('selected');
    if (cardProf) cardProf.classList.remove('selected');
  } else {
    selectedRole = 'professor';
    if (cardProf) cardProf.classList.add('selected');
    if (cardAluno) cardAluno.classList.remove('selected');
  }

  // Pré-popular dados básicos já preenchidos no cadastro
  if (usuario) {
    const elNome = document.getElementById('onb-nome');
    const elCidade = document.getElementById('onb-cidade');
    const elEstado = document.getElementById('onb-estado');
    const elProfEscola = document.getElementById('onb-prof-escola');
    const elAlunoEscola = document.getElementById('onb-aluno-escola');

    if (elNome && usuario.nome) elNome.value = usuario.nome;
    if (elCidade && usuario.cidade) elCidade.value = usuario.cidade;
    if (elEstado && usuario.estado) elEstado.value = usuario.estado;
    if (elProfEscola && usuario.escola) elProfEscola.value = usuario.escola;
    if (elAlunoEscola && usuario.escola) elAlunoEscola.value = usuario.escola;
  }

  cardProf.addEventListener('click', () => {
    selectedRole = 'professor';
    cardProf.classList.add('selected');
    cardAluno.classList.remove('selected');
  });

  cardAluno.addEventListener('click', () => {
    selectedRole = 'aluno';
    cardAluno.classList.add('selected');
    cardProf.classList.remove('selected');
  });

  // Adição dinâmica de turmas (Passo 3 Professor)
  const btnInserirTurma = document.getElementById('btn-inserir-turma');
  const inputSerie = document.getElementById('add-turma-serie');
  const inputTurma = document.getElementById('add-turma-nome');
  const selectTurno = document.getElementById('add-turma-turno');
  const turmasContainer = document.getElementById('turmas-badges-container');

  btnInserirTurma.addEventListener('click', () => {
    const s = inputSerie.value.trim();
    const t = inputTurma.value.trim();
    const turno = selectTurno.value;

    if (!s || !t) {
      alert('Informe a série e o nome da turma para adicionar.');
      return;
    }

    const chip = document.createElement('div');
    chip.className = 'turma-badge-chip';
    chip.innerHTML = `
      <span>${s} ${t} (${turno})</span>
      <span class="btn-remove-chip" onclick="removerChipTurma(this)">&times;</span>
    `;
    turmasContainer.appendChild(chip);

    inputSerie.value = '';
    inputTurma.value = '';
    inputSerie.focus();
  });

  // Função global para remover chip de turma
  window.removerChipTurma = function(el) {
    el.parentElement.remove();
  };

  // Botões de Navegação
  btnNext.addEventListener('click', () => {
    if (validarPassoAtual()) {
      if (currentStep < 6) {
        currentStep++;
        renderizarPasso();
      }
    }
  });

  btnPrev.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      renderizarPasso();
    }
  });

  // Validação simples por passo
  function validarPassoAtual() {
    if (currentStep === 2) {
      const nome = document.getElementById('onb-nome').value.trim();
      const cidade = document.getElementById('onb-cidade').value.trim();
      if (!nome) {
        alert('Por favor, informe seu nome completo.');
        document.getElementById('onb-nome').focus();
        return false;
      }
      if (!cidade) {
        alert('Por favor, informe sua cidade.');
        document.getElementById('onb-cidade').focus();
        return false;
      }
    }
    return true;
  }

  // Renderização e controle de visibilidade
  function renderizarPasso() {
    // Esconde todos os painéis
    document.querySelectorAll('.step-panel').forEach(p => p.style.display = 'none');

    // Atualiza botões
    if (currentStep === 1) {
      btnPrev.style.visibility = 'hidden';
    } else {
      btnPrev.style.visibility = 'visible';
    }

    if (currentStep === 5) {
      btnNext.innerHTML = `<span>Finalizar e Salvar Perfil</span> <i class="fa-solid fa-check"></i>`;
      preencherRevisao();
    } else if (currentStep === 6) {
      footerBar.style.display = 'none';
      progressContainer.style.display = 'none';
      salvarDadosOnboarding();
    } else {
      btnNext.innerHTML = `<span>Continuar</span> <i class="fa-solid fa-arrow-right"></i>`;
    }

    // Atualiza progresso
    if (currentStep <= totalSteps) {
      const pct = Math.round((currentStep / totalSteps) * 100);
      progressBarFill.style.width = `${pct}%`;
      stepIndicatorText.textContent = `Passo ${currentStep} de ${totalSteps}`;
      stepPercentageText.textContent = `${pct}%`;
    }

    // Exibe o painel correspondente
    switch (currentStep) {
      case 1:
        document.getElementById('step-1-role').style.display = 'block';
        break;
      case 2:
        document.getElementById('step-2-personal').style.display = 'block';
        break;
      case 3:
        if (selectedRole === 'professor') {
          document.getElementById('step-3-professor').style.display = 'block';
        } else {
          document.getElementById('step-3-aluno').style.display = 'block';
        }
        break;
      case 4:
        document.getElementById('step-4-tour').style.display = 'block';
        break;
      case 5:
        document.getElementById('step-5-review').style.display = 'block';
        break;
      case 6:
        document.getElementById('step-6-success').style.display = 'block';
        const ctaProf = document.getElementById('cta-container-professor');
        const ctaAluno = document.getElementById('cta-container-aluno');
        const titleEl = document.getElementById('success-welcome-title');
        const descEl = document.getElementById('success-welcome-desc');

        if (selectedRole === 'professor') {
          if (ctaProf) ctaProf.style.display = 'block';
          if (ctaAluno) ctaAluno.style.display = 'none';
          if (titleEl) titleEl.textContent = 'Boas-vindas, Professor(a)! Plataforma Pronta.';
          if (descEl) descEl.textContent = 'Sua conta de avaliador oficial PROESP-Br foi configurada com sucesso. Escolha por onde deseja começar:';
        } else {
          if (ctaProf) ctaProf.style.display = 'none';
          if (ctaAluno) ctaAluno.style.display = 'block';
          if (titleEl) titleEl.textContent = 'Boas-vindas ao seu Espaço do Estudante!';
          if (descEl) descEl.textContent = 'Seu perfil no PROESP-Br foi ativado para acompanhar sua saúde e aptidão física. Veja por onde começar:';
        }
        break;
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Preencher dados na tela de revisão (Passo 5)
  function preencherRevisao() {
    const nome = document.getElementById('onb-nome').value.trim() || 'Usuário GymTrack';
    const estado = document.getElementById('onb-estado').value;
    const cidade = document.getElementById('onb-cidade').value.trim() || 'São Paulo';
    const sexo = document.getElementById('onb-sexo').value === 'M' ? 'Masculino (Rapazes)' : 'Feminino (Moças)';

    document.getElementById('rev-papel').textContent = selectedRole === 'professor' ? 'Professor / Avaliador Oficial' : 'Estudante / Aluno';
    document.getElementById('rev-nome').textContent = nome;
    document.getElementById('rev-local').textContent = `${cidade} - ${estado}`;
    document.getElementById('rev-sexo').textContent = sexo;

    if (selectedRole === 'professor') {
      const escola = document.getElementById('onb-prof-escola').value.trim() || 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios';
      const chips = document.querySelectorAll('#turmas-badges-container .turma-badge-chip span:first-child');
      const turmas = Array.from(chips).map(c => c.textContent).join(', ') || 'Nenhuma turma adicionada';

      document.getElementById('rev-escola').textContent = escola;
      document.getElementById('rev-turmas').textContent = turmas;
    } else {
      const escola = document.getElementById('onb-aluno-escola').value.trim() || 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios';
      const turma = document.getElementById('onb-aluno-turma').value.trim() || '1º Ano Info';

      document.getElementById('rev-escola').textContent = escola;
      document.getElementById('rev-turmas').textContent = turma;
    }
  }

  function marcarOnboardingComoConcluido() {
    const u = (window.GymTrack && window.GymTrack.getUsuario()) || JSON.parse(localStorage.getItem('gymtrack_usuario') || '{}');
    u.onboardingConcluido = true;
    u.onboardingPendente = false;
    if (window.GymTrack) {
      window.GymTrack.setUsuario(u);
    } else {
      localStorage.setItem('gymtrack_usuario', JSON.stringify(u));
    }
  }

  // Persistir dados no LocalStorage
  function salvarDadosOnboarding() {
    const nome = document.getElementById('onb-nome').value.trim() || 'Prof. Marcos André';
    const estado = document.getElementById('onb-estado').value;
    const cidade = document.getElementById('onb-cidade').value.trim() || 'Palmeira dos Índios';
    const sexo = document.getElementById('onb-sexo').value;
    const nascimento = document.getElementById('onb-nascimento').value;

    const perfil = {
      nome: nome,
      papel: selectedRole === 'professor' ? 'Professor de Educação Física (IFAL Palmeira dos Índios)' : 'Estudante',
      tipo: selectedRole,
      estado: estado,
      cidade: cidade,
      sexo: sexo,
      dataNascimento: nascimento,
      onboardingConcluido: true,
      onboardingPendente: false,
      dataConfiguracao: new Date().toISOString()
    };

    if (selectedRole === 'professor') {
      const escolaNome = document.getElementById('onb-prof-escola').value.trim() || 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios';
      const cref = document.getElementById('onb-prof-cref').value.trim() || '004512-G/AL';
      const chips = document.querySelectorAll('#turmas-badges-container .turma-badge-chip span:first-child');
      const turmas = Array.from(chips).map(c => c.textContent);
      
      perfil.escola = escolaNome;
      perfil.cref = cref;
      perfil.turmas = turmas;

      // Garantir que a instituição informada no onboarding esteja registrada no GymTrack
      if (window.GymTrack && escolaNome) {
        const insts = window.GymTrack.getInstituicoes();
        const jaExiste = insts.some(i => i.nome.toLowerCase() === escolaNome.toLowerCase());
        if (!jaExiste) {
          window.GymTrack.saveInstituicao({
            nome: escolaNome,
            cidade: cidade,
            estado: estado,
            turmas: turmas
          });
        }
      }

      // Garantir que o professor esteja registrado
      if (window.GymTrack && nome) {
        window.GymTrack.saveProfessor({
          nome: nome,
          cref: cref,
          instituicaoNome: escolaNome
        });
      }
    } else {
      perfil.escola = document.getElementById('onb-aluno-escola').value.trim() || 'Instituto Federal de Alagoas - IFAL Campus Palmeira dos Índios';
      perfil.turma = document.getElementById('onb-aluno-turma').value.trim() || '1º Ano Info';
      const checkedObjs = document.querySelectorAll('.objectives-grid input[type="checkbox"]:checked');
      perfil.objetivos = Array.from(checkedObjs).map(c => c.value);
    }

    if (window.GymTrack) {
      window.GymTrack.setUsuario(perfil);
    } else {
      localStorage.setItem('gymtrack_usuario', JSON.stringify(perfil));
    }
  }
});
