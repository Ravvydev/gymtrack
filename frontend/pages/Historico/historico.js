/**
 * GymTrack - Histórico e Comparador de Evolução Longitudinal PROESP-Br
 */

document.addEventListener('DOMContentLoaded', () => {
  // Abas
  const btnTabTodas = document.getElementById('btn-tab-todas');
  const btnTabEvolucao = document.getElementById('btn-tab-evolucao');
  const secaoTodas = document.getElementById('secao-todas-avaliacoes');
  const secaoEvolucao = document.getElementById('secao-comparativo-evolucao');

  // Elementos da lista geral
  const container = document.getElementById('lista-avaliacoes-container');
  const emptyState = document.getElementById('historico-empty');
  const totalLabel = document.getElementById('total-historico-label');
  const inputBusca = document.getElementById('busca-historico');
  const selectAlunoFiltro = document.getElementById('filtro-aluno-historico');
  const selectTurmaFiltro = document.getElementById('filtro-turma-historico');
  const inputDataInicio = document.getElementById('filtro-data-inicio');
  const inputDataFim = document.getElementById('filtro-data-fim');
  const btnExportarHistorico = document.getElementById('btn-exportar-historico-btn');

  // Elementos do comparativo de evolução
  const selectAlunoEvolucao = document.getElementById('select-aluno-evolucao');
  const selectAval1 = document.getElementById('select-aval-1');
  const selectAval2 = document.getElementById('select-aval-2');
  const evolutionContainer = document.getElementById('evolution-results-container');
  const singleWarning = document.getElementById('evolution-single-warning');
  const btnNovaAvalMesmoAluno = document.getElementById('btn-nova-aval-mesmo-aluno');
  const btnImprimirComparativo = document.getElementById('btn-imprimir-comparativo');

  // Modal Detalhes Individual
  const modalDetalhes = document.getElementById('modal-detalhes-avaliacao');
  const modalBody = document.getElementById('modal-detalhes-body');
  const btnFecharDetalhes = document.getElementById('btn-fechar-detalhes');
  const btnFecharDetalhesFooter = document.getElementById('btn-fechar-detalhes-footer');

  // Inicializar
  carregarFiltroAlunos();
  carregarFiltroTurmas();
  renderizarHistorico();
  carregarAlunosParaEvolucao();

  if (btnExportarHistorico) {
    btnExportarHistorico.addEventListener('click', () => {
      GymTrack.exportarAvaliacoesCSV();
      if (window.showToast) window.showToast('Relatório de avaliações exportado com sucesso!');
    });
  }

  // Verificar parâmetros na URL (?tab=evolucao&alunoId=xyz)
  const urlParams = new URLSearchParams(window.location.search);
  const tabParam = urlParams.get('tab');
  const alunoIdParam = urlParams.get('alunoId');

  if (tabParam === 'evolucao') {
    ativarAbaEvolucao();
    if (alunoIdParam) {
      selectAlunoEvolucao.value = alunoIdParam;
      atualizarComparativoDoAluno(alunoIdParam);
    }
  }

  // Eventos de Abas
  btnTabTodas.addEventListener('click', () => {
    btnTabTodas.classList.add('active');
    btnTabEvolucao.classList.remove('active');
    secaoTodas.style.display = 'block';
    secaoEvolucao.style.display = 'none';
  });

  btnTabEvolucao.addEventListener('click', ativarAbaEvolucao);

  function ativarAbaEvolucao() {
    btnTabEvolucao.classList.add('active');
    btnTabTodas.classList.remove('active');
    secaoTodas.style.display = 'none';
    secaoEvolucao.style.display = 'block';
    if (!selectAlunoEvolucao.value && selectAlunoEvolucao.options.length > 0) {
      selectAlunoEvolucao.selectedIndex = 0;
      atualizarComparativoDoAluno(selectAlunoEvolucao.value);
    }
  }

  // Eventos Busca Geral e Filtros (RF09)
  inputBusca.addEventListener('input', renderizarHistorico);
  selectAlunoFiltro.addEventListener('change', renderizarHistorico);
  if (selectTurmaFiltro) selectTurmaFiltro.addEventListener('change', renderizarHistorico);
  if (inputDataInicio) inputDataInicio.addEventListener('change', renderizarHistorico);
  if (inputDataFim) inputDataFim.addEventListener('change', renderizarHistorico);

  function fecharModalDetalhes() {
    modalDetalhes.classList.remove('active');
    document.body.classList.remove('printing-modal');
  }
  btnFecharDetalhes.addEventListener('click', fecharModalDetalhes);
  btnFecharDetalhesFooter.addEventListener('click', fecharModalDetalhes);
  modalDetalhes.addEventListener('click', (e) => {
    if (e.target === modalDetalhes) fecharModalDetalhes();
  });

  if (btnImprimirComparativo) {
    btnImprimirComparativo.addEventListener('click', () => window.print());
  }

  // Eventos do Comparador
  selectAlunoEvolucao.addEventListener('change', (e) => {
    atualizarComparativoDoAluno(e.target.value);
  });

  selectAval1.addEventListener('change', dispararComparacaoAtual);
  selectAval2.addEventListener('change', dispararComparacaoAtual);

  // -------------------------------------------------------------------------
  // SEÇÃO 1: LISTA GERAL
  // -------------------------------------------------------------------------
  function formatarData(dataStr) {
    if (!dataStr) return '-';
    const partes = dataStr.split('-');
    if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
    return dataStr;
  }

  function carregarFiltroTurmas() {
    if (!selectTurmaFiltro) return;
    const avals = GymTrack.getAvaliacoes();
    const alunos = GymTrack.getAlunos();
    const turmasSet = new Set();
    alunos.forEach(a => { if (a.turma) turmasSet.add(a.turma); });
    avals.forEach(a => { if (a.alunoTurma) turmasSet.add(a.alunoTurma); });

    selectTurmaFiltro.innerHTML = '<option value="todas">Todas as Turmas</option>';
    Array.from(turmasSet).sort().forEach(turma => {
      const opt = document.createElement('option');
      opt.value = turma;
      opt.textContent = turma;
      selectTurmaFiltro.appendChild(opt);
    });
  }

  function carregarFiltroAlunos() {
    const alunos = GymTrack.getAlunos();
    selectAlunoFiltro.innerHTML = '<option value="todos">Todos os estudantes</option>';
    alunos.forEach(aluno => {
      const opt = document.createElement('option');
      opt.value = aluno.id;
      opt.textContent = aluno.nome;
      selectAlunoFiltro.appendChild(opt);
    });
  }

  function renderizarHistorico() {
    const avaliacoes = GymTrack.getAvaliacoes();
    const busca = inputBusca.value.toLowerCase().trim();
    const filtroAluno = selectAlunoFiltro.value;
    const filtroTurma = selectTurmaFiltro ? selectTurmaFiltro.value : 'todas';
    const dataInicio = inputDataInicio ? inputDataInicio.value : '';
    const dataFim = inputDataFim ? inputDataFim.value : '';

    const filtradas = avaliacoes.filter(av => {
      const matchBusca = 
        (av.alunoNome && av.alunoNome.toLowerCase().includes(busca)) ||
        (av.cidade && av.cidade.toLowerCase().includes(busca)) ||
        (av.avaliadorNome && av.avaliadorNome.toLowerCase().includes(busca)) ||
        (av.alunoTurma && av.alunoTurma.toLowerCase().includes(busca));
      
      const matchAluno = filtroAluno === 'todos' || av.alunoId === filtroAluno;
      const matchTurma = filtroTurma === 'todas' || (av.alunoTurma && av.alunoTurma === filtroTurma);

      let matchData = true;
      if (dataInicio && av.dataAvaliacao < dataInicio) matchData = false;
      if (dataFim && av.dataAvaliacao > dataFim) matchData = false;

      return matchBusca && matchAluno && matchTurma && matchData;
    });

    totalLabel.textContent = `Mostrando ${filtradas.length} de ${avaliacoes.length} avaliações PROESP`;

    container.innerHTML = '';
    if (filtradas.length === 0) {
      emptyState.style.display = 'block';
      return;
    }

    emptyState.style.display = 'none';

    filtradas.forEach(av => {
      const item = document.createElement('div');
      item.className = 'history-card-item';

      const imc = av.medidas ? av.medidas.imc : '--';
      const testes = av.testes || {};
      const classifIMC = GymTrack.classificarSaudePROESP('imc', imc, av.alunoIdade || 14, av.alunoSexo || 'M');

      const cicloTag = av.etiquetaCiclo ? `<span class="badge badge-primary" style="margin-left: 6px;">${av.etiquetaCiclo}</span>` : '';
      const adaptadaTag = av.adaptada ? `<span class="badge badge-adaptada" style="margin-left: 6px;"><i class="fa-solid fa-universal-access"></i> Adaptada (${av.tipoDeficiencia || 'PcD'})</span>` : '';

      item.innerHTML = `
        <div class="history-card-header">
          <div class="history-student-info">
            <div class="student-avatar" style="width: 44px; height: 44px; font-size: 15px; background: var(--proesp-gradient); color: #fff;">
              ${av.alunoNome ? av.alunoNome.substring(0, 2).toUpperCase() : 'AL'}
            </div>
            <div>
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <h3 style="font-size: 16px; font-weight: 800; color: var(--text-primary);">${av.alunoNome}</h3>
                ${cicloTag}
                ${adaptadaTag}
              </div>
              <p style="font-size: 12px; color: var(--text-muted); margin-top: 2px;">
                Avaliador: <strong>${av.avaliadorNome || '-'}</strong> • ${av.cidade || '-'}/${av.estado || '-'} • Idade: <strong>${av.alunoIdade || 14} anos</strong>
              </p>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
            <span class="badge ${classifIMC.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco'}">
              <i class="fa-solid fa-heart-pulse"></i> ${classifIMC.status}
            </span>
            <span class="history-badge-date">
              <i class="fa-regular fa-calendar"></i> ${formatarData(av.dataAvaliacao)}
            </span>
            <a href="../Alunos/perfil.html?id=${av.alunoId}" class="btn btn-sm btn-primary" title="Abrir Perfil e Evolução do Aluno">
              <i class="fa-solid fa-user"></i> Ver Perfil
            </a>
            <button class="action-icon-btn delete btn-excluir-aval" data-id="${av.id}" title="Excluir">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </div>

        <div class="results-summary-grid">
          <div class="summary-pill">
            <span class="label">Massa / Altura</span>
            <span class="val">${av.medidas ? av.medidas.massaCorporal + ' kg / ' + av.medidas.estatura + ' cm' : '-'}</span>
          </div>
          <div class="summary-pill">
            <span class="label">IMC Oficial</span>
            <span class="val" style="color: var(--proesp-blue);">${imc} kg/m²</span>
          </div>
          <div class="summary-pill">
            <span class="label">Corrida 6 min</span>
            <span class="val">${testes.corrida6min ? testes.corrida6min.melhor + ' m' : '-'}</span>
          </div>
          <div class="summary-pill">
            <span class="label">Abdominais (1 min)</span>
            <span class="val">${testes.abdominais1min ? testes.abdominais1min.melhor + ' reps' : '-'}</span>
          </div>
          <div class="summary-pill">
            <span class="label">Corrida 20m</span>
            <span class="val">${testes.corrida20m ? testes.corrida20m.melhor + ' s' : '-'}</span>
          </div>
          <div class="summary-pill">
            <span class="label">Sentar e Alcançar</span>
            <span class="val">${testes.sentarAlcancar ? testes.sentarAlcancar.melhor + ' cm' : '-'}</span>
          </div>
        </div>

        <div class="history-footer">
          <span>Envergadura: <strong>${av.medidas ? av.medidas.envergadura + ' cm' : '-'}</strong> | Cintura: <strong>${av.medidas ? av.medidas.perimetroCintura + ' cm' : '-'}</strong> | RCE: <strong>${av.medidas ? av.medidas.relacaoCinturaEstatura : '-'}</strong></span>
          <span style="color: var(--zona-saudavel); font-weight: 700;"><i class="fa-solid fa-check"></i> 7 Testes com Duas Tentativas</span>
        </div>
      `;

      container.appendChild(item);
    });

    document.querySelectorAll('.btn-ver-detalhes').forEach(btn => {
      btn.addEventListener('click', () => abrirModalDetalhes(btn.getAttribute('data-id')));
    });

    document.querySelectorAll('.btn-abrir-evolucao-direta').forEach(btn => {
      btn.addEventListener('click', () => {
        const alunoId = btn.getAttribute('data-alunoid');
        ativarAbaEvolucao();
        selectAlunoEvolucao.value = alunoId;
        atualizarComparativoDoAluno(alunoId);
      });
    });

    document.querySelectorAll('.btn-excluir-aval').forEach(btn => {
      btn.addEventListener('click', () => excluirAvaliacao(btn.getAttribute('data-id')));
    });
  }

  // -------------------------------------------------------------------------
  // SEÇÃO 2: COMPARATIVO & EVOLUÇÃO LONGITUDINAL DO ALUNO
  // -------------------------------------------------------------------------
  function carregarAlunosParaEvolucao() {
    const alunos = GymTrack.getAlunos();
    selectAlunoEvolucao.innerHTML = '';

    alunos.forEach(aluno => {
      const avals = GymTrack.getAvaliacoesPorAluno(aluno.id);
      const opt = document.createElement('option');
      opt.value = aluno.id;
      opt.textContent = `${aluno.nome} (${avals.length} avaliações registradas)`;
      selectAlunoEvolucao.appendChild(opt);
    });

    if (alunos.length > 0) {
      atualizarComparativoDoAluno(alunos[0].id);
    }
  }

  function atualizarComparativoDoAluno(alunoId) {
    const avals = GymTrack.getAvaliacoesPorAluno(alunoId);

    if (btnNovaAvalMesmoAluno) {
      btnNovaAvalMesmoAluno.href = `../Avaliacao/avaliacao.html?alunoId=${alunoId}`;
    }

    if (avals.length < 2) {
      evolutionContainer.innerHTML = '';
      singleWarning.style.display = 'block';
      selectAval1.innerHTML = '<option value="">Sem avaliações suficientes</option>';
      selectAval2.innerHTML = '<option value="">Sem avaliações suficientes</option>';
      selectAval1.disabled = true;
      selectAval2.disabled = true;
      return;
    }

    singleWarning.style.display = 'none';
    selectAval1.disabled = false;
    selectAval2.disabled = false;

    // Preencher selects das avaliações
    selectAval1.innerHTML = '';
    selectAval2.innerHTML = '';

    avals.forEach((av, idx) => {
      const opt1 = document.createElement('option');
      opt1.value = av.id;
      opt1.textContent = `${formatarData(av.dataAvaliacao)} - ${av.etiquetaCiclo || 'Avaliação ' + (idx + 1)}`;
      selectAval1.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = av.id;
      opt2.textContent = `${formatarData(av.dataAvaliacao)} - ${av.etiquetaCiclo || 'Avaliação ' + (idx + 1)}`;
      selectAval2.appendChild(opt2);
    });

    // Por padrão: 1ª mais antiga e última mais recente
    selectAval1.selectedIndex = 0;
    selectAval2.selectedIndex = avals.length - 1;

    dispararComparacaoAtual();
  }

  function dispararComparacaoAtual() {
    const id1 = selectAval1.value;
    const id2 = selectAval2.value;

    if (!id1 || !id2) return;

    if (id1 === id2) {
      evolutionContainer.innerHTML = `
        <div class="card" style="text-align: center; padding: 30px; color: var(--text-muted);">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 32px; color: #f59e0b; margin-bottom: 10px;"></i>
          <p>Você selecionou a mesma avaliação nos dois campos. Escolha duas datas diferentes para analisar o progresso.</p>
        </div>
      `;
      return;
    }

    const comparativo = GymTrack.compararAvaliacoes(id1, id2);
    renderizarPainelComparativo(comparativo);
  }

  function renderizarPainelComparativo(comp) {
    if (!comp) return;

    const av1 = comp.av1;
    const av2 = comp.av2;
    const m = comp.medidasComparadas;
    const testes = comp.testesComparados;

    // Badge formatador de delta
    const getBadgeDelta = (deltaObj, unidade = '', inverterCor = false) => {
      if (!deltaObj || deltaObj.diff === undefined) return '<span class="delta-badge neutral">-</span>';
      
      if (deltaObj.estavel) {
        return `<span class="delta-badge neutral"><i class="fa-solid fa-arrows-left-right"></i> Estável (${deltaObj.sinalDiff} ${unidade})</span>`;
      }

      const isPositivo = deltaObj.melhorou;
      const icone = isPositivo ? 'fa-arrow-up' : 'fa-arrow-down';
      const classe = isPositivo ? 'positive' : 'negative';

      return `
        <span class="delta-badge ${classe}">
          <i class="fa-solid ${icone}"></i> ${deltaObj.sinalDiff} ${unidade} (${deltaObj.sinalPct})
        </span>
      `;
    };

    // Montar linhas da tabela de testes
    let testesRowsHtml = '';
    let barsHtml = '';

    testes.forEach(t => {
      const v1Formatado = t.val1 !== null ? `${t.val1} ${t.unidade}` : '-';
      const v2Formatado = t.val2 !== null ? `${t.val2} ${t.unidade}` : '-';

      testesRowsHtml += `
        <tr>
          <td>
            <strong>${t.nome}</strong>
            <small style="display: block; color: var(--text-muted); font-size: 11px;">
              ${t.tipo === 'menor' ? 'Critério: Menor tempo é melhoria' : 'Critério: Maior valor é melhoria'}
            </small>
          </td>
          <td><span style="font-weight: 700; color: #475569;">${v1Formatado}</span></td>
          <td><span style="font-weight: 800; color: var(--proesp-blue);">${v2Formatado}</span></td>
          <td>${getBadgeDelta(t, t.unidade)}</td>
        </tr>
      `;

      // Barras comparativas visuais (normalizadas para 100%)
      const maxVal = Math.max(t.val1 || 1, t.val2 || 1) * 1.15;
      const w1 = Math.min(Math.round(((t.val1 || 0) / maxVal) * 100), 100);
      const w2 = Math.min(Math.round(((t.val2 || 0) / maxVal) * 100), 100);

      barsHtml += `
        <div class="bar-compare-row">
          <div class="bar-compare-label">
            <span>${t.nome}</span>
            <span>
              <strong style="color: #64748b;">${v1Formatado}</strong> &rarr; <strong style="color: var(--proesp-blue);">${v2Formatado}</strong>
            </span>
          </div>
          <div class="bar-tracks">
            <div class="bar-track" title="Avaliação Base: ${v1Formatado}">
              <div class="bar-fill-av1" style="width: ${w1}%;"></div>
            </div>
            <div class="bar-track" title="Avaliação Recente: ${v2Formatado}">
              <div class="bar-fill-av2" style="width: ${w2}%;"></div>
            </div>
          </div>
        </div>
      `;
    });

    // Parecer textual pedagógico
    const parecer = comp.indiceEvolucaoGeral >= 60
      ? `O estudante <strong>${av2.alunoNome}</strong> apresentou <strong>evolução excelente e expressiva</strong>, obtendo melhoria em <strong>${comp.testesMelhoradosCount} de ${comp.testesTotalCount}</strong> capacidades físicas motoras avaliadas (${comp.indiceEvolucaoGeral}% de aproveitamento). Houve crescimento de estatura de ${m.estatura.sinalDiff} cm e ganho significativo nas capacidades motoras chave do PROESP-Br.`
      : `O estudante <strong>${av2.alunoNome}</strong> manteve estabilidade funcional geral com melhorias pontuais em <strong>${comp.testesMelhoradosCount} de ${comp.testesTotalCount}</strong> testes. Recomenda-se reforço nos estímulos aeróbicos e posturais nas aulas práticas.`;

    evolutionContainer.innerHTML = `
      <!-- KPIs de Evolução -->
      <div class="evolution-kpi-grid">
        <div class="evolution-kpi-card success">
          <span class="kpi-title">Taxa de Progresso Motor</span>
          <span class="kpi-val" style="color: var(--zona-saudavel);">${comp.indiceEvolucaoGeral}%</span>
          <span class="kpi-sub" style="color: var(--zona-saudavel);">${comp.testesMelhoradosCount} de ${comp.testesTotalCount} testes com melhoria</span>
        </div>

        <div class="evolution-kpi-card">
          <span class="kpi-title">Crescimento em Estatura</span>
          <span class="kpi-val">${m.estatura.sinalDiff} cm</span>
          <span class="kpi-sub" style="color: var(--text-muted);">${m.estatura.val1} cm &rarr; ${m.estatura.val2} cm</span>
        </div>

        <div class="evolution-kpi-card">
          <span class="kpi-title">Variação de Massa Corporal</span>
          <span class="kpi-val">${m.massa.sinalDiff} kg</span>
          <span class="kpi-sub" style="color: var(--text-muted);">IMC: ${m.imc.val1} &rarr; ${m.imc.val2} kg/m²</span>
        </div>

        <div class="evolution-kpi-card success">
          <span class="kpi-title">Corrida 6 min (Aeróbico)</span>
          <span class="kpi-val" style="color: var(--proesp-blue);">${comp.testesComparados[0].sinalDiff} m</span>
          <span class="kpi-sub" style="color: var(--zona-saudavel);">${comp.testesComparados[0].sinalPct} de ganho</span>
        </div>
      </div>

      <!-- Tabela Comparativa Lado a Lado -->
      <div class="card" style="margin-bottom: 24px;">
        <div class="card-header-flex">
          <div>
            <h3 class="card-title"><i class="fa-solid fa-code-compare"></i> Comparativo Longitudinal Detalhado</h3>
            <p class="card-subtitle">
              Comparando: <strong>${formatarData(av1.dataAvaliacao)}</strong> vs. <strong>${formatarData(av2.dataAvaliacao)}</strong>
            </p>
          </div>
          <span class="badge badge-primary"><i class="fa-solid fa-graduation-cap"></i> Padrão PROESP-Br</span>
        </div>

        <!-- Dimensão Antropométrica -->
        <h4 style="font-size: 14px; font-weight: 800; color: var(--proesp-blue); margin: 16px 0 8px 0;">
          1. Dimensão Corporal e Antropometria
        </h4>
        <div class="table-responsive">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Medida Corporal</th>
                <th>1ª Avaliação (${formatarData(av1.dataAvaliacao)})</th>
                <th>2ª Avaliação (${formatarData(av2.dataAvaliacao)})</th>
                <th>Variação (Δ)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Massa Corporal (Peso)</strong></td>
                <td>${m.massa.val1} kg</td>
                <td><strong>${m.massa.val2} kg</strong></td>
                <td>${getBadgeDelta(m.massa, 'kg')}</td>
              </tr>
              <tr>
                <td><strong>Estatura (Altura)</strong></td>
                <td>${m.estatura.val1} cm</td>
                <td><strong>${m.estatura.val2} cm</strong></td>
                <td>${getBadgeDelta(m.estatura, 'cm')}</td>
              </tr>
              <tr>
                <td><strong>Envergadura</strong></td>
                <td>${m.envergadura.val1} cm</td>
                <td><strong>${m.envergadura.val2} cm</strong></td>
                <td>${getBadgeDelta(m.envergadura, 'cm')}</td>
              </tr>
              <tr>
                <td><strong>Perímetro da Cintura</strong></td>
                <td>${m.cintura.val1} cm</td>
                <td><strong>${m.cintura.val2} cm</strong></td>
                <td>${getBadgeDelta(m.cintura, 'cm')}</td>
              </tr>
              <tr>
                <td><strong>Índice de Massa Corporal (IMC)</strong></td>
                <td>${m.imc.val1} kg/m²</td>
                <td><strong>${m.imc.val2} kg/m²</strong></td>
                <td>${getBadgeDelta(m.imc, 'kg/m²')}</td>
              </tr>
              <tr>
                <td><strong>Razão Cintura-Estatura (RCE)</strong></td>
                <td>${m.rce.val1}</td>
                <td><strong>${m.rce.val2}</strong></td>
                <td>${getBadgeDelta(m.rce, '')}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Capacidades Físicas Motoras -->
        <h4 style="font-size: 14px; font-weight: 800; color: var(--proesp-blue); margin: 24px 0 8px 0;">
          2. Bateria dos 7 Testes Físicos Motores
        </h4>
        <div class="table-responsive">
          <table class="compare-table">
            <thead>
              <tr>
                <th>Capacidade / Teste Físico</th>
                <th>1ª Avaliação (${formatarData(av1.dataAvaliacao)})</th>
                <th>2ª Avaliação (${formatarData(av2.dataAvaliacao)})</th>
                <th>Evolução Real (Δ)</th>
              </tr>
            </thead>
            <tbody>
              ${testesRowsHtml}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Gráfico Comparativo em Barras -->
      <div class="card evolution-bars-card" style="margin-bottom: 24px;">
        <div class="card-header-flex">
          <div>
            <h3 class="card-title"><i class="fa-solid fa-chart-column"></i> Visualização Gráfica da Evolução Motora</h3>
            <p class="card-subtitle">
              Comparação visual das marcas obtidas em cada capacidade motora
            </p>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; font-size: 12px; font-weight: 700;">
            <span style="display: flex; align-items: center; gap: 6px;">
              <span style="width: 12px; height: 12px; background: #93c5fd; border-radius: 3px;"></span> 1ª Avaliação
            </span>
            <span style="display: flex; align-items: center; gap: 6px;">
              <span style="width: 12px; height: 12px; background: var(--proesp-blue); border-radius: 3px;"></span> 2ª Avaliação
            </span>
          </div>
        </div>

        <div class="bars-compare-container">
          ${barsHtml}
        </div>
      </div>

      <!-- Parecer Pedagógico Oficial -->
      <div class="pedagogical-statement-box">
        <h4><i class="fa-solid fa-file-signature"></i> Parecer Diagnóstico Pedagógico PROESP-Br</h4>
        <p>${parecer}</p>
        <div style="margin-top: 14px; padding-top: 10px; border-top: 1px dashed #bfdbfe; font-size: 12px; color: #1e40af; display: flex; justify-content: space-between;">
          <span>Professor Avaliador: <strong>${av2.avaliadorNome || 'Prof. de Educação Física'}</strong></span>
          <span>Data da Emissão: <strong>${new Date().toLocaleDateString('pt-BR')}</strong></span>
        </div>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // MODAL INDIVIDUAL
  // -------------------------------------------------------------------------
  function abrirModalDetalhes(id) {
    const av = GymTrack.getAvaliacaoById(id);
    if (!av) return;

    const m = av.medidas || {};
    const t = av.testes || {};
    const idade = av.alunoIdade || 14;
    const sexo = av.alunoSexo || 'M';

    const mapaTestes = [
      { id: 'corrida6min', nome: '1. Corrida / Caminhada de 6 Minutos (Resistência Cardiorrespiratória)' },
      { id: 'abdominais1min', nome: '2. Abdominais em 1 Minuto (Resistência Muscular Localizada)' },
      { id: 'corrida20m', nome: '3. Corrida de 20 Metros (Velocidade de Deslocamento)' },
      { id: 'sentarAlcancar', nome: '4. Sentar e Alcançar (Flexibilidade da Cadeia Posterior)' },
      { id: 'arremessoMedBall', nome: '5. Arremesso de Medicine Ball 2kg (Potência Superior e Saúde Óssea)' },
      { id: 'saltoHorizontal', nome: '6. Salto Horizontal (Potência e Impulsão Inferior)' },
      { id: 'testeQuadrado', nome: '7. Teste do Quadrado 4x4 Metros (Agilidade e Mudança de Direção)' }
    ];

    let rowsHtml = '';
    mapaTestes.forEach(item => {
      const obj = t[item.id] || {};
      const t1 = obj.t1 !== undefined && obj.t1 !== null ? obj.t1 : '-';
      const t2 = obj.t2 !== undefined && obj.t2 !== null ? obj.t2 : '-';
      const melhor = obj.melhor !== undefined && obj.melhor !== null ? obj.melhor : '-';
      const unid = obj.unidade || '';
      const tentVenc = obj.tentativaVencedora ? `(Tentativa ${obj.tentativaVencedora})` : '';

      let badgesHtml = '';
      if (melhor !== '-') {
        const desemp = GymTrack.classificarDesempenhoPROESP(item.id, melhor, idade, sexo);
        badgesHtml += `<span class="badge ${desemp.badgeClasse}" title="Norma PROESP: ${desemp.percentil}"><i class="fa-solid ${desemp.icone || 'fa-check'}"></i> ${desemp.nivel}</span>`;
      }
      // Critério de Saúde oficial PROESP-Br aplica-se a Corrida 6min e Sentar e Alcançar
      if (['corrida6min', 'sentarAlcancar'].includes(item.id) && melhor !== '-') {
        const classif = GymTrack.classificarSaudePROESP(item.id, melhor, idade, sexo);
        const iconeSaude = classif.zona === 'saudavel' ? 'fa-heart-pulse' : 'fa-triangle-exclamation';
        badgesHtml += `<span class="badge ${classif.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco'}"><i class="fa-solid ${iconeSaude}"></i> ${classif.status}</span>`;
      }

      rowsHtml += `
        <tr>
          <td style="font-weight: 600; color: var(--text-primary); font-size: 13.5px;">${item.nome}</td>
          <td style="color: var(--text-secondary); font-size: 13px;">${t1} ${unid}</td>
          <td style="color: var(--text-secondary); font-size: 13px;">${t2} ${unid}</td>
          <td class="marca-cell">
            <div class="marca-val-wrap">
              <span class="marca-num">${melhor} ${unid}</span>
              ${tentVenc ? `<span class="marca-tentativa">${tentVenc.replace(/[()]/g, '')}</span>` : ''}
            </div>
            ${badgesHtml ? `<div class="marca-badges-wrap">${badgesHtml}</div>` : ''}
          </td>
        </tr>
      `;
    });

    const classifIMC = GymTrack.classificarSaudePROESP('imc', m.imc, idade, sexo);
    const classifRCE = GymTrack.classificarSaudePROESP('rce', m.relacaoCinturaEstatura, idade, sexo);
    const alunoReg = GymTrack.getAlunos().find(a => a.id === av.alunoId || a.nome === av.alunoNome) || {};
    const profReg = GymTrack.getProfessores().find(p => p.id === av.avaliadorId || p.nome === av.avaliadorNome);
    const nomeProf = av.avaliadorNome || alunoReg.professorNome || 'Professor Responsável';
    const crefProf = profReg && profReg.cref ? `CREF: ${profReg.cref}` : 'Docente de Educação Física';

    modalBody.innerHTML = `
      <div class="boletim-oficial-print" style="border: 2px solid #0f172a; padding: 20px; border-radius: 8px; background: #ffffff; color: #0f172a;">
        <div style="background: linear-gradient(135deg, #0f172a, #1e3a8a); color: #fff; padding: 16px 18px; border-radius: 8px; margin-bottom: 14px;">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
            <div>
              <span style="font-size: 10.5px; text-transform: uppercase; color: #fbbf24; font-weight: 800; letter-spacing: 0.5px;">Projeto Esporte Brasil • PROESP-Br 2021</span>
              <h3 style="font-size: 18px; font-weight: 800; margin-top: 2px; color: #ffffff;">${av.alunoNome}</h3>
              <p style="font-size: 12px; color: #cbd5e1; margin-top: 3px;">
                Idade: <strong>${idade} anos</strong> | Sexo: <strong>${sexo === 'M' ? 'Rapaz (M)' : 'Moça (F)'}</strong> | Turma: <strong>${av.alunoTurma || alunoReg.turma || 'Geral'}</strong>
              </p>
            </div>
            <div style="text-align: right; font-size: 11.5px; color: #cbd5e1; line-height: 1.5;">
              <div>Data: <strong style="color: #ffffff;">${formatarData(av.dataAvaliacao)}</strong></div>
              <div>Local: <strong style="color: #ffffff;">${av.cidade || '-'}/${av.estado || '-'}</strong></div>
              <div>Avaliador: <strong style="color: #ffffff;">${nomeProf}</strong></div>
            </div>
          </div>
        </div>

        <h4 style="font-size: 13px; font-weight: 800; text-transform: uppercase; margin: 10px 0 6px 0; color: #1d4ed8;">
          <i class="fa-solid fa-ruler-combined"></i> 1. Dimensão Corporal e Antropometria
        </h4>
        <div class="results-summary-grid" style="padding-top: 0; margin-bottom: 14px;">
          <div class="summary-pill"><span class="label">Massa</span><span class="val">${m.massaCorporal || '-'} kg</span></div>
          <div class="summary-pill"><span class="label">Estatura</span><span class="val">${m.estatura || '-'} cm</span></div>
          <div class="summary-pill"><span class="label">Envergadura</span><span class="val">${m.envergadura || '-'} cm</span></div>
          <div class="summary-pill"><span class="label">Cintura</span><span class="val">${m.perimetroCintura || '-'} cm</span></div>
          <div class="summary-pill">
            <span class="label">IMC Oficial</span>
            <span class="val" style="color: var(--proesp-blue);">${m.imc || '-'} kg/m²</span>
            <span class="badge ${classifIMC.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco'}" style="margin-top: 3px;">${classifIMC.status}</span>
          </div>
          <div class="summary-pill">
            <span class="label">Razão Cint./Est.</span>
            <span class="val">${m.relacaoCinturaEstatura || '-'}</span>
            <span class="badge ${classifRCE.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco'}" style="margin-top: 3px;">${classifRCE.status}</span>
          </div>
        </div>

        <h4 style="font-size: 13px; font-weight: 800; text-transform: uppercase; margin: 10px 0 6px 0; color: #1d4ed8;">
          <i class="fa-solid fa-stopwatch-20"></i> 2. Desempenho nos 7 Testes Físicos Motores (2 Tentativas)
        </h4>
        <div class="boletim-table-wrap" style="overflow-x: auto; width: 100%; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); margin-bottom: 12px;">
          <table class="detail-table" style="margin-top: 0;">
            <thead>
              <tr>
                <th>Teste Motor (Manual PROESP-Br)</th>
                <th>Tentativa 1</th>
                <th>Tentativa 2</th>
                <th>Melhor Marca & Classificação</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        ${av.observacoes ? `
          <div style="margin-top: 10px; padding: 10px 12px; background: #fffbeb; border-radius: 6px; border: 1px solid #fde68a; break-inside: avoid;">
            <strong style="font-size: 11.5px; color: #92400e;"><i class="fa-solid fa-comment-dots"></i> Anotações do Avaliador:</strong>
            <p style="font-size: 11.5px; color: #78350f; margin-top: 3px; line-height: 1.45;">${av.observacoes}</p>
          </div>
        ` : ''}

        <div class="boletim-assinaturas" style="border-top: 1px dashed #cbd5e1; padding-top: 10px; margin-top: 12px;">
          <div class="boletim-assinaturas-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 32px; text-align: center; font-size: 11px; color: #0f172a; margin-top: 24px;">
            <div style="border-top: 1px solid #0f172a; padding-top: 5px;">
              <strong>${nomeProf}</strong><br>
              <span>${crefProf}</span>
            </div>
            <div style="border-top: 1px solid #0f172a; padding-top: 5px;">
              <strong>Assinatura do Pai / Responsável Legal</strong><br>
              <span>Ciente do Boletim de Saúde Escolar (LGPD Art. 14)</span>
            </div>
          </div>
        </div>
      </div>
    `;

    modalDetalhes.classList.add('active');
    document.body.classList.add('printing-modal');
  }

  function excluirAvaliacao(id) {
    if (confirm('Tem certeza que deseja excluir este registro de avaliação física PROESP?')) {
      GymTrack.deleteAvaliacao(id);
      renderizarHistorico();
      carregarAlunosParaEvolucao();
      window.showToast('Avaliação removida com sucesso.', 'danger');
    }
  }
});
