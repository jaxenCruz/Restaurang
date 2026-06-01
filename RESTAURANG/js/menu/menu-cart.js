// Menu cart + order modal logic

(function () {
  let cart = [];

  function escapeHtml(str) {
    return String(str)
      .replaceAll('&', '&amp;')
      .replaceAll('<', '<')
      .replaceAll('>', '>')
      .replaceAll('"', '"')
      .replaceAll("'", '&#039;');
  }

  function updateCartBar() {
    const countEl = document.getElementById('cartCount');
    const totalEl = document.getElementById('cartTotal');
    const bar = document.getElementById('cartBar');
    if (!countEl || !totalEl || !bar) return;

    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const count = cart.reduce((s, i) => s + i.qty, 0);

    countEl.textContent = String(count);
    totalEl.textContent = total.toLocaleString() + ' FCFA';

    if (count > 0) bar.classList.add('visible');
    else bar.classList.remove('visible');
  }

  function showToast(msg) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3200);
  }

  function addToCart(name, price) {
    const safeName = String(name);
    const safePrice = Number(price);

    if (!safeName || Number.isNaN(safePrice) || safePrice < 0) return;

    const existing = cart.find(i => i.name === safeName);
    if (existing) existing.qty++;
    else cart.push({ name: safeName, price: safePrice, qty: 1 });

    updateCartBar();
    showToast(`${safeName} added to order`);
  }

  function renderCartItems() {
    const list = document.getElementById('cartItemsList');
    const modalTotal = document.getElementById('modalTotal');
    if (!list || !modalTotal) return;

    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

    list.innerHTML = cart
      .map(i => `
        <div class="cart-item">
          <div class="cart-item-name">${escapeHtml(i.name)}</div>
          <div class="cart-item-qty">
            <button class="qty-btn" data-name="${escapeHtml(i.name)}" data-delta="-1">−</button>
            <span>${i.qty}</span>
            <button class="qty-btn" data-name="${escapeHtml(i.name)}" data-delta="1">+</button>
          </div>
          <div class="cart-item-price">${(i.price * i.qty).toLocaleString()} FCFA</div>
        </div>
      `)
      .join('');

    modalTotal.textContent = total.toLocaleString() + ' FCFA';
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

  function placeOrder() {
    const nameEl = document.getElementById('orderName');
    const phoneEl = document.getElementById('orderPhone');
    const formSection = document.getElementById('orderFormSection');
    const success = document.getElementById('orderSuccess');

    if (!nameEl || !phoneEl || !formSection || !success) return;

    const name = nameEl.value.trim();
    const phone = phoneEl.value.trim();

    if (!name || !phone) {
      showToast('Please fill in your name and phone');
      return;
    }
    if (cart.length === 0) {
      showToast('Your cart is empty');
      return;
    }

    formSection.style.display = 'none';
    success.classList.add('show');

    cart = [];
    updateCartBar();
  }

  // Delegated qty change (no inline onclick)
  function onCartQtyClick(e) {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;

    const name = btn.getAttribute('data-name');
    const delta = Number(btn.getAttribute('data-delta'));
    if (!name || Number.isNaN(delta)) return;

    const item = cart.find(i => i.name === name);
    if (!item) return;

    item.qty += delta;
    if (item.qty <= 0) cart = cart.filter(i => i.name !== name);

    updateCartBar();
    renderCartItems();
  }

  // Expose for existing inline onclick while we migrate HTML
  window.addToCart = addToCart;
  window.openOrderModal = openOrderModal;
  window.closeOrderModal = closeOrderModal;
  window.placeOrder = placeOrder;

  // Wire listeners only if menu DOM exists
  if (document.getElementById('menu')) {
    document.addEventListener('click', onCartQtyClick);

    const orderModal = document.getElementById('orderModal');
    if (orderModal) {
      orderModal.addEventListener('click', function (e) {
        if (e.target === this) closeOrderModal();
      });
    }
  }
})();

