// Shared nav behaviors (scroll + mobile toggle)

(function () {
  function toggleMobileNav() {
    const mobileNav = document.getElementById('mobileNav');
    if (!mobileNav) return;
    mobileNav.classList.toggle('open');
  }

  // Expose for existing inline onclick (until we remove inline handlers)
  window.toggleMobileNav = toggleMobileNav;

  window.addEventListener('scroll', () => {
    const nav = document.getElementById('navbar');
    if (!nav) return;
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });
})();

