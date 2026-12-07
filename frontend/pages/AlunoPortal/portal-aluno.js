/**
 * GymTrack - Lógica do Portal do Estudante
 * Baseado nas Normas Oficiais PROESP-Br (UFRGS / CNPq)
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!window.GymTrack) return;
  window.GymTrack.init();

  // 1. Identificar o Aluno Atual
  const usuario = window.GymTrack.getUsuario() || {};
  const todosAlunos = window.GymTrack.getAlunos();
  
  // Se logado como aluno específico, usa ele; senão usa o Gabriel Torres (IFAL) como aluno padrão
  let alunoAtual = todosAlunos.find(a => 
    (usuario.email && a.email && a.email.toLowerCase() === usuario.email.toLowerCase()) ||
    (usuario.nome && a.nome && a.nome.toLowerCase() === usuario.nome.toLowerCase())
  );

  if (!alunoAtual) {
    alunoAtual = todosAlunos[0] || null;
  }

  if (!alunoAtual) {
    document.getElementById('hero-nome').textContent = (usuario && usuario.nome && usuario.nome !== 'Usuário') ? usuario.nome : 'Nenhum estudante cadastrado';
    document.getElementById('hero-subtitle').textContent = 'Cadastre um estudante ou complete seu perfil para visualizar resultados.';
    document.getElementById('badge-status-saude').textContent = 'Sem dados';
    document.getElementById('badge-status-saude').className = 'badge badge-primary';
    document.getElementById('zone-banner').className = 'health-banner-zone';
    document.getElementById('zone-icon').className = 'fa-solid fa-clock icon-zone';
    document.getElementById('zone-title').textContent = 'Nenhuma avaliação registrada';
    document.getElementById('zone-text').textContent = 'Assim que seu professor registrar sua avaliação física PROESP-Br, seus indicadores aparecerão aqui.';
    document.getElementById('evolution-card').style.display = 'none';
    const cycleTag = document.getElementById('test-cycle-tag');
    if (cycleTag) cycleTag.textContent = 'Sem avaliações';
    document.getElementById('tests-list-container').innerHTML = `
      <p style="text-align: center; color: var(--text-muted); padding: 24px 0; font-size: 13.5px;">
        Nenhum teste motor registrado ainda.
      </p>
    `;
    return;
  }

  // 2. Preencher dados de identificação do Aluno
  document.getElementById('hero-nome').textContent = alunoAtual.nome;
  document.getElementById('hero-subtitle').textContent = alunoAtual.escola || 'Instituição não informada';
  document.getElementById('hero-avatar').textContent = getIniciais(alunoAtual.nome);
  document.getElementById('hero-matricula').innerHTML = `<i class="fa-solid fa-id-card"></i> Matrícula: ${alunoAtual.matricula || '-'}`;
  document.getElementById('hero-turma').innerHTML = `<i class="fa-solid fa-users"></i> ${alunoAtual.turma || 'Turma não inf.'} (${alunoAtual.turno || '-'})`;
  document.getElementById('hero-professor').innerHTML = `<i class="fa-solid fa-chalkboard-user"></i> ${alunoAtual.professorNome || 'Professor não informado'}`;
  document.getElementById('header-student-turma').innerHTML = `<i class="fa-solid fa-graduation-cap"></i> ${alunoAtual.turma || 'Estudante'}`;

  // 3. Buscar avaliações deste Aluno
  const avaliacoes = window.GymTrack.getAvaliacoesPorAluno(alunoAtual.id);
  const totalAvaliacoes = avaliacoes.length;

  // Avaliação mais recente e mais antiga para evolução
  const avalRecente = totalAvaliacoes > 0 ? avaliacoes[totalAvaliacoes - 1] : null;
  const avalAntiga = totalAvaliacoes > 1 ? avaliacoes[0] : null;

  // 4. Preencher Indicadores de Saúde e Antropometria
  if (avalRecente) {
    const m = avalRecente.medidas || {};
    const idade = avalRecente.alunoIdade || alunoAtual.idade || 16;
    const sexo = avalRecente.alunoSexo || alunoAtual.sexo || 'M';

    document.getElementById('val-peso').textContent = m.massaCorporal ? `${m.massaCorporal} kg` : '-';
    document.getElementById('val-altura').textContent = m.estatura ? `${m.estatura} cm` : '-';
    document.getElementById('val-cintura').textContent = m.perimetroCintura ? `${m.perimetroCintura} cm` : '-';
    document.getElementById('val-imc').textContent = m.imc ? `${m.imc} kg/m²` : '-';

    const classifIMC = window.GymTrack.classificarSaudePROESP('imc', m.imc, idade, sexo);
    const badgeSaude = document.getElementById('badge-status-saude');
    const zoneBanner = document.getElementById('zone-banner');
    const zoneIcon = document.getElementById('zone-icon');
    const zoneTitle = document.getElementById('zone-title');
    const zoneText = document.getElementById('zone-text');

    if (classifIMC.zona === 'saudavel') {
      badgeSaude.className = 'badge badge-saudavel';
      badgeSaude.textContent = 'Zona Saudável';
      zoneBanner.className = 'health-banner-zone saudavel';
      zoneIcon.className = 'fa-solid fa-circle-check icon-zone';
      zoneTitle.textContent = 'Aptidão Física Recomendada (Zona Saudável)';
      zoneText.textContent = `Seus índices corporais (IMC de ${m.imc} kg/m²) estão dentro dos padrões saudáveis de proteção à saúde cardiovascular recomendados pelo PROESP-Br.`;
    } else {
      badgeSaude.className = 'badge badge-risco';
      badgeSaude.textContent = 'Zona de Risco à Saúde';
      zoneBanner.className = 'health-banner-zone risco';
      zoneIcon.className = 'fa-solid fa-triangle-exclamation icon-zone';
      zoneTitle.textContent = 'Atenção aos Indicadores de Saúde';
      zoneText.textContent = `Seu IMC atual (${m.imc} kg/m²) está fora do ponto de corte recomendado. Converse com ${alunoAtual.professorNome || 'seu professor'} para orientações de atividades físicas.`;
    }

    // 5. Preencher os 7 Testes Motores
    const testCycleTag = document.getElementById('test-cycle-tag');
    if (testCycleTag) {
      testCycleTag.textContent = avalRecente.etiquetaCiclo || 'Última Avaliação';
    }
    renderizarTestesMotores(avalRecente, idade, sexo);

    // 6. Configurar Evolução
    const evolutionCard = document.getElementById('evolution-card');
    const evolutionDesc = document.getElementById('evolution-desc');
    if (totalAvaliacoes >= 2) {
      evolutionCard.style.display = 'flex';
      evolutionDesc.innerHTML = `
        Você possui <strong>${totalAvaliacoes} avaliações físicas registradas</strong> (${formatarData(avalAntiga.dataAvaliacao)} até ${formatarData(avalRecente.dataAvaliacao)}). Abra sua ficha oficial para conferir o histórico detalhado.
      `;
    } else if (totalAvaliacoes === 1) {
      evolutionCard.style.display = 'flex';
      evolutionDesc.innerHTML = `
        Primeira bateria diagnóstica registrada com sucesso em <strong>${formatarData(avalRecente.dataAvaliacao)}</strong>! Aguarde o 2º ciclo para acompanhar seu comparativo de evolução.
      `;
    } else {
      evolutionCard.style.display = 'none';
    }

  } else {
    // Aluno sem avaliações cadastradas ainda
    document.getElementById('val-peso').textContent = '-';
    document.getElementById('val-altura').textContent = '-';
    document.getElementById('val-cintura').textContent = '-';
    document.getElementById('val-imc').textContent = '-';
    const testCycleTag = document.getElementById('test-cycle-tag');
    if (testCycleTag) testCycleTag.textContent = 'Sem avaliações';
    document.getElementById('badge-status-saude').textContent = 'Pendente';
    document.getElementById('badge-status-saude').className = 'badge badge-warning';
    document.getElementById('zone-banner').className = 'health-banner-zone';
    document.getElementById('zone-icon').className = 'fa-solid fa-clock icon-zone';
    document.getElementById('zone-title').textContent = 'Nenhuma avaliação realizada ainda';
    document.getElementById('zone-text').textContent = `${alunoAtual.professorNome || 'Seu professor'} em breve registrará sua primeira bateria de testes PROESP-Br.`;
    document.getElementById('evolution-card').style.display = 'none';
    document.getElementById('tests-list-container').innerHTML = `
      <p style="text-align: center; color: var(--text-muted); padding: 24px 0; font-size: 13.5px;">
        <i class="fa-solid fa-clock" style="font-size: 28px; color: #cbd5e1; display: block; margin-bottom: 8px;"></i>
        Aguardando a realização da primeira bateria de testes motores com seu professor.
      </p>
    `;
  }

  // 7. Funções do Modal de Ficha Oficial (Boletim)
  const modalBoletim = document.getElementById('modal-boletim-proesp');
  const btnAbrirTop = document.getElementById('btn-imprimir-boletim-top');
  const btnAbrirHero = document.getElementById('btn-hero-ficha');
  const btnAbrirComparativo = document.getElementById('btn-ver-comparativo-modal');
  const btnFecharModal = document.getElementById('btn-fechar-modal-boletim');
  const btnFecharRodape = document.getElementById('btn-fechar-boletim-rodape');

  window.abrirBoletimModal = function() {
    if (!avalRecente) {
      window.showToast('Nenhuma avaliação cadastrada ainda para emissão de boletim.', 'warning');
      return;
    }
    preencherBoletimOficial(alunoAtual, avalRecente);
    modalBoletim.classList.add('active');
    document.body.classList.add('printing-modal');
  };

  if (btnAbrirTop) btnAbrirTop.addEventListener('click', window.abrirBoletimModal);
  if (btnAbrirHero) btnAbrirHero.addEventListener('click', window.abrirBoletimModal);
  if (btnAbrirComparativo) btnAbrirComparativo.addEventListener('click', window.abrirBoletimModal);

  function fecharBoletim() {
    modalBoletim.classList.remove('active');
    document.body.classList.remove('printing-modal');
  }

  if (btnFecharModal) btnFecharModal.addEventListener('click', fecharBoletim);
  if (btnFecharRodape) btnFecharRodape.addEventListener('click', fecharBoletim);
  modalBoletim.addEventListener('click', (e) => {
    if (e.target === modalBoletim) fecharBoletim();
  });

  // -------------------------------------------------------------------------
  // FUNÇÕES AUXILIARES
  // -------------------------------------------------------------------------
  function renderizarTestesMotores(aval, idade, sexo) {
    const container = document.getElementById('tests-list-container');
    const t = aval.testes || {};

    const listaTestes = [
      { id: 'corrida6min', nome: 'Corrida / Caminhada 6 Minutos', cat: 'Resistência Cardiorrespiratória', icon: 'fa-person-running', val: t.corrida6min ? t.corrida6min.melhor : '-', unid: 'm' },
      { id: 'abdominais1min', nome: 'Abdominais em 1 Minuto', cat: 'Força e Resistência Abdominal', icon: 'fa-child', val: t.abdominais1min ? t.abdominais1min.melhor : '-', unid: 'reps' },
      { id: 'sentarAlcancar', nome: 'Sentar e Alcançar (Flexibilidade)', cat: 'Flexibilidade Corporal', icon: 'fa-person', val: t.sentarAlcancar ? t.sentarAlcancar.melhor : '-', unid: 'cm' },
      { id: 'saltoHorizontal', nome: 'Salto Horizontal em Distância', cat: 'Potência de Membros Inferiores', icon: 'fa-arrow-up-right-dots', val: t.saltoHorizontal ? t.saltoHorizontal.melhor : '-', unid: 'cm' },
      { id: 'arremessoMedBall', nome: 'Arremesso de Medicine Ball', cat: 'Força Explosiva de Membros Superiores', icon: 'fa-volleyball', val: t.arremessoMedBall ? t.arremessoMedBall.melhor : '-', unid: 'cm' },
      { id: 'corrida20m', nome: 'Corrida de 20 Metros', cat: 'Velocidade de Deslocamento', icon: 'fa-stopwatch-20', val: t.corrida20m ? t.corrida20m.melhor : '-', unid: 's' },
      { id: 'testeQuadrado', nome: 'Teste do Quadrado 4x4m', cat: 'Agilidade e Mudança de Direção', icon: 'fa-vector-square', val: t.testeQuadrado ? t.testeQuadrado.melhor : '-', unid: 's' }
    ];

    container.innerHTML = '';

    listaTestes.forEach(item => {
      let badgeHtml = '';
      if (item.val !== '-') {
        const desemp = window.GymTrack.classificarDesempenhoPROESP(item.id, item.val, idade, sexo);
        badgeHtml = `<span class="badge ${desemp.badgeClasse}" title="Norma PROESP: ${desemp.percentil}"><i class="fa-solid ${desemp.icone || 'fa-trophy'}"></i> ${desemp.nivel}</span>`;
      } else {
        badgeHtml = `<span class="badge badge-desempenho-fraco">Não avaliado</span>`;
      }

      const div = document.createElement('div');
      div.className = 'test-student-item';
      div.innerHTML = `
        <div class="test-student-title">
          <div class="test-student-icon">
            <i class="fa-solid ${item.icon}"></i>
          </div>
          <div>
            <div class="test-student-name">${item.nome}</div>
            <div class="test-student-category">${item.cat}</div>
          </div>
        </div>
        <div class="test-student-result">
          <span class="test-student-mark">${item.val} ${item.unid}</span>
          ${badgeHtml}
        </div>
      `;
      container.appendChild(div);
    });
  }

  function preencherBoletimOficial(aluno, aval) {
    const m = aval.medidas || {};
    const t = aval.testes || {};
    const idade = aval.alunoIdade || aluno.idade || 16;
    const sexo = aval.alunoSexo || aluno.sexo || 'M';

    const profReg = window.GymTrack.getProfessores().find(p => p.id === (aval.avaliadorId || aluno.professorId) || p.nome === (aval.avaliadorNome || aluno.professorNome));
    const nomeProf = aval.avaliadorNome || aluno.professorNome || 'Professor Responsável';
    const crefTexto = profReg && profReg.cref ? `CREF: ${profReg.cref}` : 'Docente de Educação Física';

    const elInst = document.getElementById('bol-instituicao');
    const elInstSub = document.getElementById('bol-inst-sub');
    const elParecer = document.getElementById('bol-parecer');
    const elAssProf = document.getElementById('bol-assinatura-prof');
    const elAssCref = document.getElementById('bol-assinatura-cref');

    if (elInst) elInst.textContent = aluno.escola || aval.escola || 'Instituição de Ensino';
    if (elInstSub) elInstSub.textContent = (aval.cidade && aval.estado) ? `${aval.cidade}/${aval.estado} • Departamento de Educação Física` : 'Departamento de Educação Física';
    if (elParecer) elParecer.innerHTML = `<strong>Parecer do Docente:</strong> ${aval.observacoes || 'Avaliação realizada em conformidade com o Manual de Medidas e Testes PROESP-Br (UFRGS).'}`;
    if (elAssProf) elAssProf.textContent = nomeProf;
    if (elAssCref) elAssCref.textContent = crefTexto;

    document.getElementById('bol-nome').textContent = aluno.nome;
    document.getElementById('bol-matricula').textContent = aluno.matricula || '-';
    document.getElementById('bol-turma').textContent = aluno.turma || '-';
    document.getElementById('bol-turno').textContent = aluno.turno || '-';
    document.getElementById('bol-idade-sexo').textContent = `${idade} anos • ${sexo === 'M' ? 'Masculino (M)' : 'Feminino (F)'}`;
    document.getElementById('bol-prof').textContent = `${nomeProf}${profReg && profReg.cref ? ` (${crefTexto})` : ''}`;
    document.getElementById('bol-data').textContent = formatarData(aval.dataAvaliacao);

    // Antropometria
    document.getElementById('bol-massa').textContent = m.massaCorporal ? `${m.massaCorporal} kg` : '-';
    document.getElementById('bol-estatura').textContent = m.estatura ? `${m.estatura} cm` : '-';
    document.getElementById('bol-envergadura').textContent = m.envergadura ? `${m.envergadura} cm` : '-';
    document.getElementById('bol-cintura').textContent = m.perimetroCintura ? `${m.perimetroCintura} cm` : '-';
    document.getElementById('bol-imc').textContent = m.imc ? `${m.imc} kg/m²` : '-';

    const classifIMC = window.GymTrack.classificarSaudePROESP('imc', m.imc, idade, sexo);
    const elClassif = document.getElementById('bol-classif-saude');
    elClassif.textContent = classifIMC.status.toUpperCase();
    elClassif.style.color = classifIMC.zona === 'saudavel' ? '#059669' : '#dc2626';

    // Tabela de Testes do Boletim
    const tbody = document.getElementById('bol-tabela-testes');
    tbody.innerHTML = '';

    const configs = [
      { id: 'corrida6min', nome: '1. Aptidão Cardiorrespiratória (Corrida 6 min)', t: t.corrida6min, unid: 'm' },
      { id: 'abdominais1min', nome: '2. Resistência Muscular Abdominal (1 min)', t: t.abdominais1min, unid: 'reps' },
      { id: 'sentarAlcancar', nome: '3. Flexibilidade (Sentar e Alcançar)', t: t.sentarAlcancar, unid: 'cm' },
      { id: 'saltoHorizontal', nome: '4. Potência de Membros Inferiores (Salto)', t: t.saltoHorizontal, unid: 'cm' },
      { id: 'arremessoMedBall', nome: '5. Força de Membros Superiores (Medicine Ball)', t: t.arremessoMedBall, unid: 'cm' },
      { id: 'corrida20m', nome: '6. Velocidade de Deslocamento (20m)', t: t.corrida20m, unid: 's' },
      { id: 'testeQuadrado', nome: '7. Agilidade (Quadrado 4x4m)', t: t.testeQuadrado, unid: 's' }
    ];

    configs.forEach(c => {
      const dado = c.t || {};
      const t1 = dado.t1 !== undefined ? dado.t1 : '-';
      const t2 = dado.t2 !== undefined ? dado.t2 : '-';
      const melhor = dado.melhor !== undefined ? dado.melhor : '-';

      let nivelStr = '-';
      let percentilStr = '-';
      if (melhor !== '-') {
        const desemp = window.GymTrack.classificarDesempenhoPROESP(c.id, melhor, idade, sexo);
        nivelStr = desemp.nivel;
        percentilStr = desemp.percentil || 'Padrão Oficial';
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; font-weight: 600;">${c.nome}</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${t1} ${t1 !== '-' ? c.unid : ''}</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${t2} ${t2 !== '-' ? c.unid : ''}</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; font-weight: 700; color: #1d4ed8;">${melhor} ${melhor !== '-' ? c.unid : ''}</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1;">${percentilStr}</td>
        <td style="padding: 6px 8px; border: 1px solid #cbd5e1; font-weight: 700;">${nivelStr}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function getIniciais(nome) {
    if (!nome) return 'AL';
    const partes = nome.trim().split(' ');
    if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function formatarData(dataStr) {
    if (!dataStr) return '-';
    const partes = dataStr.split('-');
    if (partes.length === 3) return `${partes[2]}/${partes[1]}/${partes[0]}`;
    return dataStr;
  }
});
