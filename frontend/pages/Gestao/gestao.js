/**
 * GymTrack - Gestão Escolar (Instituições e Professores)
 * Requisitos PROESP-Br: RF02 (Professores/Avaliadores) e RF03 (Instituições de Ensino)
 */

document.addEventListener('DOMContentLoaded', () => {
  if (window.GymTrack && window.GymTrack.init) {
    window.GymTrack.init();
  }

  let abaAtiva = 'inst'; // 'inst' ou 'profs'

  // Elementos do DOM - Abas e Botões de Ação
  const tabBtnInst = document.getElementById('tab-btn-inst');
  const tabBtnProfs = document.getElementById('tab-btn-profs');
  const secaoInst = document.getElementById('secao-instituicoes');
  const secaoProfs = document.getElementById('secao-professores');
  const btnNovoRegistro = document.getElementById('btn-novo-registro');
  const labelBtnNovo = document.getElementById('label-btn-novo');

  // Elementos Instituições
  const buscaInst = document.getElementById('busca-inst');
  const tabelaInstBody = document.getElementById('tabela-inst-body');
  const totalInstLabel = document.getElementById('total-inst-label');
  const modalInst = document.getElementById('modal-inst');
  const formInst = document.getElementById('form-inst');
  const btnFecharModalInst = document.getElementById('btn-fechar-modal-inst');
  const btnCancelarModalInst = document.getElementById('btn-cancelar-modal-inst');
  const modalInstTitulo = document.getElementById('modal-inst-titulo');

  // Inputs Form Instituição
  const instId = document.getElementById('inst-id');
  const instNome = document.getElementById('inst-nome');
  const instRede = document.getElementById('inst-rede');
  const instCidade = document.getElementById('inst-cidade');
  const instEstado = document.getElementById('inst-estado');
  const instResponsavel = document.getElementById('inst-responsavel');
  const instTelefone = document.getElementById('inst-telefone');
  const instEmail = document.getElementById('inst-email');
  const instCep = document.getElementById('inst-cep');
  const instBairro = document.getElementById('inst-bairro');
  const instRua = document.getElementById('inst-rua');
  const instNumero = document.getElementById('inst-numero');
  const instComplemento = document.getElementById('inst-complemento');

  // Elementos Professores
  const buscaProfs = document.getElementById('busca-profs');
  const tabelaProfsBody = document.getElementById('tabela-profs-body');
  const totalProfsLabel = document.getElementById('total-profs-label');
  const modalProf = document.getElementById('modal-prof');
  const formProf = document.getElementById('form-prof');
  const btnFecharModalProf = document.getElementById('btn-fechar-modal-prof');
  const btnCancelarModalProf = document.getElementById('btn-cancelar-modal-prof');
  const modalProfTitulo = document.getElementById('modal-prof-titulo');

  // Inputs Form Professor
  const profId = document.getElementById('prof-id');
  const profNome = document.getElementById('prof-nome');
  const profCpf = document.getElementById('prof-cpf');
  const profCref = document.getElementById('prof-cref');
  const profDataNasc = document.getElementById('prof-data-nascimento');
  const profSexo = document.getElementById('prof-sexo');
  const profInstituicao = document.getElementById('prof-instituicao');
  const profEmail = document.getElementById('prof-email');
  const profTelefone = document.getElementById('prof-telefone');
  const profCep = document.getElementById('prof-cep');
  const profUf = document.getElementById('prof-uf');
  const profCidade = document.getElementById('prof-cidade');
  const profBairro = document.getElementById('prof-bairro');
  const profRua = document.getElementById('prof-rua');
  const profNumero = document.getElementById('prof-numero');
  const profComplemento = document.getElementById('prof-complemento');

  // Helper de Toast com fallback
  function notificar(msg, tipo = 'success') {
    if (typeof window.showToast === 'function') {
      window.showToast(msg, tipo);
    } else {
      alert(msg);
    }
  }

  // ==========================================
  // MÁSCARAS DE ENTRADA
  // ==========================================
  if (profCpf) {
    profCpf.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.substring(0, 11);
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d)/, '$1.$2');
      v = v.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      e.target.value = v;
    });
  }

  function aplicarMascaraTelefone(input) {
    if (!input) return;
    input.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.substring(0, 11);
      if (v.length > 10) {
        v = v.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3');
      } else if (v.length > 5) {
        v = v.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3');
      } else if (v.length > 2) {
        v = v.replace(/^(\d{2})(\d{0,5})$/, '($1) $2');
      }
      e.target.value = v;
    });
  }
  aplicarMascaraTelefone(instTelefone);
  aplicarMascaraTelefone(profTelefone);

  // ==========================================
  // CONTROLE DE ABAS
  // ==========================================
  function alternarAba(aba) {
    abaAtiva = aba;
    if (aba === 'inst') {
      tabBtnInst.classList.add('active');
      tabBtnProfs.classList.remove('active');
      secaoInst.style.display = 'block';
      secaoProfs.style.display = 'none';
      if (labelBtnNovo) labelBtnNovo.textContent = 'Nova Instituição';
      btnNovoRegistro.innerHTML = '<i class="fa-solid fa-plus"></i> <span>Nova Instituição</span>';
      renderizarInstituicoes();
    } else {
      tabBtnProfs.classList.add('active');
      tabBtnInst.classList.remove('active');
      secaoInst.style.display = 'none';
      secaoProfs.style.display = 'block';
      if (labelBtnNovo) labelBtnNovo.textContent = 'Novo Professor';
      btnNovoRegistro.innerHTML = '<i class="fa-solid fa-plus"></i> <span>Novo Professor</span>';
      carregarOpcoesInstituicoesSelect();
      renderizarProfessores();
    }
  }

  if (tabBtnInst) tabBtnInst.addEventListener('click', () => alternarAba('inst'));
  if (tabBtnProfs) tabBtnProfs.addEventListener('click', () => alternarAba('profs'));

  if (btnNovoRegistro) {
    btnNovoRegistro.addEventListener('click', () => {
      if (abaAtiva === 'inst') {
        abrirModalInst();
      } else {
        abrirModalProf();
      }
    });
  }

  // ==========================================
  // GESTÃO DE INSTITUIÇÕES (RF03)
  // ==========================================
  function renderizarInstituicoes() {
    const termo = (buscaInst && buscaInst.value ? buscaInst.value : '').toLowerCase().trim();
    let lista = GymTrack.getInstituicoes();

    if (termo) {
      lista = lista.filter(i => 
        (i.nome && i.nome.toLowerCase().includes(termo)) ||
        (i.cidade && i.cidade.toLowerCase().includes(termo)) ||
        (i.estado && i.estado.toLowerCase().includes(termo)) ||
        (i.rede && i.rede.toLowerCase().includes(termo))
      );
    }

    if (totalInstLabel) {
      totalInstLabel.textContent = `${lista.length} instituição(ões) cadastrada(s)`;
    }

    if (lista.length === 0) {
      tabelaInstBody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align: center; padding: 48px 20px; color: var(--text-muted);">
            <i class="fa-solid fa-building-columns" style="font-size: 2.2rem; margin-bottom: 12px; display: block; opacity: 0.35;"></i>
            <span style="font-weight: 600;">Nenhuma instituição encontrada.</span>
            <p style="font-size: 12.5px; margin-top: 4px; color: var(--text-muted);">Cadastre uma nova escola parceira utilizando o botão superior.</p>
          </td>
        </tr>
      `;
      return;
    }

    tabelaInstBody.innerHTML = lista.map(inst => `
      <tr>
        <td>
          <div style="font-weight: 700; color: var(--text-primary); font-size: 13.5px;">
            ${inst.nome}
          </div>
          <small style="color: var(--text-muted); font-size: 11.5px;">Unidade PROESP-Br</small>
        </td>
        <td>
          <span class="badge-rede">
            ${inst.rede || 'Pública'}
          </span>
        </td>
        <td>
          <span style="display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-primary);">
            <i class="fa-solid fa-location-dot" style="color: var(--proesp-blue, #1d4ed8); font-size: 11px;"></i>
            ${inst.cidade} - ${inst.estado}
          </span>
        </td>
        <td>
          <div style="font-size: 13px; color: var(--text-primary); font-weight: 500;">
            ${inst.responsavel ? `<i class="fa-solid fa-user-check" style="color: var(--text-muted); font-size: 11px; margin-right: 4px;"></i>${inst.responsavel}` : '<span style="color: var(--text-muted); font-style: italic;">Não informado</span>'}
          </div>
          ${inst.email ? `<small style="color: var(--text-muted); display: block; font-size: 11.5px;">${inst.email}</small>` : ''}
        </td>
        <td style="text-align: right; white-space: nowrap;">
          <button type="button" class="btn-action-icon btn-editar-inst" data-id="${inst.id}" title="Editar Instituição" style="margin-right: 6px;">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
          <button type="button" class="btn-action-icon btn-delete btn-excluir-inst" data-id="${inst.id}" title="Excluir Instituição">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </td>
      </tr>
    `).join('');

    // Eventos dos botões de ação
    tabelaInstBody.querySelectorAll('.btn-editar-inst').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        editarInstituicao(id);
      });
    });

    tabelaInstBody.querySelectorAll('.btn-excluir-inst').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        excluirInstituicao(id);
      });
    });
  }

  function abrirModalInst(inst = null) {
    if (!formInst || !modalInst) return;
    formInst.reset();
    if (inst) {
      if (modalInstTitulo) modalInstTitulo.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Editar Instituição de Ensino';
      instId.value = inst.id || '';
      instNome.value = inst.nome || '';
      instRede.value = inst.rede || 'Pública Estadual';
      instCidade.value = inst.cidade || '';
      instEstado.value = inst.estado || 'AL';
      instResponsavel.value = inst.responsavel || '';
      instTelefone.value = inst.telefone || '';
      instEmail.value = inst.email || '';
      const end = inst.endereco || {};
      if (instCep) instCep.value = end.cep || '';
      if (instBairro) instBairro.value = end.bairro || '';
      if (instRua) instRua.value = end.rua || '';
      if (instNumero) instNumero.value = end.numeroCasa || '';
      if (instComplemento) instComplemento.value = end.complemento || '';
    } else {
      if (modalInstTitulo) modalInstTitulo.innerHTML = '<i class="fa-solid fa-school"></i> Nova Instituição de Ensino';
      instId.value = '';
    }
    modalInst.classList.add('active');
  }

  function fecharModalInst() {
    if (!modalInst) return;
    modalInst.classList.remove('active');
    if (formInst) formInst.reset();
  }

  function editarInstituicao(id) {
    const inst = GymTrack.getInstituicaoById(id);
    if (inst) {
      abrirModalInst(inst);
    } else {
      notificar('Instituição não encontrada.', 'error');
    }
  }

  function excluirInstituicao(id) {
    const inst = GymTrack.getInstituicaoById(id);
    if (!inst) return;

    if (confirm(`Tem certeza que deseja remover a instituição "${inst.nome}"?\nAlunos e histórico permanecerão preservados.`)) {
      GymTrack.deleteInstituicao(id);
      notificar(`Instituição "${inst.nome}" removida.`);
      renderizarInstituicoes();
      carregarOpcoesInstituicoesSelect();
    }
  }

  if (formInst) {
    formInst.addEventListener('submit', (e) => {
      e.preventDefault();

      const dados = {
        id: instId.value ? instId.value : undefined,
        nome: instNome.value.trim(),
        rede: instRede.value,
        cidade: instCidade.value.trim(),
        estado: instEstado.value,
        responsavel: instResponsavel.value.trim(),
        telefone: instTelefone.value.trim(),
        email: instEmail.value.trim(),
        endereco: {
          cep: instCep ? instCep.value.replace(/\D/g, '') : '',
          uf: instEstado.value,
          cidade: instCidade.value.trim(),
          bairro: instBairro ? instBairro.value.trim() : '',
          rua: instRua ? instRua.value.trim() : '',
          numeroCasa: instNumero && instNumero.value ? parseInt(instNumero.value, 10) : null,
          complemento: instComplemento ? instComplemento.value.trim() : ''
        }
      };

      const res = GymTrack.saveInstituicao(dados);
      if (res && res.success === false) {
        notificar(res.erro || 'Erro ao salvar instituição.', 'error');
        return;
      }

      fecharModalInst();
      notificar(instId.value ? 'Instituição atualizada com sucesso!' : 'Instituição cadastrada com sucesso!');
      renderizarInstituicoes();
      carregarOpcoesInstituicoesSelect();
    });
  }

  if (btnFecharModalInst) btnFecharModalInst.addEventListener('click', fecharModalInst);
  if (btnCancelarModalInst) btnCancelarModalInst.addEventListener('click', fecharModalInst);
  if (buscaInst) buscaInst.addEventListener('input', renderizarInstituicoes);


  // ==========================================
  // GESTÃO DE PROFESSORES / AVALIADORES (RF02)
  // ==========================================
  function carregarOpcoesInstituicoesSelect() {
    if (!profInstituicao) return;
    const insts = GymTrack.getInstituicoes();
    profInstituicao.innerHTML = '<option value="">Selecione a instituição vinculada...</option>' + 
      insts.map(i => `<option value="${i.nome}">${i.nome} (${i.cidade}/${i.estado})</option>`).join('');
  }

  function renderizarProfessores() {
    const termo = (buscaProfs && buscaProfs.value ? buscaProfs.value : '').toLowerCase().trim();
    let lista = GymTrack.getProfessores();

    if (termo) {
      lista = lista.filter(p => {
        const instNome = p.instituicaoNome || p.instituicao || '';
        return (p.nome && p.nome.toLowerCase().includes(termo)) ||
               (p.cpf && p.cpf.toLowerCase().includes(termo)) ||
               (p.cref && p.cref.toLowerCase().includes(termo)) ||
               (instNome && instNome.toLowerCase().includes(termo)) ||
               (p.email && p.email.toLowerCase().includes(termo));
      });
    }

    if (totalProfsLabel) {
      totalProfsLabel.textContent = `${lista.length} docente(s) / avaliador(es) credenciado(s)`;
    }

    if (lista.length === 0) {
      tabelaProfsBody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; padding: 48px 20px; color: var(--text-muted);">
            <i class="fa-solid fa-chalkboard-user" style="font-size: 2.2rem; margin-bottom: 12px; display: block; opacity: 0.35;"></i>
            <span style="font-weight: 600;">Nenhum professor/avaliador credenciado encontrado.</span>
            <p style="font-size: 12.5px; margin-top: 4px; color: var(--text-muted);">Cadastre os avaliadores oficiais para registro das baterias PROESP-Br.</p>
          </td>
        </tr>
      `;
      return;
    }

    tabelaProfsBody.innerHTML = lista.map(prof => {
      const vinculo = prof.instituicaoNome || prof.instituicao || 'Rede Geral';
      return `
        <tr>
          <td>
            <div style="font-weight: 700; color: var(--text-primary); font-size: 13.5px;">
              ${prof.nome}
            </div>
            <small style="color: var(--text-muted); font-size: 11.5px;">Avaliador Credenciado</small>
          </td>
          <td>
            <span style="font-family: monospace; font-size: 12.5px; color: var(--text-primary); font-weight: 600;">
              ${prof.cpf}
            </span>
          </td>
          <td>
            <span class="badge-cref">
              ${prof.cref || 'Sem CREF'}
            </span>
          </td>
          <td>
            <span style="font-size: 13px; color: var(--text-primary); display: flex; align-items: center; gap: 6px;">
              <i class="fa-solid fa-school" style="color: var(--proesp-blue, #1d4ed8); font-size: 11px;"></i>
              ${vinculo}
            </span>
          </td>
          <td>
            <div style="font-size: 13px; color: var(--text-primary);">${prof.email}</div>
            ${prof.telefone ? `<small style="color: var(--text-muted); display: block; font-size: 11.5px;">${prof.telefone}</small>` : ''}
          </td>
          <td>
            <span class="badge-status-ativo">
              <i class="fa-solid fa-circle-check" style="font-size: 10px;"></i> Ativo
            </span>
          </td>
          <td style="text-align: right; white-space: nowrap;">
            <button type="button" class="btn-action-icon btn-editar-prof" data-id="${prof.id}" title="Editar Professor" style="margin-right: 6px;">
              <i class="fa-solid fa-pen-to-square"></i>
            </button>
            <button type="button" class="btn-action-icon btn-delete btn-excluir-prof" data-id="${prof.id}" title="Excluir Professor">
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    // Eventos botões professores
    tabelaProfsBody.querySelectorAll('.btn-editar-prof').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        editarProfessor(id);
      });
    });

    tabelaProfsBody.querySelectorAll('.btn-excluir-prof').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        excluirProfessor(id);
      });
    });
  }

  function abrirModalProf(prof = null) {
    if (!formProf || !modalProf) return;
    formProf.reset();
    carregarOpcoesInstituicoesSelect();

    if (prof) {
      if (modalProfTitulo) modalProfTitulo.innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Editar Professor Avaliador';
      profId.value = prof.id || '';
      profNome.value = prof.nome || '';
      profCpf.value = prof.cpf || '';
      profCref.value = prof.cref || '';
      if (profDataNasc) profDataNasc.value = prof.dataNascimento || '';
      if (profSexo) profSexo.value = prof.sexo === 'F' || prof.sexo === 'FEMININO' ? 'FEMININO' : 'MASCULINO';
      profInstituicao.value = prof.instituicaoNome || prof.instituicao || '';
      profEmail.value = prof.email || '';
      profTelefone.value = prof.telefone || '';
      const end = prof.endereco || {};
      if (profCep) profCep.value = end.cep || '';
      if (profUf) profUf.value = end.uf || 'AL';
      if (profCidade) profCidade.value = end.cidade || '';
      if (profBairro) profBairro.value = end.bairro || '';
      if (profRua) profRua.value = end.rua || '';
      if (profNumero) profNumero.value = end.numeroCasa || '';
      if (profComplemento) profComplemento.value = end.complemento || '';
    } else {
      if (modalProfTitulo) modalProfTitulo.innerHTML = '<i class="fa-solid fa-chalkboard-user"></i> Novo Professor Avaliador';
      profId.value = '';
    }
    modalProf.classList.add('active');
  }

  function fecharModalProf() {
    if (!modalProf) return;
    modalProf.classList.remove('active');
    if (formProf) formProf.reset();
  }

  function editarProfessor(id) {
    const prof = GymTrack.getProfessorById(id);
    if (prof) {
      abrirModalProf(prof);
    } else {
      notificar('Professor não encontrado.', 'error');
    }
  }

  function excluirProfessor(id) {
    const prof = GymTrack.getProfessorById(id);
    if (!prof) return;

    if (confirm(`Tem certeza que deseja remover o professor "${prof.nome}"?`)) {
      GymTrack.deleteProfessor(id);
      notificar(`Professor "${prof.nome}" removido.`);
      renderizarProfessores();
    }
  }

  if (formProf) {
    formProf.addEventListener('submit', (e) => {
      e.preventDefault();

      const cpfValido = GymTrack.validarCPF(profCpf.value);
      if (!cpfValido) {
        alert('CPF inválido! Por favor verifique os dígitos inseridos de acordo com o Módulo 11 da Receita Federal.');
        profCpf.focus();
        return;
      }

      const dados = {
        id: profId.value ? profId.value : undefined,
        nome: profNome.value.trim(),
        cpf: profCpf.value.trim(),
        cref: profCref.value.trim(),
        dataNascimento: profDataNasc ? profDataNasc.value : '',
        sexo: profSexo ? profSexo.value : 'MASCULINO',
        instituicaoNome: profInstituicao.value,
        instituicao: profInstituicao.value,
        email: profEmail.value.trim(),
        telefone: profTelefone.value.trim(),
        endereco: {
          cep: profCep ? profCep.value.replace(/\D/g, '') : '',
          uf: profUf ? profUf.value.trim().toUpperCase() : 'AL',
          cidade: profCidade ? profCidade.value.trim() : '',
          bairro: profBairro ? profBairro.value.trim() : '',
          rua: profRua ? profRua.value.trim() : '',
          numeroCasa: profNumero && profNumero.value ? parseInt(profNumero.value, 10) : null,
          complemento: profComplemento ? profComplemento.value.trim() : ''
        }
      };

      const res = GymTrack.saveProfessor(dados);
      if (res && res.success === false) {
        alert(res.erro || 'Erro ao salvar professor.');
        return;
      }

      fecharModalProf();
      notificar(profId.value ? 'Professor atualizado com sucesso!' : 'Professor cadastrado com sucesso!');
      renderizarProfessores();
    });
  }

  if (btnFecharModalProf) btnFecharModalProf.addEventListener('click', fecharModalProf);
  if (btnCancelarModalProf) btnCancelarModalProf.addEventListener('click', fecharModalProf);
  if (buscaProfs) buscaProfs.addEventListener('input', renderizarProfessores);

  // Fechar modals ao clicar no overlay escuro de fundo
  [modalInst, modalProf].forEach(m => {
    if (m) {
      m.addEventListener('click', (e) => {
        if (e.target === m) {
          m.classList.remove('active');
        }
      });
    }
  });

  // Fechar modals com tecla Esc
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      fecharModalInst();
      fecharModalProf();
    }
  });

  // Inicialização
  carregarOpcoesInstituicoesSelect();
  alternarAba('inst');
  if (GymTrack.atualizarBadgesNav) {
    GymTrack.atualizarBadgesNav();
  }
});
