/**
 * Service Worker for Expense 記帳 PWA
 * 提供離線快取與更新策略
 */

const CACHE_NAME = 'expense-app-v1';
const RESOURCES_TO_CACHE = [
  '/expense.html',
  '/favicon.png',
  '/manifest.json',
  // 外部資源 (網路優先策略)
  'https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap',
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200',
  'https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js',
  'https://cdn.jsdelivr.net/npm/ag-grid-community@32.3.3/dist/ag-grid-community.min.js',
  'https://cdn.jsdelivr.net/npm/ag-grid-community@32.3.3/styles/ag-grid.css',
  'https://cdn.jsdelivr.net/npm/ag-grid-community@32.3.3/styles/ag-theme-quartz.css'
];

// 安裝 Service Worker
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker...');
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching app shell');
      // 僅快取核心資源，外部資源使用網路優先策略
      return cache.addAll([
        '/expense.html',
        '/favicon.png',
        '/manifest.json'
      ]);
    })
  );
  self.skipWaiting();
});

// 啟用 Service Worker
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('[SW] Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// 攔截請求 - 網路優先，快取備援策略
self.addEventListener('fetch', (event) => {
  const { request } = event;
  
  // 跳過非 GET 請求
  if (request.method !== 'GET') {
    return;
  }

  // 跳過 Google Apps Script API 請求（總是使用網路）
  if (request.url.includes('script.google.com')) {
    return;
  }

  event.respondWith(
    // 網路優先策略（適合動態內容）
    fetch(request)
      .then((response) => {
        // 成功取得網路回應，複製並儲存到快取
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        // 網路失敗，嘗試從快取讀取
        return caches.match(request).then((cachedResponse) => {
          if (cachedResponse) {
            console.log('[SW] Serving from cache:', request.url);
            return cachedResponse;
          }
          
          // 如果是 HTML 請求且沒有快取，返回離線頁面
          if (request.headers.get('accept').includes('text/html')) {
            return caches.match('/expense.html');
          }
        });
      })
  );
});

// 背景同步（未來可擴展）
self.addEventListener('sync', (event) => {
  console.log('[SW] Background sync:', event.tag);
  if (event.tag === 'sync-expenses') {
    event.waitUntil(syncExpenses());
  }
});

async function syncExpenses() {
  // 未來可實作離線資料同步邏輯
  console.log('[SW] Syncing expenses...');
}

// 推送通知（未來可擴展）
self.addEventListener('push', (event) => {
  console.log('[SW] Push notification received');
  const data = event.data ? event.data.json() : {};
  const options = {
    body: data.body || '您有新的記帳提醒',
    icon: '/favicon.png',
    badge: '/favicon.png',
    vibrate: [200, 100, 200]
  };
  
  event.waitUntil(
    self.registration.showNotification(data.title || 'Expense 記帳', options)
  );
});
