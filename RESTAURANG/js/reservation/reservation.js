// Reservation page behavior

(function () {
  function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function submitReservation() {
    const nameEl = document.getElementById('resName');
    const phoneEl = document.getElementById('resPhone');
    const dateEl = document.getElementById('resDate');
    const timeEl = document.getElementById('resTime');
    const formContent = document.getElementById('resFormContent');
    const success = document.getElementById('resSuccess');

    if (!nameEl || !phoneEl || !dateEl || !timeEl || !formContent || !success) return;

    const name = nameEl.value.trim();
    const phone = phoneEl.value.trim();
    const date = dateEl.value;
    const time = timeEl.value;

    if (!name || !phone || !date || !time) {
      showToast('Please fill in all required fields');
      return;
    }

    formContent.style.display = 'none';
    success.classList.add('show');
  }

  // Expose for existing inline onclick.
  // Note: reservation-email.js will overwrite this with email-enabled submission.
  window.submitReservation = submitReservation;


  const resDateEl = document.getElementById('resDate');
  if (resDateEl) {
    resDateEl.min = new Date().toISOString().split('T')[0];
  }
})();

