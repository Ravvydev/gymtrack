/**
 * GymTrack - Perfil do Aluno e Comparativo de Evolução (JavaScript)
 */

document.addEventListener('DOMContentLoaded', () => {
  // Elementos do Topo
  const pAvatar = document.getElementById('p-avatar');
  const pNome = document.getElementById('p-nome');
  const pMatricula = document.getElementById('p-matricula');
  const pIdadeSexo = document.getElementById('p-idade-sexo');
  const pTurma = document.getElementById('p-turma');
  const pProfessor = document.getElementById('p-professor');
  const pStatus = document.getElementById('p-status');
  const btnAvaliarDireto = document.getElementById('btn-avaliar-direto');
  const btnEditarAluno = document.getElementById('btn-editar-aluno-perfil');
  const countAvals = document.getElementById('count-p-avaliacoes');

  // Abas
  const tabBtns = document.querySelectorAll('.profile-tab-btn');
  const tabPanes = document.querySelectorAll('.profile-tab-pane');

  // Lista de avaliações
  const avalsContainer = document.getElementById('lista-avaliacoes-aluno-container');
  const avalsEmpty = document.getElementById('empty-avaliacoes-aluno');
  const btnEmptyAvaliar = document.getElementById('btn-empty-avaliar');

  // Comparador
  const selectAv1 = document.getElementById('perfil-select-av1');
  const selectAv2 = document.getElementById('perfil-select-av2');
  const comparativoConteudo = document.getElementById('perfil-comparativo-conteudo');
  const comparativoInsuficiente = document.getElementById('perfil-comparativo-insuficiente');
  const btnAvaliarSegunda = document.getElementById('btn-perfil-avaliar-segunda');

  // Modal Detalhes
  const modalDetalhes = document.getElementById('modal-perfil-detalhes');
  const modalBody = document.getElementById('modal-perfil-detalhes-body');
  const btnFecharModal = document.getElementById('btn-fechar-perfil-modal');
  const btnFecharModalFooter = document.getElementById('btn-fechar-perfil-modal-footer');

  // Obter ID da URL
  const urlParams = new URLSearchParams(window.location.search);
  let alunoId = urlParams.get('id');

  const alunos = GymTrack.getAlunos();
  if (!alunoId && alunos.length > 0) {
    alunoId = alunos[0].id;
  }

  const aluno = GymTrack.getAlunoById(alunoId);
  if (!aluno) {
    alert('Aluno não encontrado.');
    window.location.href = 'alunos.html';
    return;
  }

  // Inicializar Perfil
  carregarDadosAluno(aluno);
  carregarAvaliacoesDoAluno(aluno.id);
  configurarComparador(aluno.id);

  const btnExportarPerfil = document.getElementById('btn-exportar-perfil-csv');
  if (btnExportarPerfil) {
    btnExportarPerfil.addEventListener('click', () => {
      const avals = GymTrack.getAvaliacoesPorAluno(aluno.id);
      const cabecalhos = [
        'ID Avaliação', 'Data', 'Ciclo', 'Aluno', 'Idade', 'Sexo', 'Turma', 'Cidade/UF', 'Avaliador',
        'Massa (kg)', 'Estatura (cm)', 'Envergadura (cm)', 'Cintura (cm)', 'IMC (kg/m²)', 'Zona IMC', 'RCE', 'Zona RCE',
        'Corrida 6 min (m)', 'Abdominais 1 min (reps)', 'Corrida 20m (s)', 'Sentar e Alcançar (cm)',
        'Medicine Ball (cm)', 'Salto Horizontal (cm)', 'Quadrado 4x4 (s)', 'Adaptada (PcD)', 'Observações'
      ];
      const linhas = avals.map(av => {
        const m = av.medidas || {};
        const t = av.testes || {};
        const classifIMC = GymTrack.classificarSaudePROESP('imc', m.imc, av.alunoIdade || 14, av.alunoSexo || 'M');
        const classifRCE = GymTrack.classificarSaudePROESP('rce', m.relacaoCinturaEstatura, av.alunoIdade || 14, av.alunoSexo || 'M');
        return [
          av.id, av.dataAvaliacao, av.etiquetaCiclo || 'Padrão', av.alunoNome, av.alunoIdade, av.alunoSexo, av.alunoTurma || '-', `${av.cidade}/${av.estado}`, av.avaliadorNome,
          m.massaCorporal, m.estatura, m.envergadura, m.perimetroCintura, m.imc, classifIMC.status, m.relacaoCinturaEstatura, classifRCE.status,
          t.corrida6min ? t.corrida6min.melhor : '-',
          t.abdominais1min ? t.abdominais1min.melhor : '-',
          t.corrida20m ? t.corrida20m.melhor : '-',
          t.sentarAlcancar ? t.sentarAlcancar.melhor : '-',
          t.arremessoMedBall ? t.arremessoMedBall.melhor : '-',
          t.saltoHorizontal ? t.saltoHorizontal.melhor : '-',
          t.testeQuadrado ? t.testeQuadrado.melhor : '-',
          av.adaptada ? `Sim (${av.tipoDeficiencia || 'Adaptada'})` : 'Não',
          av.observacoes || '-'
        ];
      });
      GymTrack.exportarTabelaCSV(`historico_${aluno.nome.replace(/\s+/g, '_').toLowerCase()}.csv`, cabecalhos, linhas);
      if (window.showToast) window.showToast(`Histórico de ${aluno.nome} exportado com sucesso!`);
    });
  }

  // Botão Gerar Ficha Oficial / Boletim Escolar (PDF)
  const btnGerarFicha = document.getElementById('btn-gerar-ficha-perfil');
  if (btnGerarFicha) {
    btnGerarFicha.addEventListener('click', () => {
      const avals = GymTrack.getAvaliacoesPorAluno(aluno.id);
      if (!avals || avals.length === 0) {
        if (window.showToast) window.showToast('Este estudante não possui avaliações físicas para gerar a ficha.', 'warning');
        return;
      }
      abrirModalFichaIndividual(avals[avals.length - 1].id);
    });
  }

  // Eventos de Abas
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetId = btn.getAttribute('data-tab');
      const targetPane = document.getElementById(targetId);
      if (targetPane) targetPane.classList.add('active');
    });
  });

  // Eventos de Ação
  btnAvaliarDireto.href = `../Avaliacao/avaliacao.html?alunoId=${aluno.id}`;
  if (btnEmptyAvaliar) btnEmptyAvaliar.href = `../Avaliacao/avaliacao.html?alunoId=${aluno.id}`;
  if (btnAvaliarSegunda) btnAvaliarSegunda.href = `../Avaliacao/avaliacao.html?alunoId=${aluno.id}`;

  btnEditarAluno.addEventListener('click', () => {
    window.location.href = `alunos.html?editarId=${aluno.id}`;
  });

  // Modal Fechar
  function fecharModalDetalhes() {
    modalDetalhes.classList.remove('active');
    document.body.classList.remove('printing-modal');
  }
  btnFecharModal.addEventListener('click', fecharModalDetalhes);
  btnFecharModalFooter.addEventListener('click', fecharModalDetalhes);
  modalDetalhes.addEventListener('click', (e) => {
    if (e.target === modalDetalhes) fecharModalDetalhes();
  });

  // Comparador selects change
  selectAv1.addEventListener('change', atualizarComparacaoSelecionada);
  selectAv2.addEventListener('change', atualizarComparacaoSelecionada);

  // -------------------------------------------------------------------------
  // FUNÇÕES DE CARREGAMENTO
  // -------------------------------------------------------------------------
  function formatarData(dataStr) {
    if (!dataStr) return '-';
    const partes = dataStr.split('-');
    if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
    return dataStr;
  }

  function getIniciais(nome) {
    if (!nome) return 'AL';
    const partes = nome.trim().split(' ');
    if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function carregarDadosAluno(a) {
    pAvatar.textContent = getIniciais(a.nome);
    pNome.textContent = a.nome;
    pMatricula.innerHTML = `<i class="fa-solid fa-id-card"></i> Matrícula: <strong>${a.matricula || '-'}</strong>`;
    
    const sexoFormatado = a.sexo === 'M' ? 'Rapaz (M)' : a.sexo === 'F' ? 'Moça (F)' : 'Outro';
    pIdadeSexo.innerHTML = `<i class="fa-solid fa-user"></i> <strong>${a.idade || 14} anos</strong> • ${sexoFormatado}`;
    pTurma.innerHTML = `<i class="fa-solid fa-school"></i> <strong>${a.turma || 'Geral'}</strong> (${a.escola || 'Escola'})`;
    if (pProfessor) {
      pProfessor.innerHTML = `<i class="fa-solid fa-chalkboard-user"></i> <strong>${a.professorNome || 'Professor não vinculado'}</strong>`;
    }
    
    pStatus.textContent = a.status || 'Ativo';
    pStatus.className = `badge ${a.status === 'Ativo' ? 'badge-saudavel' : 'badge-warning'}`;
  }

  function carregarAvaliacoesDoAluno(id) {
    const avals = GymTrack.getAvaliacoesPorAluno(id);
    countAvals.textContent = avals.length;

    if (avals.length === 0) {
      avalsEmpty.style.display = 'block';
      avalsContainer.innerHTML = '';
      return;
    }

    avalsEmpty.style.display = 'none';
    avalsContainer.innerHTML = '';

    // Mostrar da mais recente para a mais antiga na lista de visualização
    const avalsDesc = [...avals].reverse();

    avalsDesc.forEach((av, idx) => {
      const card = document.createElement('div');
      card.className = 'eval-item-card';

      const m = av.medidas || {};
      const t = av.testes || {};
      const classifIMC = GymTrack.classificarSaudePROESP('imc', m.imc, av.alunoIdade || 14, av.alunoSexo || 'M');
      const adaptadaTag = av.adaptada ? `<span class="badge badge-adaptada"><i class="fa-solid fa-universal-access"></i> Adaptada (${av.tipoDeficiencia || 'PcD'})</span>` : '';

      card.innerHTML = `
        <div class="eval-item-header">
          <div class="eval-item-cycle">
            <i class="fa-solid fa-calendar-check" style="color: var(--proesp-blue);"></i>
            <span>${av.etiquetaCiclo || 'Avaliação ' + (avals.length - idx)}</span>
            <span class="badge ${classifIMC.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco'}">
              ${classifIMC.status}
            </span>
            ${adaptadaTag}
          </div>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="history-badge-date">
              <i class="fa-regular fa-calendar"></i> ${formatarData(av.dataAvaliacao)}
            </span>
            <button class="btn btn-sm btn-outline-primary btn-ver-ficha-perfil" data-id="${av.id}">
              <i class="fa-solid fa-eye"></i> Ficha Detalhada
            </button>
          </div>
        </div>

        <div class="eval-metrics-strip">
          <div class="eval-mini-metric">
            <span class="label">Massa / Altura</span>
            <span class="val">${m.massaCorporal || '-'} kg / ${m.estatura || '-'} cm</span>
          </div>
          <div class="eval-mini-metric">
            <span class="label">IMC Oficial</span>
            <span class="val" style="color: var(--proesp-blue);">${m.imc || '-'} kg/m²</span>
          </div>
          <div class="eval-mini-metric">
            <span class="label">Corrida 6 min</span>
            <span class="val">${t.corrida6min ? t.corrida6min.melhor + ' m' : '-'}</span>
          </div>
          <div class="eval-mini-metric">
            <span class="label">Abdominais</span>
            <span class="val">${t.abdominais1min ? t.abdominais1min.melhor + ' reps' : '-'}</span>
          </div>
          <div class="eval-mini-metric">
            <span class="label">Corrida 20m</span>
            <span class="val">${t.corrida20m ? t.corrida20m.melhor + ' s' : '-'}</span>
          </div>
          <div class="eval-mini-metric">
            <span class="label">Sentar e Alcançar</span>
            <span class="val">${t.sentarAlcancar ? t.sentarAlcancar.melhor + ' cm' : '-'}</span>
          </div>
        </div>
      `;

      avalsContainer.appendChild(card);
    });

    document.querySelectorAll('.btn-ver-ficha-perfil').forEach(btn => {
      btn.addEventListener('click', () => abrirModalFichaIndividual(btn.getAttribute('data-id')));
    });
  }

  // -------------------------------------------------------------------------
  // COMPARADOR INTERNO DO PERFIL
  // -------------------------------------------------------------------------
  function configurarComparador(id) {
    const avals = GymTrack.getAvaliacoesPorAluno(id);

    if (avals.length < 2) {
      comparativoInsuficiente.style.display = 'block';
      comparativoConteudo.innerHTML = '';
      selectAv1.disabled = true;
      selectAv2.disabled = true;
      return;
    }

    comparativoInsuficiente.style.display = 'none';
    selectAv1.disabled = false;
    selectAv2.disabled = false;

    selectAv1.innerHTML = '';
    selectAv2.innerHTML = '';

    avals.forEach((av, idx) => {
      const opt1 = document.createElement('option');
      opt1.value = av.id;
      opt1.textContent = `${formatarData(av.dataAvaliacao)} - ${av.etiquetaCiclo || 'Avaliação ' + (idx + 1)}`;
      selectAv1.appendChild(opt1);

      const opt2 = document.createElement('option');
      opt2.value = av.id;
      opt2.textContent = `${formatarData(av.dataAvaliacao)} - ${av.etiquetaCiclo || 'Avaliação ' + (idx + 1)}`;
      selectAv2.appendChild(opt2);
    });

    selectAv1.selectedIndex = 0;
    selectAv2.selectedIndex = avals.length - 1;

    atualizarComparacaoSelecionada();
  }

  function atualizarComparacaoSelecionada() {
    const id1 = selectAv1.value;
    const id2 = selectAv2.value;

    if (!id1 || !id2) return;

    if (id1 === id2) {
      comparativoConteudo.innerHTML = `
        <div class="card" style="text-align: center; padding: 26px; color: var(--text-muted);">
          <i class="fa-solid fa-triangle-exclamation" style="font-size: 28px; color: #f59e0b; margin-bottom: 8px;"></i>
          <p>Escolha duas avaliações em datas diferentes para verificar a evolução.</p>
        </div>
      `;
      return;
    }

    const comp = GymTrack.compararAvaliacoes(id1, id2);
    renderizarResultadoComparacaoPerfil(comp);
  }

  function renderizarResultadoComparacaoPerfil(comp) {
    if (!comp) return;

    const av1 = comp.av1;
    const av2 = comp.av2;
    const m = comp.medidasComparadas;
    const testes = comp.testesComparados;

    const getBadgeDelta = (deltaObj, unidade = '') => {
      if (!deltaObj || deltaObj.diff === undefined) return '<span class="delta-badge neutral">-</span>';
      if (deltaObj.estavel) return `<span class="delta-badge neutral">Estável</span>`;
      
      const isPositivo = deltaObj.melhorou;
      const icone = isPositivo ? 'fa-arrow-up' : 'fa-arrow-down';
      const classe = isPositivo ? 'positive' : 'negative';

      return `
        <span class="delta-badge ${classe}">
          <i class="fa-solid ${icone}"></i> ${deltaObj.sinalDiff} ${unidade} (${deltaObj.sinalPct})
        </span>
      `;
    };

    let testesRowsCleanHtml = '';
    testes.forEach(t => {
      const v1Txt = t.val1 !== null ? `${t.val1} ${t.unidade}` : '-';
      const v2Txt = t.val2 !== null ? `${t.val2} ${t.unidade}` : '-';

      testesRowsCleanHtml += `
        <div class="clean-compare-row">
          <div class="clean-compare-test">
            <strong>${t.nome}</strong>
            <span>${t.tipo === 'menor' ? 'Menor tempo = melhoria' : 'Maior valor = melhoria'}</span>
          </div>
          <div class="clean-compare-vals">
            <div class="val-box">
              <span class="tag">1ª Aval</span>
              <span class="num">${v1Txt}</span>
            </div>
            <i class="fa-solid fa-arrow-right" style="color: var(--text-light); font-size: 11px;"></i>
            <div class="val-box">
              <span class="tag">2ª Aval</span>
              <span class="num" style="color: var(--proesp-blue);">${v2Txt}</span>
            </div>
            <div>
              ${getBadgeDelta(t, t.unidade)}
            </div>
          </div>
        </div>
      `;
    });

    comparativoConteudo.innerHTML = `
      <!-- KPIs Rápidos Mobile -->
      <div class="perfil-kpi-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; margin-bottom: 20px;">
        <div class="card" style="padding: 14px; border-left: 4px solid var(--zona-saudavel);">
          <span style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Aproveitamento</span>
          <div style="font-size: 22px; font-weight: 800; color: var(--zona-saudavel); margin-top: 2px;">${comp.indiceEvolucaoGeral}%</div>
          <small style="color: var(--text-muted); font-size: 11px;">${comp.testesMelhoradosCount} de ${comp.testesTotalCount} com ganho</small>
        </div>

        <div class="card" style="padding: 14px; border-left: 4px solid var(--proesp-blue);">
          <span style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Crescimento</span>
          <div style="font-size: 22px; font-weight: 800; color: var(--proesp-blue); margin-top: 2px;">${m.estatura.sinalDiff} cm</div>
          <small style="color: var(--text-muted); font-size: 11px;">${m.estatura.val1} &rarr; ${m.estatura.val2} cm</small>
        </div>

        <div class="card" style="padding: 14px; border-left: 4px solid #f59e0b;">
          <span style="font-size: 11px; font-weight: 700; color: var(--text-muted); text-transform: uppercase;">Corrida 6 min</span>
          <div style="font-size: 22px; font-weight: 800; color: #b45309; margin-top: 2px;">${comp.testesComparados[0].sinalDiff} m</div>
          <small style="color: var(--text-muted); font-size: 11px;">Resistência Aeróbica</small>
        </div>
      </div>

      <!-- Lista Comparativa Limpa dos 7 Testes -->
      <div class="card" style="padding: 0; overflow: hidden; margin-bottom: 20px;">
        <div style="padding: 16px 20px; border-bottom: 1px solid var(--border-subtle); display: flex; justify-content: space-between; align-items: center;">
          <h3 style="font-size: 15px; font-weight: 800; color: var(--text-primary);"><i class="fa-solid fa-stopwatch-20" style="color: var(--proesp-blue);"></i> Comparativo das Capacidades Motoras</h3>
          <span style="font-size: 12px; color: var(--text-muted); font-weight: 700;">${formatarData(av1.dataAvaliacao)} &rarr; ${formatarData(av2.dataAvaliacao)}</span>
        </div>
        <div>
          ${testesRowsCleanHtml}
        </div>
      </div>

      <!-- Medidas Corporais -->
      <div class="card" style="padding: 18px; margin-bottom: 20px;">
        <h4 style="font-size: 14px; font-weight: 800; color: var(--proesp-blue); margin-bottom: 14px;"><i class="fa-solid fa-ruler-combined"></i> Dimensão Antropométrica</h4>
        <div class="perfil-antropo-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px;">
          <div style="background: #f8fafc; padding: 10px; border-radius: 8px;">
            <span style="font-size: 11px; color: var(--text-muted); font-weight: 700;">Massa Corporal</span>
            <div style="font-size: 14px; font-weight: 800; margin-top: 2px;">${m.massa.val1} &rarr; ${m.massa.val2} kg ${getBadgeDelta(m.massa, 'kg')}</div>
          </div>
          <div style="background: #f8fafc; padding: 10px; border-radius: 8px;">
            <span style="font-size: 11px; color: var(--text-muted); font-weight: 700;">IMC</span>
            <div style="font-size: 14px; font-weight: 800; margin-top: 2px;">${m.imc.val1} &rarr; ${m.imc.val2} kg/m² ${getBadgeDelta(m.imc, '')}</div>
          </div>
          <div style="background: #f8fafc; padding: 10px; border-radius: 8px;">
            <span style="font-size: 11px; color: var(--text-muted); font-weight: 700;">Cintura</span>
            <div style="font-size: 14px; font-weight: 800; margin-top: 2px;">${m.cintura.val1} &rarr; ${m.cintura.val2} cm ${getBadgeDelta(m.cintura, 'cm')}</div>
          </div>
        </div>
      </div>

      <!-- Botão Impressão -->
      <div class="no-print" style="text-align: right;">
        <button class="btn btn-outline" onclick="window.print()">
          <i class="fa-solid fa-print"></i> Imprimir Comparativo de Evolução
        </button>
      </div>
    `;
  }

  // -------------------------------------------------------------------------
  // MODAL INDIVIDUAL COMPLETO
  // -------------------------------------------------------------------------
  function abrirModalFichaIndividual(id) {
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
    const profReg = GymTrack.getProfessores().find(p => p.id === (av.avaliadorId || aluno.professorId) || p.nome === (av.avaliadorNome || aluno.professorNome));
    const nomeInstituicao = aluno.escola || av.escola || 'Instituição de Ensino';
    const localInstituicao = (av.cidade && av.estado) ? `${av.cidade}/${av.estado} • Departamento de Educação Física` : 'Departamento de Educação Física';
    const nomeProf = av.avaliadorNome || aluno.professorNome || 'Professor Responsável';
    const crefProf = profReg && profReg.cref ? `CREF: ${profReg.cref}` : 'Docente de Educação Física';

    modalBody.innerHTML = `
      <div class="boletim-oficial-print" style="border: 2px solid #0f172a; padding: 20px; border-radius: 8px; background: #ffffff; color: #0f172a;">
        
        <!-- Cabeçalho Institucional & PROESP-Br -->
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 12px; margin-bottom: 14px;">
          <div>
            <h2 style="font-size: 16px; font-weight: 800; color: #0f172a; margin: 0; text-transform: uppercase;">${nomeInstituicao}</h2>
            <span style="font-size: 12px; font-weight: 700; color: #1d4ed8;">${localInstituicao}</span>
          </div>
          <div style="text-align: right;">
            <span style="background: #1d4ed8; color: #ffffff; padding: 4px 10px; font-size: 11px; font-weight: 800; border-radius: 4px; text-transform: uppercase;">
              PROESP-Br 2021
            </span>
            <small style="display: block; font-size: 10px; color: #64748b; margin-top: 3px;">Projeto Esporte Brasil • UFRGS</small>
          </div>
        </div>

        <div style="text-align: center; margin-bottom: 14px;">
          <h3 style="font-size: 15px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin: 0; color: #0f172a;">
            BOLETIM ESCOLAR INDIVIDUAL DE APTIDÃO FÍSICA E SAÚDE
          </h3>
          <span style="font-size: 11.5px; color: #475569; font-weight: 600;">Ciclo Avaliativo: ${av.etiquetaCiclo || 'Avaliação Periódica'}</span>
        </div>

        <!-- Identificação do Estudante e Avaliador -->
        <div style="background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 14px; margin-bottom: 14px; font-size: 12px; line-height: 1.6;">
          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 8px;">
            <div><strong>Estudante:</strong> <span>${av.alunoNome || aluno.nome}</span></div>
            <div><strong>Matrícula:</strong> <span>${aluno.matricula || '-'}</span></div>
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 8px; margin-top: 3px;">
            <div><strong>Turma / Série:</strong> <span>${aluno.turma || '-'}</span></div>
            <div><strong>Turno:</strong> <span>${aluno.turno || '-'}</span></div>
            <div><strong>Idade / Sexo:</strong> <span>${idade} anos • ${sexo === 'M' ? 'Masculino (M)' : 'Feminino (F)'}</span></div>
          </div>
          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 8px; margin-top: 3px;">
            <div><strong>Professor Responsável:</strong> <span>${nomeProf}${profReg && profReg.cref ? ` (${crefProf})` : ''}</span></div>
            <div><strong>Data da Avaliação:</strong> <span>${formatarData(av.dataAvaliacao)}</span></div>
          </div>
        </div>

        <!-- 1. Medidas Antropométricas -->
        <h4 style="font-size: 13px; font-weight: 800; text-transform: uppercase; margin: 12px 0 6px 0; color: #1d4ed8;">
          1. Medidas Antropométricas e Indicadores de Saúde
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
        </div>

        <!-- 2. Testes Físico-Motores -->
        <h4 style="font-size: 13px; font-weight: 800; text-transform: uppercase; margin: 12px 0 6px 0; color: #1d4ed8;">
          2. Desempenho nos 7 Testes Físico-Motores (Normas PROESP-Br)
        </h4>
        <div class="boletim-table-wrap" style="overflow-x: auto; width: 100%; border-radius: var(--radius-sm); border: 1px solid var(--border-subtle); margin-bottom: 14px;">
          <table class="detail-table" style="margin-top: 0; width: 100%; border-collapse: collapse; font-size: 12px;">
            <thead>
              <tr style="background: #f1f5f9;">
                <th style="padding: 6px 8px; border: 1px solid #cbd5e1;">Teste Motor</th>
                <th style="padding: 6px 8px; border: 1px solid #cbd5e1;">Tentativa 1</th>
                <th style="padding: 6px 8px; border: 1px solid #cbd5e1;">Tentativa 2</th>
                <th style="padding: 6px 8px; border: 1px solid #cbd5e1;">Melhor Marca & Classificação</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <!-- 3. Parecer Pedagógico e Assinaturas Oficiais -->
        <div class="boletim-assinaturas" style="border-top: 1px dashed #cbd5e1; padding-top: 12px; margin-top: 14px;">
          <p style="font-size: 11.5px; color: #475569; margin-bottom: 20px; line-height: 1.5;">
            <strong>Parecer do Docente:</strong> ${av.observacoes || 'Avaliação realizada em conformidade com o Manual de Medidas e Testes PROESP-Br (UFRGS) para acompanhamento longitudinal da aptidão física escolar.'}
          </p>
          <div class="boletim-assinaturas-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 32px; text-align: center; font-size: 11.5px; color: #0f172a; margin-top: 28px;">
            <div style="border-top: 1px solid #0f172a; padding-top: 6px;">
              <strong>${nomeProf}</strong><br>
              <span>${crefProf}</span>
            </div>
            <div style="border-top: 1px solid #0f172a; padding-top: 6px;">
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
});
