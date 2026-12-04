/**
 * GymTrack - Gestão de Alunos PROESP-Br (JavaScript)
 */

document.addEventListener('DOMContentLoaded', () => {
  const tabelaBody = document.getElementById('tabela-alunos-body');
  const emptyState = document.getElementById('alunos-empty');
  const totalAlunosLabel = document.getElementById('total-alunos-label');
  
  const inputBusca = document.getElementById('input-busca-aluno');
  const selectStatus = document.getElementById('select-filtro-status');
  const selectTurma = document.getElementById('select-filtro-turma');

  // Modal elements
  const modal = document.getElementById('modal-aluno');
  const modalTitulo = document.getElementById('modal-aluno-titulo');
  const formAluno = document.getElementById('form-aluno');
  const btnAbrirModal = document.getElementById('btn-abrir-modal-aluno');
  const btnFecharModal = document.getElementById('btn-fechar-modal');
  const btnCancelarModal = document.getElementById('btn-cancelar-modal');
  const btnEmptyNovoAluno = document.getElementById('btn-empty-novo-aluno');

  // Form fields
  const fieldId = document.getElementById('aluno-id');
  const fieldNome = document.getElementById('aluno-nome');
  const fieldCpf = document.getElementById('aluno-cpf');
  const fieldMatricula = document.getElementById('aluno-matricula');
  const fieldDataNasc = document.getElementById('aluno-data-nascimento');
  const fieldSexo = document.getElementById('aluno-sexo');
  const fieldInstituicao = document.getElementById('aluno-instituicao');
  const fieldProfessor = document.getElementById('aluno-professor');
  const fieldTurma = document.getElementById('aluno-turma');
  const fieldTurno = document.getElementById('aluno-turno');
  const fieldTelefone = document.getElementById('aluno-telefone');
  const fieldEmail = document.getElementById('aluno-email');
  const fieldObs = document.getElementById('aluno-observacoes');
  const fieldStatus = document.getElementById('aluno-status');
  const fieldLgpdConsent = document.getElementById('aluno-lgpd-consent');
  const fieldCep = document.getElementById('aluno-cep');
  const fieldUf = document.getElementById('aluno-uf');
  const fieldCidade = document.getElementById('aluno-cidade');
  const fieldBairro = document.getElementById('aluno-bairro');
  const fieldRua = document.getElementById('aluno-rua');
  const fieldNumero = document.getElementById('aluno-numero');
  const fieldComplemento = document.getElementById('aluno-complemento');
  const btnExportar = document.getElementById('btn-exportar-alunos-btn');

  // Máscara automática de CPF
  if (fieldCpf) {
    fieldCpf.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.substring(0, 11);
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      e.target.value = v;
    });
  }

  if (btnExportar) {
    btnExportar.addEventListener('click', () => {
      GymTrack.exportarAlunosCSV();
      if (window.showToast) window.showToast('Planilha de alunos exportada com sucesso!');
    });
  }

  carregarTurmasFiltro();
  carregarSelectsInstituicoesProfessores();
  renderizarAlunos();

  const usuario = GymTrack.getUsuario();
  if (usuario) {
    const headerName = document.querySelector('.user-info .name');
    const headerRole = document.querySelector('.user-info .role');
    if (headerName && usuario.nome) headerName.textContent = usuario.nome;
    if (headerRole && usuario.papel) headerRole.textContent = usuario.papel;
  }

  if (fieldInstituicao) {
    fieldInstituicao.addEventListener('change', () => {
      sugerirProfessorPorInstituicao(fieldInstituicao.value);
    });
  }

  function carregarSelectsInstituicoesProfessores() {
    if (fieldInstituicao) {
      const instituicoes = GymTrack.getInstituicoes();
      fieldInstituicao.innerHTML = '<option value="">Selecione uma instituição cadastrada...</option>';
      instituicoes.forEach(inst => {
        const opt = document.createElement('option');
        opt.value = inst.id;
        opt.textContent = `${inst.nome} (${inst.cidade || ''} - ${inst.estado || ''})`;
        opt.dataset.nome = inst.nome;
        fieldInstituicao.appendChild(opt);
      });
    }

    if (fieldProfessor) {
      const professores = GymTrack.getProfessores();
      fieldProfessor.innerHTML = '<option value="">Selecione o professor responsável...</option>';
      professores.forEach(prof => {
        const opt = document.createElement('option');
        opt.value = prof.id;
        opt.textContent = `${prof.nome} ${prof.cref ? `(CREF: ${prof.cref})` : ''}`;
        opt.dataset.nome = prof.nome;
        opt.dataset.instId = prof.instituicaoId || '';
        fieldProfessor.appendChild(opt);
      });
    }
  }

  function sugerirProfessorPorInstituicao(instituicaoId) {
    if (!fieldProfessor || !instituicaoId) return;
    const opcoes = fieldProfessor.options;
    for (let i = 0; i < opcoes.length; i++) {
      if (opcoes[i].dataset.instId === instituicaoId) {
        fieldProfessor.selectedIndex = i;
        break;
      }
    }
  }

  if (btnAbrirModal) btnAbrirModal.addEventListener('click', () => abrirModalNovo());
  if (btnEmptyNovoAluno) btnEmptyNovoAluno.addEventListener('click', () => abrirModalNovo());
  if (btnFecharModal) btnFecharModal.addEventListener('click', fecharModal);
  if (btnCancelarModal) btnCancelarModal.addEventListener('click', fecharModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) fecharModal();
  });

  inputBusca.addEventListener('input', renderizarAlunos);
  selectStatus.addEventListener('change', renderizarAlunos);
  selectTurma.addEventListener('change', renderizarAlunos);

  formAluno.addEventListener('submit', salvarAlunoHandler);

  function carregarTurmasFiltro() {
    const alunos = GymTrack.getAlunos();
    const turmas = [...new Set(alunos.map(a => a.turma).filter(Boolean))];
    
    selectTurma.innerHTML = '<option value="todas">Todas as Turmas</option>';
    turmas.forEach(turma => {
      const opt = document.createElement('option');
      opt.value = turma;
      opt.textContent = turma;
      selectTurma.appendChild(opt);
    });
  }

  function calcularIdade(dataNasc) {
    if (!dataNasc) return '-';
    const nascimento = new Date(dataNasc);
    const hoje = new Date();
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const m = hoje.getMonth() - nascimento.getMonth();
    if (m < 0 || (m === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade > 0 ? `${idade} anos` : 'Menor de 1 ano';
  }

  function getIniciais(nome) {
    if (!nome) return 'AL';
    const partes = nome.trim().split(' ');
    if (partes.length === 1) return partes[0].substring(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  function renderizarAlunos() {
    const alunos = GymTrack.getAlunos();
    const busca = inputBusca.value.toLowerCase().trim();
    const filtroStatus = selectStatus.value;
    const filtroTurma = selectTurma.value;

    const filtrados = alunos.filter(a => {
      const matchBusca = 
        (a.nome && a.nome.toLowerCase().includes(busca)) ||
        (a.matricula && a.matricula.toLowerCase().includes(busca)) ||
        (a.turma && a.turma.toLowerCase().includes(busca));
      
      const matchStatus = filtroStatus === 'todos' || a.status === filtroStatus;
      const matchTurma = filtroTurma === 'todas' || a.turma === filtroTurma;

      return matchBusca && matchStatus && matchTurma;
    });

    totalAlunosLabel.textContent = `Mostrando ${filtrados.length} de ${alunos.length} alunos cadastrados`;

    tabelaBody.innerHTML = '';
    if (filtrados.length === 0) {
      emptyState.style.display = 'block';
      tabelaBody.parentElement.style.display = 'none';
      return;
    }

    emptyState.style.display = 'none';
    tabelaBody.parentElement.style.display = 'table';

    filtrados.forEach(aluno => {
      const tr = document.createElement('tr');
      const badgeClass = aluno.status === 'Ativo' ? 'badge-saudavel' : 'badge-warning';
      const avals = GymTrack.getAvaliacoesPorAluno(aluno.id);
      const qtdAvals = avals.length;

      tr.innerHTML = `
        <td>
          <a href="perfil.html?id=${aluno.id}" class="student-info-cell" title="Abrir Perfil Completo do Estudante">
            <div class="student-avatar">${getIniciais(aluno.nome)}</div>
            <div class="student-name-box">
              <span class="name">${aluno.nome}</span>
              <span class="meta"><i class="fa-solid fa-id-card" style="font-size: 10px; opacity: 0.85;"></i> CPF: ${aluno.cpf || 'Não inf.'}</span>
            </div>
          </a>
        </td>
        <td>
          <strong style="font-family: monospace; font-size: 13px; color: var(--text-main);">${aluno.matricula}</strong>
          <small style="display: block; color: var(--text-muted); font-size: 11px;">${aluno.dataCadastro ? new Date(aluno.dataCadastro).toLocaleDateString('pt-BR') : '2026'}</small>
        </td>
        <td>
          <div style="font-weight: 600; color: var(--text-main); font-size: 13px; display: flex; align-items: center; gap: 6px;">
            <i class="fa-solid fa-school" style="color: var(--primary); font-size: 11px;"></i>
            <span>${aluno.escola || 'IFAL Campus Palmeira dos Índios'}</span>
          </div>
          <small style="color: var(--text-muted); font-size: 11.5px; display: flex; align-items: center; gap: 6px; margin-top: 2px;">
            <i class="fa-solid fa-chalkboard-user" style="color: #107c41; font-size: 11px;"></i>
            <span>${aluno.professorNome || 'Prof. Marcos André'}</span>
          </small>
        </td>
        <td>
          <div style="font-weight: 600; font-size: 13px;">${aluno.turma || '-'}</div>
          <small style="color: var(--text-muted); font-size: 11px;">Turno: ${aluno.turno || 'Manhã'}</small>
        </td>
        <td>
          <div style="font-weight: 600; font-size: 13px;">${aluno.idade ? aluno.idade + ' anos' : calcularIdade(aluno.dataNascimento)}</div>
          <small style="color: var(--text-muted); font-weight: 700; font-size: 11px;">${aluno.sexo === 'M' ? 'Rapaz (M)' : 'Moça (F)'}</small>
        </td>
        <td>
          ${qtdAvals > 0 
            ? `<span class="badge badge-saudavel" style="font-size: 11px; padding: 4px 8px;" title="${qtdAvals} avaliações registradas"><i class="fa-solid fa-clipboard-check"></i> ${qtdAvals} ${qtdAvals === 1 ? 'avaliação' : 'avaliações'}</span>`
            : `<span class="badge badge-warning" style="font-size: 11px; padding: 4px 8px;" title="Nenhuma avaliação cadastrada ainda"><i class="fa-solid fa-clock"></i> Pendente (0)</span>`
          }
        </td>
        <td>
          <span class="badge ${badgeClass}">${aluno.status || 'Ativo'}</span>
        </td>
        <td>
          <div class="table-actions" style="justify-content: flex-end; gap: 6px;">
            <a href="perfil.html?id=${aluno.id}" class="btn btn-sm btn-outline-primary" title="Abrir Perfil do Aluno">
              <i class="fa-solid fa-user"></i> Perfil
            </a>
            <a href="../Avaliacao/avaliacao.html?alunoId=${aluno.id}" class="btn btn-sm btn-primary" title="Realizar Nova Avaliação">
              <i class="fa-solid fa-plus"></i> Avaliar
            </a>
            <button class="action-icon-btn btn-editar" data-id="${aluno.id}" title="Editar dados">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button class="action-icon-btn delete btn-excluir" data-id="${aluno.id}" title="Excluir estudante">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      `;

      tabelaBody.appendChild(tr);
    });

    document.querySelectorAll('.btn-editar').forEach(btn => {
      btn.addEventListener('click', () => abrirModalEdicao(btn.getAttribute('data-id')));
    });

    document.querySelectorAll('.btn-excluir').forEach(btn => {
      btn.addEventListener('click', () => excluirAluno(btn.getAttribute('data-id')));
    });
  }

  function abrirModalNovo() {
    formAluno.reset();
    fieldId.value = '';
    fieldCpf.value = '';
    fieldStatus.value = 'Ativo';
    fieldSexo.value = 'M';
    fieldTurno.value = 'Manhã';
    if (fieldLgpdConsent) fieldLgpdConsent.checked = true;
    carregarSelectsInstituicoesProfessores();
    modalTitulo.innerHTML = '<i class="fa-solid fa-user-plus"></i> Novo Aluno (PROESP-Br)';
    modal.classList.add('active');
  }

  function abrirModalEdicao(id) {
    const aluno = GymTrack.getAlunoById(id);
    if (!aluno) return;

    carregarSelectsInstituicoesProfessores();

    fieldId.value = aluno.id;
    fieldNome.value = aluno.nome || '';
    fieldCpf.value = aluno.cpf || '';
    fieldMatricula.value = aluno.matricula || '';
    fieldDataNasc.value = aluno.dataNascimento || '';
    fieldSexo.value = aluno.sexo || 'M';
    
    if (fieldInstituicao) {
      if (aluno.instituicaoId) {
        fieldInstituicao.value = aluno.instituicaoId;
      } else if (aluno.escola) {
        for (let i = 0; i < fieldInstituicao.options.length; i++) {
          if (fieldInstituicao.options[i].text.includes(aluno.escola)) {
            fieldInstituicao.selectedIndex = i;
            break;
          }
        }
      }
    }

    if (fieldProfessor) {
      if (aluno.professorId) {
        fieldProfessor.value = aluno.professorId;
      } else if (aluno.professorNome) {
        for (let i = 0; i < fieldProfessor.options.length; i++) {
          if (fieldProfessor.options[i].text.includes(aluno.professorNome)) {
            fieldProfessor.selectedIndex = i;
            break;
          }
        }
      }
    }

    fieldTurma.value = aluno.turma || '';
    fieldTurno.value = aluno.turno || 'Manhã';
    fieldTelefone.value = aluno.telefone || '';
    fieldEmail.value = aluno.email || '';
    fieldObs.value = aluno.observacoes || '';
    fieldStatus.value = aluno.status || 'Ativo';
    if (fieldLgpdConsent) fieldLgpdConsent.checked = aluno.consentimentoLgpd !== false;
    const end = aluno.endereco || {};
    if (fieldCep) fieldCep.value = end.cep || '';
    if (fieldUf) fieldUf.value = end.uf || 'AL';
    if (fieldCidade) fieldCidade.value = end.cidade || '';
    if (fieldBairro) fieldBairro.value = end.bairro || '';
    if (fieldRua) fieldRua.value = end.rua || '';
    if (fieldNumero) fieldNumero.value = end.numeroCasa || '';
    if (fieldComplemento) fieldComplemento.value = end.complemento || '';

    modalTitulo.innerHTML = '<i class="fa-solid fa-user-pen"></i> Editar Aluno';
    modal.classList.add('active');
  }

  function fecharModal() {
    modal.classList.remove('active');
  }

  function salvarAlunoHandler(e) {
    e.preventDefault();

    if (fieldLgpdConsent && !fieldLgpdConsent.checked) {
      alert('É obrigatório confirmar o Termo de Consentimento LGPD (Art. 14) para cadastrar ou atualizar o estudante.');
      fieldLgpdConsent.focus();
      return;
    }

    const cpfDigitado = fieldCpf.value.trim();
    if (cpfDigitado && !GymTrack.validarCPF(cpfDigitado)) {
      alert('CPF inválido. Por favor, verifique o número do CPF digitado (11 dígitos).');
      fieldCpf.focus();
      return;
    }

    const id = fieldId.value;
    const dataNasc = fieldDataNasc.value;
    let idadeCalculada = null;
    if (dataNasc) {
      const d = new Date(dataNasc);
      const hoje = new Date();
      idadeCalculada = hoje.getFullYear() - d.getFullYear();
    }

    const instOption = fieldInstituicao ? fieldInstituicao.options[fieldInstituicao.selectedIndex] : null;
    const instId = fieldInstituicao ? fieldInstituicao.value : '';
    const instNome = instOption && instOption.dataset.nome ? instOption.dataset.nome : (instOption ? instOption.text : '');

    const profOption = fieldProfessor ? fieldProfessor.options[fieldProfessor.selectedIndex] : null;
    const profId = fieldProfessor ? fieldProfessor.value : '';
    const profNome = profOption && profOption.dataset.nome ? profOption.dataset.nome : (profOption ? profOption.text : '');

    const alunoData = {
      nome: fieldNome.value.trim(),
      cpf: cpfDigitado,
      matricula: fieldMatricula.value.trim(),
      dataNascimento: dataNasc,
      idade: idadeCalculada,
      sexo: fieldSexo.value,
      instituicaoId: instId,
      escola: instNome,
      professorId: profId,
      professorNome: profNome,
      turma: fieldTurma.value.trim(),
      turno: fieldTurno.value,
      telefone: fieldTelefone.value.trim(),
      email: fieldEmail.value.trim(),
      observacoes: fieldObs.value.trim(),
      status: fieldStatus.value,
      endereco: {
        cep: fieldCep ? fieldCep.value.replace(/\D/g, '') : '',
        uf: fieldUf ? fieldUf.value.trim().toUpperCase() : 'AL',
        cidade: fieldCidade ? fieldCidade.value.trim() : '',
        bairro: fieldBairro ? fieldBairro.value.trim() : '',
        rua: fieldRua ? fieldRua.value.trim() : '',
        numeroCasa: fieldNumero && fieldNumero.value ? parseInt(fieldNumero.value, 10) : null,
        complemento: fieldComplemento ? fieldComplemento.value.trim() : ''
      },
      consentimentoLgpd: fieldLgpdConsent ? fieldLgpdConsent.checked : true,
      dataConsentimentoLgpd: new Date().toISOString().split('T')[0]
    };

    if (id) alunoData.id = id;

    const res = GymTrack.saveAluno(alunoData);
    if (!res.success) {
      alert(res.erro || 'Erro ao salvar aluno.');
      return;
    }

    fecharModal();
    carregarTurmasFiltro();
    renderizarAlunos();

    const navCount = document.getElementById('nav-count-alunos');
    if (navCount) navCount.textContent = GymTrack.getAlunos().length;

    window.showToast(id ? 'Dados do estudante atualizados com sucesso!' : 'Novo estudante cadastrado no PROESP!');
  }

  function excluirAluno(id) {
    const aluno = GymTrack.getAlunoById(id);
    if (!aluno) return;

    if (confirm(`Tem certeza que deseja excluir o aluno "${aluno.nome}"? Todas as suas avaliações físicas também serão removidas.`)) {
      GymTrack.deleteAluno(id);
      carregarTurmasFiltro();
      renderizarAlunos();

      const navCount = document.getElementById('nav-count-alunos');
      if (navCount) navCount.textContent = GymTrack.getAlunos().length;

      window.showToast('Estudante e avaliações removidos.', 'danger');
    }
  }
});
