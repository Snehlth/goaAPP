// Axzora Dark Mode Toggle
(function() {
  const btn = document.createElement('button');
  btn.id = 'theme-toggle-btn';
  btn.innerHTML = '<span id="theme-toggle-icon">🌙</span>';
  btn.title = 'Toggle dark mode';
  btn.style.position = 'fixed';
  btn.style.right = '2.2rem';
  btn.style.bottom = '2.2rem';
  btn.style.display = 'block';
  btn.style.width = '46px';
  btn.style.height = '46px';

  // Helper to keep above footer
  function adjustBtnPosition() {
    const footer = document.querySelector('.footer, footer');
    if (!footer) return;
    const footerRect = footer.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    const btnHeight = btn.offsetHeight;
    // If footer is visible in viewport, move button above it
    if (footerRect.top < windowHeight - 16) {
      const overlap = windowHeight - footerRect.top + 18;
      btn.style.bottom = overlap + 'px';
    } else {
      btn.style.bottom = '2.2rem';
    }
  }
  window.addEventListener('scroll', adjustBtnPosition);
  window.addEventListener('resize', adjustBtnPosition);
  setTimeout(adjustBtnPosition, 200); // initial adjustment after DOM
  btn.style.zIndex = '2000';
  btn.style.background = 'rgba(34,48,71,0.85)';
  btn.style.color = '#fff';
  btn.style.border = 'none';
  btn.style.borderRadius = '50%';
  btn.style.width = '46px';
  btn.style.height = '46px';
  btn.style.fontSize = '1.6rem';
  btn.style.cursor = 'pointer';
  btn.style.boxShadow = '0 2px 14px rgba(34,48,71,0.18)';
  btn.style.transition = 'background 0.3s, color 0.3s, box-shadow 0.3s';
  btn.style.backdropFilter = 'blur(6px)';

  function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    document.documentElement.classList.toggle('dark-mode', dark);
    btn.innerHTML = `<span id="theme-toggle-icon">${dark ? '☀️' : '🌙'}</span>`;
    localStorage.setItem('axzora-theme', dark ? 'dark' : 'light');
  }

  btn.onclick = function() {
    setTheme(!document.body.classList.contains('dark-mode'));
  };

  // Insert after DOM loaded
  function initThemeBtn() {
    // Always append to body for fixed positioning
    document.body.appendChild(btn);
    // Restore theme from storage
    const saved = localStorage.getItem('axzora-theme');
    if (saved === 'dark') setTheme(true);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initThemeBtn);
  } else {
    initThemeBtn();
  }
})();
