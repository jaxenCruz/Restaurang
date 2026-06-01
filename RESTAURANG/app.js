// Shared JS for navigation + menu/cart/reservation.

// ── NAV SCROLL
window.addEventListener('scroll', () => {
  const nav = document.getElementById('navbar');
  if (!nav) return;
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

// ── MOBILE NAV
function toggleMobileNav() {
  const mobileNav = document.getElementById('mobileNav');
  if (!mobileNav) return;
  mobileNav.classList.toggle('open');
}

// ── MENU TABS
function switchTab(tab, btn) {
  document.querySelectorAll('.menu-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.menu-tab').forEach(b => b.classList.remove('active'));
  const section = document.getElementById(tab);
  if (section) section.classList.add('active');
  if (btn) btn.classList.add('active');
}

// ── CART
let cart = [];

function addToCart(name, price) {
  const existing = cart.find(i => i.name === name);
  if (existing) existing.qty++;
  else cart.push({ name, price, qty: 1 });
  updateCartBar();
  showToast(`${name} added to order`);
}

function updateCartBar() {
  const countEl = document.getElementById('cartCount');
  const totalEl = document.getElementById('cartTotal');
  const bar = document.getElementById('cartBar');
  if (!countEl || !totalEl || !bar) return;

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);

  countEl.textContent = count;
  totalEl.textContent = total.toLocaleString() + ' FCFA';

  if (count > 0) bar.classList.add('visible');
  else bar.classList.remove('visible');
}

function openOrderModal() {
  const modal = document.getElementById('orderModal');
  if (!modal) return;
  modal.classList.add('open');
  renderCartItems();
}

function closeOrderModal() {
  const modal = document.getElementById('orderModal');
  if (!modal) return;
  modal.classList.remove('open');
}

function renderCartItems() {
  const list = document.getElementById('cartItemsList');
  const modalTotal = document.getElementById('modalTotal');
  if (!list || !modalTotal) return;

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  list.innerHTML = cart.map(i => `
    <div class="cart-item">
      <div class="cart-item-name">${escapeHtml(i.name)}</div>
      <div class="cart-item-qty">
        <button class="qty-btn" onclick="changeQty(${JSON.stringify(i.name)}, -1)">−</button>
        <span>${i.qty}</span>
        <button class="qty-btn" onclick="changeQty(${JSON.stringify(i.name)}, 1)">+</button>
      </div>
      <div class="cart-item-price">${(i.price * i.qty).toLocaleString()} FCFA</div>
    </div>
  `).join('');

  modalTotal.textContent = total.toLocaleString() + ' FCFA';
}

function changeQty(name, delta) {
  const item = cart.find(i => i.name === name);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart = cart.filter(i => i.name !== name);
  updateCartBar();
  renderCartItems();
}

// Show/hide delivery address
const orderTypeEl = document.getElementById('orderType');
if (orderTypeEl) {
  orderTypeEl.addEventListener('change', function() {
    const addressGroup = document.getElementById('addressGroup');
    if (!addressGroup) return;
    addressGroup.style.display = this.value === 'delivery' ? 'block' : 'none';
  });
}

function placeOrder() {
  const nameEl = document.getElementById('orderName');
  const phoneEl = document.getElementById('orderPhone');
  const formSection = document.getElementById('orderFormSection');
  const success = document.getElementById('orderSuccess');

  if (!nameEl || !phoneEl || !formSection || !success) return;

  const name = nameEl.value.trim();
  const phone = phoneEl.value.trim();

  if (!name || !phone) { showToast('Please fill in your name and phone'); return; }
  if (cart.length === 0) { showToast('Your cart is empty'); return; }

  formSection.style.display = 'none';
  success.classList.add('show');

  cart = [];
  updateCartBar();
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

// ── TOAST
function showToast(msg) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

// ── CLOSE MODAL ON OVERLAY CLICK
const orderModal = document.getElementById('orderModal');
if (orderModal) {
  orderModal.addEventListener('click', function(e) {
    if (e.target === this) closeOrderModal();
  });
}

// ── SET MIN DATE FOR RESERVATION
const resDateEl = document.getElementById('resDate');
if (resDateEl) {
  resDateEl.min = new Date().toISOString().split('T')[0];
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '<')
    .replaceAll('>', '>')
    .replaceAll('"', '"')
    .replaceAll("'", '&#039;');
}

















