/* ===================================================
   7 Heaven Café — Core JavaScript
   Cart, WhatsApp, Menu Filter, Scroll Animations
   =================================================== */

// ─── Cart State ─────────────────────────────────────
let cart = JSON.parse(localStorage.getItem('7hCart') || '[]');

function saveCart() {
  localStorage.setItem('7hCart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = cart.reduce((s, i) => s + i.qty, 0);
  badges.forEach(b => {
    b.textContent = count;
    b.classList.toggle('hidden', count === 0);
  });
}

function addToCart(id, name, price) {
  const existing = cart.find(i => i.id === id);
  const qtyInput = document.querySelector(`[data-item-id="${id}"] .qty-val`);
  const qty = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id, name, price: parseFloat(price), qty });
  }
  saveCart();
  showToast(`${name} added to cart!`);
  // reset qty selector
  if (qtyInput) qtyInput.value = 1;
}

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  renderCartItems();
}

function updateCartQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) return removeFromCart(id);
  saveCart();
  renderCartItems();
}

function getSubtotal() {
  return cart.reduce((s, i) => s + i.price * i.qty, 0);
}

// ─── Cart UI ────────────────────────────────────────
function openCart() {
  document.querySelector('.cart-overlay').classList.add('open');
  document.querySelector('.cart-drawer').classList.add('open');
  document.body.style.overflow = 'hidden';
  renderCartItems();
}

function closeCart() {
  document.querySelector('.cart-overlay').classList.remove('open');
  document.querySelector('.cart-drawer').classList.remove('open');
  document.body.style.overflow = '';
}

function renderCartItems() {
  const container = document.querySelector('.cart-items');
  const gulabMsg = document.querySelector('.free-gulab');
  const totalEl = document.querySelector('.total-amount');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = '<div class="cart-empty">Your cart is empty 🛒</div>';
    if (gulabMsg) gulabMsg.classList.add('hidden');
    if (totalEl) totalEl.textContent = '₹0';
    return;
  }

  let html = '';
  cart.forEach(item => {
    html += `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p>₹${item.price} × ${item.qty}</p>
        </div>
        <div class="cart-item-right">
          <div class="qty-selector">
            <button onclick="updateCartQty('${item.id}',-1)">−</button>
            <span class="qty-val">${item.qty}</span>
            <button onclick="updateCartQty('${item.id}',1)">+</button>
          </div>
          <span class="price">₹${item.price * item.qty}</span>
          <button class="cart-item-remove" onclick="removeFromCart('${item.id}')">✕</button>
        </div>
      </div>`;
  });
  container.innerHTML = html;

  const subtotal = getSubtotal();
  if (gulabMsg) gulabMsg.classList.toggle('hidden', subtotal < 399);
  if (totalEl) totalEl.textContent = `₹${subtotal}`;
}

// ─── WhatsApp Order ─────────────────────────────────
function placeOrder() {
  if (cart.length === 0) return showToast('Cart is empty!');
  const nameEl = document.getElementById('customerName');
  const addrEl = document.getElementById('customerAddress');
  const name = nameEl ? nameEl.value.trim() : '';
  const address = addrEl ? addrEl.value.trim() : '';
  if (!name) return showToast('Please enter your name');
  if (!address) return showToast('Please enter your address');

  const subtotal = getSubtotal();
  let lines = [`🛒 *New Order — 7 Heaven*`, ``, `👤 *Name:* ${name}`, `📍 *Address:* ${address}`, ``, `*Order Items:*`];
  cart.forEach(item => {
    lines.push(`• ${item.name} × ${item.qty} — ₹${item.price * item.qty}`);
  });
  if (subtotal >= 399) {
    lines.push(`• 🎁 Hot Gulab Jamun (2 pcs) — FREE`);
  }
  lines.push(``, `💰 *Total: ₹${subtotal}*`);
  if (subtotal >= 399) {
    lines.push(`🎉 *Free Gulab Jamun Added!*`);
  }
  lines.push(``, `Thank you! 🙏`);

  const msg = encodeURIComponent(lines.join('\n'));
  window.open(`https://wa.me/919501868925?text=${msg}`, '_blank');

  // clear cart
  cart = [];
  saveCart();
  closeCart();
  renderCartItems();
}

// ─── Toast Notification ─────────────────────────────
function showToast(msg) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.style.cssText = `position:fixed;bottom:90px;left:50%;transform:translateX(-50%);background:#1a1a1a;color:#fff;padding:14px 28px;border-radius:50px;font-size:.9rem;font-family:'Poppins',sans-serif;z-index:9999;opacity:0;transition:opacity .3s;border:1px solid #ff6b00;box-shadow:0 4px 20px rgba(255,107,0,.2);pointer-events:none;`;
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.style.opacity = '1';
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { toast.style.opacity = '0'; }, 2200);
}

// ─── Qty Selector on Menu Cards ─────────────────────
function changeQty(btn, delta) {
  const container = btn.closest('.qty-selector');
  const input = container.querySelector('.qty-val');
  let val = parseInt(input.value) || 1;
  val = Math.max(1, val + delta);
  input.value = val;
}

// ─── Menu Category Filter ───────────────────────────
function filterMenu(category, btn) {
  const cards = document.querySelectorAll('.menu-card');
  cards.forEach(card => {
    if (category === 'all' || card.dataset.category === category) {
      card.style.display = '';
    } else {
      card.style.display = 'none';
    }
  });
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ─── Testimonial Slider ─────────────────────────────
function initSlider() {
  const track = document.querySelector('.testimonial-track');
  const dots = document.querySelectorAll('.slider-dot');
  if (!track) return;
  let current = 0;
  const total = track.children.length;

  function goTo(idx) {
    current = ((idx % total) + total) % total;
    track.style.transform = `translateX(-${current * 100}%)`;
    dots.forEach((d, i) => d.classList.toggle('active', i === current));
  }

  window.sliderPrev = () => goTo(current - 1);
  window.sliderNext = () => goTo(current + 1);
  dots.forEach((d, i) => d.addEventListener('click', () => goTo(i)));

  // auto-slide
  setInterval(() => goTo(current + 1), 5000);
}

// ─── Navbar Scroll & Hamburger ──────────────────────
function initNavbar() {
  const nav = document.querySelector('.navbar');
  const ham = document.querySelector('.hamburger');
  const links = document.querySelector('.nav-links');

  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  });
  // trigger on load
  nav.classList.toggle('scrolled', window.scrollY > 50);

  if (ham) {
    ham.addEventListener('click', () => {
      ham.classList.toggle('open');
      links.classList.toggle('open');
    });
    // close on link click
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        ham.classList.remove('open');
        links.classList.remove('open');
      });
    });
  }
}

// ─── Scroll Animations ──────────────────────────────
function initScrollAnimations() {
  const els = document.querySelectorAll('.animate-on-scroll');
  if (!els.length) return;
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  els.forEach(el => obs.observe(el));
}

// ─── Active Page Highlight ──────────────────────────
function highlightActiveLink() {
  const path = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path || (path === '' && href === 'index.html')) {
      a.classList.add('active');
    }
  });
}

// ─── Init ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  highlightActiveLink();
  updateCartBadge();
  initSlider();

  // Cart overlay close
  const overlay = document.querySelector('.cart-overlay');
  if (overlay) overlay.addEventListener('click', closeCart);
});
