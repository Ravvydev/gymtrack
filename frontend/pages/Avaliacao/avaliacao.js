/**
 * GymTrack - Ficha de Avaliação Física PROESP-Br (JavaScript)
 */

document.addEventListener('DOMContentLoaded', () => {
  const selectAluno = document.getElementById('select-aluno');
  const summaryCard = document.getElementById('student-summary-card');
  const summaryAvatar = document.getElementById('summary-avatar');
  const summaryNome = document.getElementById('summary-nome');
  const summaryMatricula = document.getElementById('summary-matricula');
  const summaryIdadeSexo = document.getElementById('summary-idade-sexo');
  const summaryTurma = document.getElementById('summary-turma');
  const summaryProfessor = document.getElementById('summary-professor');

  const inputData = document.getElementById('data-avaliacao');
  const inputAvaliador = document.getElementById('nome-avaliador');
  const inputCidade = document.getElementById('cidade-avaliacao');
  const selectEstado = document.getElementById('estado-avaliacao');

  // Medidas corporais
  const inputMassa = document.getElementById('medida-massa');
  const inputEstatura = document.getElementById('medida-estatura');
  const inputEnvergadura = document.getElementById('medida-envergadura');
  const inputCintura = document.getElementById('medida-cintura');
  const calcImcEl = document.getElementById('calc-imc');
  const calcImcBadge = document.getElementById('calc-imc-badge');
  const calcImcCorte = document.getElementById('calc-imc-corte');
  const calcRceEl = document.getElementById('calc-rce');
  const calcRceBadge = document.getElementById('calc-rce-badge');

  const form = document.getElementById('form-avaliacao');
  const btnLimpar = document.getElementById('btn-limpar-formulario');

  // Inclusão e Adaptação (RF33)
  const checkAdaptada = document.getElementById('check-avaliacao-adaptada');
  const containerAdaptada = document.getElementById('container-campos-adaptados');
  const selectDeficiencia = document.getElementById('select-tipo-deficiencia');
  const inputDetalhesAdaptacao = document.getElementById('input-detalhes-adaptacao');

  if (checkAdaptada && containerAdaptada) {
    checkAdaptada.addEventListener('change', () => {
      containerAdaptada.style.display = checkAdaptada.checked ? 'block' : 'none';
    });
  }

  let alunoSelecionadoAtual = null;

  // Definições dos 7 testes com unidades oficiais do PROESP-Br
  const testesDefinicoes = [
    { id: 'corrida6min', tipo: 'maior', unidade: 'm', temCriterioSaude: true },
    { id: 'abdominais1min', tipo: 'maior', unidade: 'reps', temCriterioSaude: false },
    { id: 'corrida20m', tipo: 'menor', unidade: 's', temCriterioSaude: false },
    { id: 'sentarAlcancar', tipo: 'maior', unidade: 'cm', temCriterioSaude: true },
    { id: 'arremessoMedBall', tipo: 'maior', unidade: 'cm', temCriterioSaude: false },
    { id: 'saltoHorizontal', tipo: 'maior', unidade: 'cm', temCriterioSaude: false },
    { id: 'testeQuadrado', tipo: 'menor', unidade: 's', temCriterioSaude: false }
  ];

  configurarDataPadrao();
  carregarProfessoresSelect();
  carregarDadosUsuario();
  carregarAlunosSelect();
  configurarCalculoAntropometria();
  configurarTestesFisicos();

  // Verificar URL param
  const urlParams = new URLSearchParams(window.location.search);
  const alunoIdParam = urlParams.get('alunoId');
  if (alunoIdParam) {
    selectAluno.value = alunoIdParam;
    atualizarCardAluno(alunoIdParam);
  }

  selectAluno.addEventListener('change', (e) => {
    atualizarCardAluno(e.target.value);
    atualizarIndicesAntropometricos();
    recalcularTodosTestes();
  });

  btnLimpar.addEventListener('click', () => {
    if (confirm('Deseja realmente limpar todos os campos da ficha de avaliação?')) {
      form.reset();
      configurarDataPadrao();
      carregarProfessoresSelect();
      carregarDadosUsuario();
      summaryCard.classList.remove('active');
      alunoSelecionadoAtual = null;
      recalcularTodosTestes();
      atualizarIndicesAntropometricos();
    }
  });

  form.addEventListener('submit', salvarAvaliacaoHandler);

  function configurarDataPadrao() {
    inputData.value = new Date().toISOString().split('T')[0];
  }

  function carregarProfessoresSelect() {
    if (!inputAvaliador) return;
    const professores = GymTrack.getProfessores();
    inputAvaliador.innerHTML = '<option value="">Selecione o professor avaliador...</option>';
    
    professores.forEach(prof => {
      const opt = document.createElement('option');
      opt.value = prof.nome;
      opt.dataset.id = prof.id;
      opt.dataset.nome = prof.nome;
      opt.dataset.instId = prof.instituicaoId || '';
      opt.textContent = `${prof.nome} ${prof.cref ? `(CREF: ${prof.cref})` : ''}`;
      inputAvaliador.appendChild(opt);
    });
  }

  function carregarDadosUsuario() {
    const usuario = GymTrack.getUsuario();
    if (usuario) {
      if (usuario.nome && inputAvaliador) {
        for (let i = 0; i < inputAvaliador.options.length; i++) {
          if (inputAvaliador.options[i].value === usuario.nome || inputAvaliador.options[i].text.includes(usuario.nome)) {
            inputAvaliador.selectedIndex = i;
            break;
          }
        }
      }
      if (usuario.cidade && !inputCidade.value) inputCidade.value = usuario.cidade;
      if (usuario.estado && !selectEstado.value) selectEstado.value = usuario.estado;

      const headerName = document.querySelector('.user-info .name');
      const headerRole = document.querySelector('.user-info .role');
      if (headerName && usuario.nome) headerName.textContent = usuario.nome;
      if (headerRole && usuario.papel) headerRole.textContent = usuario.papel;
    }
  }

  function carregarAlunosSelect() {
    const alunos = GymTrack.getAlunos();
    selectAluno.innerHTML = '<option value="">Selecione um aluno cadastrado no sistema...</option>';

    alunos.forEach(aluno => {
      const opt = document.createElement('option');
      opt.value = aluno.id;
      opt.textContent = `${aluno.nome} (Matrícula: ${aluno.matricula} • ${aluno.turma || 'Geral'})`;
      selectAluno.appendChild(opt);
    });
  }

  function atualizarCardAluno(alunoId) {
    if (!alunoId) {
      summaryCard.classList.remove('active');
      alunoSelecionadoAtual = null;
      if (summaryProfessor) summaryProfessor.textContent = '-';
      return;
    }

    const aluno = GymTrack.getAlunoById(alunoId);
    if (!aluno) {
      summaryCard.classList.remove('active');
      alunoSelecionadoAtual = null;
      if (summaryProfessor) summaryProfessor.textContent = '-';
      return;
    }

    alunoSelecionadoAtual = aluno;

    const partes = aluno.nome.trim().split(' ');
    const iniciais = partes.length > 1 ? (partes[0][0] + partes[partes.length - 1][0]).toUpperCase() : aluno.nome.substring(0, 2).toUpperCase();

    const avalsAnteriores = GymTrack.getAvaliacoesPorAluno(aluno.id);
    const avisoAvals = avalsAnteriores.length > 0 
      ? ` • <span style="color: var(--proesp-blue); font-weight: 700;">${avalsAnteriores.length} avaliação(ões) anterior(es)</span>` 
      : ' • Primeira avaliação';

    summaryAvatar.textContent = iniciais;
    summaryNome.textContent = aluno.nome;
    summaryMatricula.textContent = aluno.matricula;
    const sexoFormatado = aluno.sexo === 'M' ? 'Rapaz (M)' : aluno.sexo === 'F' ? 'Moça (F)' : 'Outro';
    summaryIdadeSexo.innerHTML = `${aluno.idade || 14} anos • ${sexoFormatado}${avisoAvals}`;
    summaryTurma.textContent = `${aluno.turma || '-'} • ${aluno.escola || '-'}`;
    
    if (summaryProfessor) {
      summaryProfessor.innerHTML = aluno.professorNome 
        ? `<strong style="color: var(--proesp-blue);">${aluno.professorNome}</strong>` 
        : '<span style="color: var(--text-muted);">Não vinculado</span>';
    }

    // Auto-selecionar o professor avaliador vinculado ao aluno
    if (inputAvaliador && (aluno.professorId || aluno.professorNome)) {
      for (let i = 0; i < inputAvaliador.options.length; i++) {
        const opt = inputAvaliador.options[i];
        if ((aluno.professorId && opt.dataset.id === aluno.professorId) ||
            (aluno.professorNome && (opt.dataset.nome === aluno.professorNome || opt.value === aluno.professorNome))) {
          inputAvaliador.selectedIndex = i;
          break;
        }
      }
    }

    // Auto-preencher cidade/estado com base na instituição vinculada ao aluno se disponível
    if (aluno.instituicaoId) {
      const inst = GymTrack.getInstituicaoById(aluno.instituicaoId);
      if (inst) {
        if (inst.cidade) inputCidade.value = inst.cidade;
        if (inst.estado) selectEstado.value = inst.estado;
      }
    }

    summaryCard.classList.add('active');
  }

  // Antropometria & PROESP-Br
  function configurarCalculoAntropometria() {
    inputMassa.addEventListener('input', atualizarIndicesAntropometricos);
    inputEstatura.addEventListener('input', atualizarIndicesAntropometricos);
    inputCintura.addEventListener('input', atualizarIndicesAntropometricos);
  }

  function atualizarIndicesAntropometricos() {
    const massa = parseFloat(inputMassa.value);
    const estatura = parseFloat(inputEstatura.value);
    const cintura = parseFloat(inputCintura.value);

    const idade = alunoSelecionadoAtual ? (alunoSelecionadoAtual.idade || 14) : 14;
    const sexo = alunoSelecionadoAtual ? (alunoSelecionadoAtual.sexo || 'M') : 'M';

    // IMC
    if (!isNaN(massa) && !isNaN(estatura) && estatura > 0) {
      const imc = GymTrack.calcularIMC(massa, estatura);
      calcImcEl.textContent = `${imc} kg/m²`;

      const classif = GymTrack.classificarSaudePROESP('imc', imc, idade, sexo);
      calcImcBadge.textContent = classif.status;
      calcImcBadge.className = 'badge ' + (classif.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco');
      calcImcCorte.textContent = classif.explicacao || '';
    } else {
      calcImcEl.textContent = '--';
      calcImcBadge.textContent = 'Aguardando massa e estatura';
      calcImcBadge.className = 'badge badge-primary';
      calcImcCorte.textContent = '';
    }

    // RCE
    if (!isNaN(cintura) && !isNaN(estatura) && estatura > 0) {
      const rce = GymTrack.calcularRelacaoCinturaEstatura(cintura, estatura);
      calcRceEl.textContent = rce;

      const classif = GymTrack.classificarSaudePROESP('rce', rce, idade, sexo);
      calcRceBadge.textContent = classif.status;
      calcRceBadge.className = 'badge ' + (classif.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco');
    } else {
      calcRceEl.textContent = '--';
      calcRceBadge.textContent = 'Aguardando cintura e estatura';
      calcRceBadge.className = 'badge badge-primary';
    }
  }

  // Testes Físicos com priorização automática e classificação de saúde
  function configurarTestesFisicos() {
    testesDefinicoes.forEach(t => {
      const t1Input = document.getElementById(`t1-${t.id}`);
      const t2Input = document.getElementById(`t2-${t.id}`);

      if (t1Input && t2Input) {
        const handler = () => calcularTeste(t);
        t1Input.addEventListener('input', handler);
        t2Input.addEventListener('input', handler);
      }
    });
  }

  function calcularTeste(t) {
    const t1Input = document.getElementById(`t1-${t.id}`);
    const t2Input = document.getElementById(`t2-${t.id}`);
    const resultBar = document.getElementById(`result-${t.id}`);
    const valSpan = document.getElementById(`val-${t.id}`);
    const healthBadge = document.getElementById(`badge-proesp-${t.id}`);

    const res = GymTrack.calcularMelhorTentativa(t1Input.value, t2Input.value, t.tipo);

    if (res.melhor !== null) {
      resultBar.classList.add('highlight');
      valSpan.innerHTML = `<strong>${res.melhor} ${t.unidade}</strong> <span style="font-size: 11px; opacity: 0.85; font-weight: 600;">(Tentativa ${res.tentativa})</span>`;

      // Classificação de Saúde e Desempenho Físico (RF18 e RF19)
      if (healthBadge) {
        const idade = alunoSelecionadoAtual ? (alunoSelecionadoAtual.idade || 14) : 14;
        const sexo = alunoSelecionadoAtual ? (alunoSelecionadoAtual.sexo || 'M') : 'M';
        const desemp = GymTrack.classificarDesempenhoPROESP(t.id, res.melhor, idade, sexo);

        if (t.temCriterioSaude) {
          const classif = GymTrack.classificarSaudePROESP(t.id, res.melhor, idade, sexo);
          const iconeSaude = classif.zona === 'saudavel' ? 'fa-heart-pulse' : 'fa-triangle-exclamation';
          healthBadge.innerHTML = `<i class="fa-solid ${iconeSaude}"></i> ${classif.status} • <span class="badge ${desemp.badgeClasse}" style="padding: 2px 7px; margin-left: 4px;"><i class="fa-solid ${desemp.icone || 'fa-check'}"></i> ${desemp.nivel}</span>`;
          healthBadge.className = `proesp-health-badge active ${classif.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco'}`;
        } else {
          healthBadge.innerHTML = `<span class="badge ${desemp.badgeClasse}" style="padding: 3px 10px; font-size: 11.5px; border-radius: 9999px;"><i class="fa-solid ${desemp.icone || 'fa-check'}"></i> <strong>${desemp.nivel}</strong> (${desemp.percentil})</span>`;
          healthBadge.className = `proesp-health-badge active`;
        }
      }
    } else {
      resultBar.classList.remove('highlight');
      valSpan.textContent = `-- ${t.unidade}`;
      if (healthBadge) healthBadge.className = 'proesp-health-badge';
    }
  }

  function recalcularTodosTestes() {
    testesDefinicoes.forEach(t => calcularTeste(t));
  }

  function salvarAvaliacaoHandler(e) {
    e.preventDefault();

    const alunoId = selectAluno.value;
    if (!alunoId) {
      alert('Por favor, selecione um aluno cadastrado no sistema.');
      selectAluno.focus();
      return;
    }

    const aluno = GymTrack.getAlunoById(alunoId);
    if (!aluno) {
      alert('Aluno não localizado.');
      return;
    }

    const massa = parseFloat(inputMassa.value);
    const estatura = parseFloat(inputEstatura.value);
    const envergadura = parseFloat(inputEnvergadura.value);
    const cintura = parseFloat(inputCintura.value);

    const imc = GymTrack.calcularIMC(massa, estatura);
    const rce = GymTrack.calcularRelacaoCinturaEstatura(cintura, estatura);

    const testesResultados = {};
    testesDefinicoes.forEach(t => {
      const t1Val = parseFloat(document.getElementById(`t1-${t.id}`).value) || null;
      const t2Val = parseFloat(document.getElementById(`t2-${t.id}`).value) || null;
      const melhorRes = GymTrack.calcularMelhorTentativa(t1Val, t2Val, t.tipo);

      testesResultados[t.id] = {
        t1: t1Val,
        t2: t2Val,
        melhor: melhorRes.melhor,
        tentativaVencedora: melhorRes.tentativa,
        unidade: t.unidade,
        tipo: t.tipo
      };
    });

    const inputCiclo = document.getElementById('etiqueta-ciclo');
    const selectedProfOption = inputAvaliador && inputAvaliador.selectedIndex >= 0 ? inputAvaliador.options[inputAvaliador.selectedIndex] : null;
    const profIdSalvo = selectedProfOption?.dataset?.id || aluno.professorId || '';
    const profNomeSalvo = selectedProfOption?.dataset?.nome || inputAvaliador.value.trim();

    const novaAvaliacao = {
      alunoId: aluno.id,
      alunoNome: aluno.nome,
      alunoMatricula: aluno.matricula,
      alunoTurma: aluno.turma,
      alunoIdade: aluno.idade,
      alunoSexo: aluno.sexo,
      instituicaoId: aluno.instituicaoId || '',
      escola: aluno.escola || '',
      avaliadorId: profIdSalvo,
      avaliadorNome: profNomeSalvo,
      cidade: inputCidade.value.trim(),
      estado: selectEstado.value,
      dataAvaliacao: inputData.value,
      etiquetaCiclo: inputCiclo ? inputCiclo.value : 'Avaliação Periódica',
      medidas: {
        massaCorporal: massa,
        estatura: estatura,
        envergadura: envergadura,
        perimetroCintura: cintura,
        imc: imc,
        relacaoCinturaEstatura: rce
      },
      testes: testesResultados,
      adaptada: checkAdaptada ? checkAdaptada.checked : false,
      tipoDeficiencia: (checkAdaptada && checkAdaptada.checked && selectDeficiencia) ? selectDeficiencia.value : '',
      detalhesAdaptacao: (checkAdaptada && checkAdaptada.checked && inputDetalhesAdaptacao) ? inputDetalhesAdaptacao.value.trim() : '',
      observacoes: document.getElementById('observacoes-avaliacao').value.trim()
    };

    // Contrato exato do Backend Spring Boot: AvaliacaoCreatedRequest + ResultadoTesteRequest
    const MAPA_ENUM_TESTE_BACKEND = {
      corrida6min: 'CORRIDA_6_MINUTOS',
      abdominais1min: 'ABDOMINAIS_1_MINUTO',
      corrida20m: 'CORRIDA_20_METROS',
      sentarAlcancar: 'FLEXIBILIDADE',
      arremessoMedBall: 'MEDICINE_BALL_2KG',
      saltoHorizontal: 'SALTO_HORIZONTAL',
      testeQuadrado: 'QUADRADO_4X4_METROS'
    };

    const testesRealizadosBackend = Object.entries(testesResultados)
      .filter(([, dados]) => dados.melhor !== null && dados.melhor > 0)
      .map(([idTeste, dados]) => ({
        tipoTeste: MAPA_ENUM_TESTE_BACKEND[idTeste],
        tentativa1: dados.t1,
        tentativa2: dados.t2,
        resultado: dados.melhor,
        tentativaVencedora: dados.tentativaVencedora
      }));

    const avaliacaoBackendPayload = {
      alunoId: aluno.id,
      professorId: profIdSalvo,
      cidade: inputCidade.value.trim(),
      estado: selectEstado.value,
      etiquetaCiclo: inputCiclo ? inputCiclo.value : 'Avaliação Periódica',
      peso: massa,
      altura: estatura,
      envergadura: envergadura,
      perimetroCintura: cintura,
      adaptada: checkAdaptada ? checkAdaptada.checked : false,
      tipoDeficiencia: (checkAdaptada && checkAdaptada.checked && selectDeficiencia) ? selectDeficiencia.value : null,
      detalhesAdaptacao: (checkAdaptada && checkAdaptada.checked && inputDetalhesAdaptacao) ? inputDetalhesAdaptacao.value.trim() : null,
      observacoes: document.getElementById('observacoes-avaliacao').value.trim() || null,
      testesRealizados: testesRealizadosBackend
    };
    window.__GYMTRACK_ULTIMA_AVALIACAO_BACKEND__ = avaliacaoBackendPayload;

    GymTrack.saveAvaliacao(novaAvaliacao);
    window.showToast('Avaliação física concluída e arquivada com sucesso!');

    setTimeout(() => {
      window.location.href = '../Historico/historico.html';
    }, 1200);
  }
});
