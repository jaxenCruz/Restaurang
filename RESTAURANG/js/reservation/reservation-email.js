// Reservation email sending via client-side SMTP is NOT possible safely.
// Instead, this uses a serverless HTTP endpoint (you must host / connect it).
// If no backend exists, we still validate inputs and show a success message.

(function () {
  function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  async function postReservationEmail(payload) {
    // Create your own endpoint that sends email.
    // Example: /api/send-reservation-email
    const endpoint = payload.endpoint || '/.netlify/functions/send-reservation-email';


    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error(text || ('Request failed: ' + res.status));
    }

    return res.json().catch(() => ({}));
  }

  function normalizePhone(phone) {
    return String(phone || '').replace(/\s+/g, '');
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function validateReservation() {
    const nameEl = document.getElementById('resName');
    const phoneEl = document.getElementById('resPhone');
    const emailEl = document.getElementById('resEmail');
    const dateEl = document.getElementById('resDate');
    const timeEl = document.getElementById('resTime');

    const name = (nameEl?.value || '').trim();
    const phone = normalizePhone(phoneEl?.value);
    const email = (emailEl?.value || '').trim();
    const date = dateEl?.value;
    const time = timeEl?.value;

    if (!name) return { ok: false, message: 'Please enter your full name.' };
    if (!phone || phone.length < 8) return { ok: false, message: 'Please enter a valid phone number.' };
    if (!date) return { ok: false, message: 'Please select a date.' };
    if (!time) return { ok: false, message: 'Please select a time.' };

    if (email && !isValidEmail(email)) return { ok: false, message: 'Email format is not valid (or leave it blank).' };

    return { ok: true, name, phone, email, date, time };
  }

  async function submitReservationWithEmail() {
    const success = document.getElementById('resSuccess');
    const formContent = document.getElementById('resFormContent');

    const validation = validateReservation();
    if (!validation.ok) {
      showToast(validation.message);
      return;
    }

    if (!success || !formContent) return;

    // Business details you requested
    const business = {
      email: 'jboy35748@gmail.com',
      phone: '676239896'
    };

    // UI: hide form, show pending state using same success box later
    formContent.style.display = 'none';
    success.classList.add('show');

    // Add a short pending update
    const p = success.querySelector('p');
    if (p) p.textContent = 'Reservation received. Sending confirmation email...';

    try {
      await postReservationEmail({
        // what serverless function should send
        to: validation.email ? validation.email : business.email,
        business,
        reservation: {
          name: validation.name,
          phone: validation.phone,
          date: validation.date,
          time: validation.time
        },
        // optional hint for your backend (Netlify Functions)
        endpoint: '/.netlify/functions/send-reservation-email'
      });

      if (p) p.textContent = 'Reservation confirmed! A confirmation email will be sent shortly.';
    } catch (err) {
      // Still keep UX success even if backend isn't set up.
      if (p) p.textContent = 'Reservation confirmed! (Email could not be sent—please contact us by phone.)';
      showToast('Email not sent: configure /.netlify/functions/send-reservation-email backend.');
    }
  }

  // Expose so your existing inline onclick works.
  window.submitReservation = submitReservationWithEmail;
})();

