(function () {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Ignore registration errors in restricted preview frames
      });
    });
  }

  const installBtn = document.getElementById('pwa-install-btn');
  const iosModal = document.getElementById('pwa-ios-modal');
  const iosCloseBtn = document.getElementById('pwa-ios-close');
  const offlineBanner = document.getElementById('offline-banner');

  const isStandalone =
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    window.navigator.standalone === true;

  const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');
  let deferredPrompt = null;

  function updateInstallButton() {
    if (!installBtn) return;
    if (isStandalone) {
      installBtn.classList.add('hidden');
      return;
    }
    if (deferredPrompt || isIOS) {
      installBtn.classList.remove('hidden');
    } else {
      installBtn.classList.add('hidden');
    }
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    updateInstallButton();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (installBtn) installBtn.classList.add('hidden');
  });

  if (installBtn) {
    installBtn.addEventListener('click', async () => {
      if (deferredPrompt) {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          deferredPrompt = null;
          installBtn.classList.add('hidden');
        }
        return;
      }
      if (isIOS && iosModal) {
        iosModal.classList.remove('hidden');
      }
    });
  }

  if (iosCloseBtn && iosModal) {
    iosCloseBtn.addEventListener('click', () => iosModal.classList.add('hidden'));
    iosModal.addEventListener('click', (e) => {
      if (e.target === iosModal) iosModal.classList.add('hidden');
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !iosModal.classList.contains('hidden')) {
        iosModal.classList.add('hidden');
      }
    });
  }

  function updateOnlineStatus() {
    if (!offlineBanner) return;
    offlineBanner.classList.toggle('hidden', navigator.onLine);
  }

  window.addEventListener('online', updateOnlineStatus);
  window.addEventListener('offline', updateOnlineStatus);
  updateOnlineStatus();
  updateInstallButton();
})();
