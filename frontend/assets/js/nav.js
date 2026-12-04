/**
 * GymTrack - Script de Navegação e Header
 */

document.addEventListener('DOMContentLoaded', () => {
  // Inicializa dados se necessário
  if (window.GymTrack) {
    window.GymTrack.init();
    
    // Atualiza nome de usuário no header se existir
    const usuario = window.GymTrack.getUsuario();
    const userNameEls = document.querySelectorAll('.user-info .name');
    const userRoleEls = document.querySelectorAll('.user-info .role');
    userNameEls.forEach(el => el.textContent = usuario.nome || 'Prof. Marcos André');
    userRoleEls.forEach(el => el.textContent = usuario.papel || 'Professor (IFAL Palmeira dos Índios)');

    // Atualiza badges de contagem na sidebar se existirem
    const countAlunosEl = document.getElementById('nav-count-alunos');
    const countAvalsEl = document.getElementById('nav-count-avaliacoes');
    if (countAlunosEl) {
      countAlunosEl.textContent = window.GymTrack.getAlunos().length;
    }
    if (countAvalsEl) {
      countAvalsEl.textContent = window.GymTrack.getAvaliacoes().length;
    }
  }

  // Toggle do menu mobile com Backdrop profissional
  const toggleBtn = document.querySelector('.mobile-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (toggleBtn && sidebar) {
    let backdrop = document.querySelector('.sidebar-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'sidebar-backdrop';
      document.body.appendChild(backdrop);
    }

    function toggleSidebar(open) {
      const shouldOpen = typeof open === 'boolean' ? open : !sidebar.classList.contains('open');
      sidebar.classList.toggle('open', shouldOpen);
      backdrop.classList.toggle('active', shouldOpen);
      document.body.classList.toggle('sidebar-locked', shouldOpen);
    }

    toggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSidebar();
    });

    backdrop.addEventListener('click', () => toggleSidebar(false));

    // Fechar ao clicar em qualquer link da sidebar no mobile
    sidebar.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        if (window.innerWidth <= 992) {
          toggleSidebar(false);
        }
      });
    });

    // Fechar com a tecla ESC
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sidebar.classList.contains('open')) {
        toggleSidebar(false);
      }
    });
  }

  // =========================================================================
  // REGISTRO DE SERVICE WORKER (MODO OFFLINE PWA PARA QUADRAS POLIESPORTIVAS)
  // =========================================================================
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').then((reg) => {
        console.log('[GymTrack PWA] Service Worker registrado com sucesso! Escopo:', reg.scope);
      }).catch((err) => {
        console.warn('[GymTrack PWA] Falha ao registrar Service Worker:', err);
      });
    });
  }

  // Monitoramento de Conexão Online/Offline
  window.addEventListener('offline', () => {
    window.showToast('Você está sem internet. O GymTrack ativou o Modo Offline (seus dados estão salvos neste dispositivo).', 'warning');
  });

  window.addEventListener('online', () => {
    window.showToast('Conexão restabelecida! O GymTrack está online.', 'success');
  });

  // Garantir link para o Manifest PWA no <head>
  if (!document.querySelector('link[rel="manifest"]')) {
    const linkManifest = document.createElement('link');
    linkManifest.rel = 'manifest';
    linkManifest.href = '/manifest.json';
    document.head.appendChild(linkManifest);
  }
});

// Helper Modal de Termos LGPD (Conformidade com Proteção de Dados de Menores de Idade)
window.abrirModalLGPD = function() {
  let modal = document.getElementById('modal-lgpd');
  if (!modal) {
    modal = document.createElement('div');
    modal.id = 'modal-lgpd';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content" style="max-width: 680px;">
        <div class="modal-header">
          <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fa-solid fa-shield-halved" style="color: var(--proesp-blue); font-size: 22px;"></i>
            <h3 style="font-size: 18px; margin: 0;">Termo de Privacidade e Proteção de Dados (LGPD)</h3>
          </div>
          <button type="button" class="modal-close" onclick="fecharModalLGPD()" aria-label="Fechar">&times;</button>
        </div>
        <div class="modal-body" style="font-size: 13.5px; line-height: 1.6; color: var(--text-secondary); max-height: 65vh; overflow-y: auto;">
          <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 12px 16px; border-radius: 8px; margin-bottom: 14px; color: #166534; font-weight: 600;">
            <i class="fa-solid fa-circle-check"></i> Conformidade com o Artigo 14 da Lei 13.709/2018 (Tratamento de dados de Crianças e Adolescentes).
          </div>
          <p><strong>1. Finalidade Específica e Pedagógica:</strong> O GymTrack coleta medidas corporais (massa, estatura, envergadura, perímetro de cintura) e marcas de testes motores exclusivamente para monitoramento da saúde escolar e estratificação de aptidão física baseada nos critérios oficiais do <strong>PROESP-Br (UFRGS / CNPq)</strong>.</p>
          <p><strong>2. Não Comercialização:</strong> Em nenhuma hipótese as biometrias, marcas motoras ou históricos de saúde de estudantes e professores serão compartilhados com terceiros ou utilizados para fins publicitários ou comerciais.</p>
          <p><strong>3. Termo de Consentimento Livre e Esclarecido (TCLE):</strong> É dever da instituição de ensino e dos docentes responsáveis solicitar aos pais ou responsáveis legais a anuência para a aplicação das baterias de testes físicos escolares.</p>
          <p><strong>4. Direitos do Titular:</strong> O estudante ou seu responsável legal tem o direito de solicitar a qualquer momento a visualização, retificação ou exclusão permanente do seu prontuário físico escolar.</p>
        </div>
        <div class="modal-footer" style="display: flex; justify-content: flex-end; gap: 10px;">
          <button type="button" class="btn btn-primary" onclick="fecharModalLGPD()"><i class="fa-solid fa-check"></i> Entendi e Concordo</button>
        </div>
      </div>
    `;
    modal.addEventListener('click', (e) => {
      if (e.target === modal) fecharModalLGPD();
    });
    document.body.appendChild(modal);
  }
  modal.style.display = 'flex';
};

window.fecharModalLGPD = function() {
  const modal = document.getElementById('modal-lgpd');
  if (modal) modal.style.display = 'none';
};

// Helper de Toast global
window.showToast = function(mensagem, tipo = 'success') {
  let toast = document.querySelector('.alert-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'alert-toast';
    document.body.appendChild(toast);
  }

  const icon = tipo === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
  toast.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${mensagem}</span>`;
  toast.className = `alert-toast ${tipo} show`;

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
};
