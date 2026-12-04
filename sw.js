/**
 * GymTrack - Service Worker para Operação 100% Offline (PWA)
 * Padrão PROESP-Br / UFRGS / CNPq
 */

const CACHE_NAME = 'gymtrack-offline-v4';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/frontend/manifest.json',
  '/frontend/assets/css/main.css',
  '/frontend/assets/css/auth-minimal.css',
  '/frontend/assets/js/nav.js',
  '/frontend/assets/js/storage.js',
  '/frontend/assets/images/icon.svg',
  '/frontend/assets/images/auth-bg.jpg',
  '/frontend/pages/Dashboard/Dashboard.html',
  '/frontend/pages/Dashboard/dashboard.css',
  '/frontend/pages/Dashboard/dashboard.js',
  '/frontend/pages/Alunos/alunos.html',
  '/frontend/pages/Alunos/alunos.css',
  '/frontend/pages/Alunos/alunos.js',
  '/frontend/pages/Alunos/perfil.html',
  '/frontend/pages/Alunos/perfil.css',
  '/frontend/pages/Alunos/perfil.js',
  '/frontend/pages/Avaliacao/avaliacao.html',
  '/frontend/pages/Avaliacao/avaliacao.css',
  '/frontend/pages/Avaliacao/avaliacao.js',
  '/frontend/pages/Historico/historico.html',
  '/frontend/pages/Historico/historico.css',
  '/frontend/pages/Historico/historico.js',
  '/frontend/pages/Gestao/gestao.html',
  '/frontend/pages/Gestao/gestao.css',
  '/frontend/pages/Gestao/gestao.js',
  '/frontend/pages/Guia/guia.html',
  '/frontend/pages/Guia/guia.css',
  '/frontend/pages/login/login.html',
  '/frontend/pages/login/style.css',
  '/frontend/pages/Cadastro/cadastro.html',
  '/frontend/pages/Cadastro/style.css',
  '/frontend/pages/Cadastro/cadastro.js',
  '/frontend/pages/onboarding/index.html',
  '/frontend/pages/onboarding/style.css',
  '/frontend/pages/onboarding/script.js',
  '/frontend/pages/AlunoPortal/portal-aluno.html',
  '/frontend/pages/AlunoPortal/portal-aluno.css',
  '/frontend/pages/AlunoPortal/portal-aluno.js'
];

// Instalação: Cache dos arquivos essenciais
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[GymTrack SW] Pré-armazenando arquivos para modo offline na quadra...');
      return cache.addAll(STATIC_ASSETS).catch((err) => {
        console.warn('[GymTrack SW] Aviso ao carregar alguns recursos estáticos:', err);
      });
    }).then(() => self.skipWaiting())
  );
});

// Ativação: Limpeza de caches antigos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('[GymTrack SW] Removendo cache antigo:', key);
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Interceptação de requisições: Network First com fallback para Cache
self.addEventListener('fetch', (event) => {
  // Ignora chamadas não GET ou esquemas externos específicos
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        // Se a resposta for válida, armazena no cache para uso futuro offline
        if (networkResponse && networkResponse.status === 200) {
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        // Se a rede falhar (quadra sem sinal/offline), entrega do Cache
        return caches.match(event.request).then((cachedResponse) => {
          if (cachedResponse) {
            return cachedResponse;
          }
          // Se for navegação de página HTML, entrega o Dashboard em cache
          if (event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html')) {
            return caches.match('/frontend/pages/Dashboard/Dashboard.html');
          }
        });
      })
  );
});
