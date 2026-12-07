/**
 * GymTrack - Dashboard PROESP-Br (JavaScript)
 */

document.addEventListener('DOMContentLoaded', () => {
  const statTotalAlunos = document.getElementById('stat-total-alunos');
  const statZonaSaudavel = document.getElementById('stat-zona-saudavel');
  const statZonaRisco = document.getElementById('stat-zona-risco');
  const statAvaliacoesFeitas = document.getElementById('stat-avaliacoes-feitas');
  const recentStudentsContainer = document.getElementById('dashboard-recent-students');
  const tabelaUltimasAvaliacoes = document.getElementById('dashboard-ultimas-avaliacoes-body');
  const boasVindasTitulo = document.getElementById('boas-vindas-titulo');

  carregarDadosDashboard();

  function formatarData(dataStr) {
    if (!dataStr) return '-';
    const partes = dataStr.split('-');
    if (partes.length === 3) return `${partes[2]}/${partes[1]}`;
    return dataStr;
  }

  function carregarDadosDashboard() {
    const stats = GymTrack.getEstatisticas();
    const usuario = GymTrack.getUsuario();

    if (usuario && usuario.nome && usuario.nome !== 'Usuário' && boasVindasTitulo) {
      const primeiroNome = usuario.nome.split(' ')[0];
      boasVindasTitulo.textContent = `Olá, ${primeiroNome}`;
    } else if (boasVindasTitulo) {
      boasVindasTitulo.textContent = 'Dashboard';
    }
    if (usuario) {
      const headerName = document.querySelector('.user-info .name');
      const headerRole = document.querySelector('.user-info .role');
      if (headerName && usuario.nome) headerName.textContent = usuario.nome;
      if (headerRole && usuario.papel) headerRole.textContent = usuario.papel;
    }

    if (statTotalAlunos) statTotalAlunos.textContent = stats.totalAlunos;
    if (statZonaSaudavel) statZonaSaudavel.textContent = stats.saudaveisCount ?? 0;
    if (statZonaRisco) statZonaRisco.textContent = stats.riscoCount ?? 0;
    if (statAvaliacoesFeitas) statAvaliacoesFeitas.textContent = stats.avaliacoesRealizadas;

    const chartStatus = document.getElementById('dashboard-chart-status');
    const chartWrapper = document.getElementById('dashboard-chart-wrapper');
    if (chartStatus && chartWrapper) {
      if (stats.avaliacoesRealizadas === 0) {
        chartStatus.textContent = 'Sem dados';
        chartStatus.className = 'badge badge-primary';
        chartWrapper.innerHTML = `
          <div style="width: 100%; text-align: center; padding: 34px 16px; color: var(--text-muted); font-size: 13.5px; background: #f8fafc; border-radius: 10px; border: 1px dashed var(--border-subtle);">
            <i class="fa-solid fa-chart-line" style="font-size: 24px; opacity: 0.35; display: block; margin-bottom: 8px;"></i>
            As métricas de evolução aparecerão aqui após a primeira avaliação.
          </div>
        `;
      } else {
        const emRisco = (stats.riscoCount || 0) > (stats.saudaveisCount || 0);
        chartStatus.textContent = emRisco ? 'Atenção' : 'Adequado';
        chartStatus.className = emRisco ? 'badge badge-risco' : 'badge badge-saudavel';
      }
    }

    // Tags de alunos recentes
    if (recentStudentsContainer) {
      recentStudentsContainer.innerHTML = '';
      const alunos = stats.alunosRecentes;
      if (alunos.length === 0) {
        recentStudentsContainer.innerHTML = '<span style="font-size: 13px; color: var(--text-muted);">Nenhum aluno cadastrado.</span>';
      } else {
        alunos.forEach(aluno => {
          const item = document.createElement('div');
          item.className = 'tag-item';
          const badgeClass = aluno.status === 'Ativo' ? 'badge-saudavel' : 'badge-warning';
          item.innerHTML = `
            <a href="../Avaliacao/avaliacao.html?alunoId=${aluno.id}" style="text-decoration: none; color: inherit; display: flex; align-items: center; gap: 8px;">
              <span>${aluno.nome.split(' ')[0]}</span>
              <span class="badge ${badgeClass}">${aluno.status || 'Ativo'}</span>
            </a>
          `;
          recentStudentsContainer.appendChild(item);
        });
      }
    }

    // Tabela de últimas avaliações
    if (tabelaUltimasAvaliacoes) {
      tabelaUltimasAvaliacoes.innerHTML = '';
      const avals = stats.ultimasAvaliacoes;
      if (avals.length === 0) {
        tabelaUltimasAvaliacoes.innerHTML = `
          <tr>
            <td colspan="8" style="text-align: center; color: var(--text-muted); padding: 30px;">
              Nenhuma avaliação realizada ainda.
            </td>
          </tr>
        `;
      } else {
        avals.forEach(av => {
          const m = av.medidas || {};
          const t = av.testes || {};
          const tr = document.createElement('tr');

          const classif = GymTrack.classificarSaudePROESP('imc', m.imc, av.alunoIdade || 14, av.alunoSexo || 'M');
          const badgeSaude = `<span class="badge ${classif.zona === 'saudavel' ? 'badge-saudavel' : 'badge-risco'}">${m.imc} kg/m²</span>`;

          tr.innerHTML = `
            <td>
              <div style="font-weight: 700; color: var(--text-primary);">${av.alunoNome}</div>
              <small style="color: var(--text-muted);">${av.alunoTurma || av.turma || '-'}</small>
            </td>
            <td>${formatarData(av.dataAvaliacao)}</td>
            <td>${m.massaCorporal || '-'} kg / ${m.estatura || '-'} cm</td>
            <td>${badgeSaude}</td>
            <td>${t.corrida6min ? t.corrida6min.melhor + ' m' : '-'}</td>
            <td>${t.corrida20m ? t.corrida20m.melhor + ' s' : '-'}</td>
            <td>${t.sentarAlcancar ? t.sentarAlcancar.melhor + ' cm' : '-'}</td>
            <td>
              <a href="../Historico/historico.html" class="btn btn-sm btn-outline-primary" title="Ver relatório">
                <i class="fa-solid fa-eye"></i> Ficha
              </a>
            </td>
          `;
          tabelaUltimasAvaliacoes.appendChild(tr);
        });
      }
    }
  }
});
