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

  // Toggle do menu mobile
  const toggleBtn = document.querySelector('.mobile-toggle');
  const sidebar = document.querySelector('.sidebar');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });

    // Fechar ao clicar fora no mobile
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 992 && !sidebar.contains(e.target) && !toggleBtn.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }
});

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
