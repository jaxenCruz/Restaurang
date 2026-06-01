// Menu tabs

(function () {
  function switchTab(tab, btn) {
    document.querySelectorAll('.menu-section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.menu-tab').forEach(b => b.classList.remove('active'));

    const section = document.getElementById(tab);
    if (section) section.classList.add('active');
    if (btn) btn.classList.add('active');
  }

  // Expose for existing inline onclick (we can remove later)
  window.switchTab = switchTab;
})();

