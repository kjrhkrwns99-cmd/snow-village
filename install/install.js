(() => {
  const button = document.getElementById('svInstall');
  const guide = document.getElementById('svInstallGuide');
  const steps = document.getElementById('svInstallSteps');
  const standalone = matchMedia('(display-mode: standalone)');
  let pending = null;
  let installed = false;
  const sync = () => {
    button.hidden = installed || standalone.matches || navigator.standalone === true;
  };
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pending = event;
    sync();
  });
  window.addEventListener('appinstalled', () => {
    installed = true;
    pending = null;
    if (guide.open) guide.close();
    sync();
  });
  standalone.addEventListener?.('change', sync);
  button.addEventListener('click', async () => {
    if (pending) {
      const event = pending;
      pending = null;
      try { await event.prompt(); return; } catch (_) { /* Fall back to instructions. */ }
    }
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      steps.textContent = 'Safari에서 공유 → 홈 화면에 추가를 누르세요. 다른 앱 안에서 열었다면 Safari로 열어 주세요.';
    } else if (/Android/.test(navigator.userAgent)) {
      steps.textContent = 'Chrome에서 이 페이지를 열고 ⋮ → 앱 설치를 누르세요. 홈 화면에 추가가 보이면 그 안에서 설치를 선택하세요.';
    } else {
      steps.textContent = 'Chrome 주소창의 설치 아이콘을 누르세요. 안 보이면 ⋮ 메뉴에서 스노우 빌리지 설치를 찾아주세요.';
    }
    guide.showModal();
  });
  sync();
})();
