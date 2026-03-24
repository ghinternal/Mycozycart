// MyCozyCart - Main JavaScript

document.addEventListener('DOMContentLoaded', function () {
  initFlashMessages();
  initDropdowns();
  initProductSave();
  initBoardPin();
  initImageThumb();
  initOTPInputs();
  initFilters();
  initMobileSearch();
});

// ====== FLASH MESSAGES ======
function initFlashMessages() {
  const flashes = document.querySelectorAll('.flash-message');
  flashes.forEach((msg) => {
    setTimeout(() => removeFlash(msg), 5000);
    const closeBtn = msg.querySelector('.flash-close');
    if (closeBtn) closeBtn.addEventListener('click', () => removeFlash(msg));
  });
}

function removeFlash(el) {
  el.style.opacity = '0';
  el.style.transform = 'translateX(100%)';
  el.style.transition = 'all 0.3s ease';
  setTimeout(() => el.remove(), 300);
}

// ====== DROPDOWNS ======
function initDropdowns() {
  document.querySelectorAll('.nav-dropdown').forEach((dropdown) => {
    const toggle = dropdown.querySelector('[data-toggle="dropdown"]');
    if (toggle) {
      toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
      });
    }
  });

  document.addEventListener('click', () => {
    document.querySelectorAll('.nav-dropdown.open').forEach((d) => d.classList.remove('open'));
  });
}

// ====== PRODUCT SAVE / UNSAVE ======
function initProductSave() {
  document.querySelectorAll('[data-save-product]').forEach((btn) => {
    btn.addEventListener('click', async function (e) {
      e.preventDefault();
      const productId = this.dataset.saveProduct;
      try {
        const res = await fetch(`/products/${productId}/save`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        });
        const data = await res.json();
        if (data.success) {
          const isSaved = data.action === 'saved';
          this.classList.toggle('saved', isSaved);
          const icon = this.querySelector('i');
          if (icon) {
            icon.className = isSaved ? 'fas fa-heart' : 'far fa-heart';
          }
          showToast(isSaved ? 'Saved to your collection!' : 'Removed from saved');
          // Update count if displayed
          const countEl = document.querySelector(`[data-save-count="${productId}"]`);
          if (countEl && data.count !== undefined) countEl.textContent = data.count;
        }
      } catch (err) {
        showToast('Please log in to save products', 'error');
      }
    });
  });
}

// ====== BOARD PIN / UNPIN ======
function initBoardPin() {
  // Pin modal
  document.querySelectorAll('[data-pin-product]').forEach((btn) => {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      const productId = this.dataset.pinProduct;
      const modal = document.getElementById('pinModal');
      if (modal) {
        modal.dataset.productId = productId;
        modal.classList.add('open');
      }
    });
  });

  document.querySelectorAll('.modal-close, .modal-overlay').forEach((el) => {
    el.addEventListener('click', function (e) {
      if (e.target === this || this.classList.contains('modal-close')) {
        this.closest('.modal-overlay')?.classList.remove('open');
      }
    });
  });

  // Unpin
  document.querySelectorAll('[data-unpin]').forEach((btn) => {
    btn.addEventListener('click', async function (e) {
      e.preventDefault();
      if (!confirm('Remove from board?')) return;
      const boardId = this.dataset.boardId;
      const productId = this.dataset.unpin;
      try {
        const res = await fetch(`/boards/${boardId}/unpin/${productId}`, { method: 'DELETE' });
        const data = await res.json();
        if (data.success) {
          const card = this.closest('.product-card, .board-product-item');
          if (card) card.remove();
          showToast('Removed from board');
        }
      } catch (err) {
        showToast('Error removing from board', 'error');
      }
    });
  });
}

// ====== IMAGE THUMBNAILS ======
function initImageThumb() {
  const mainImg = document.getElementById('mainProductImage');
  if (!mainImg) return;

  document.querySelectorAll('.product-thumb').forEach((thumb) => {
    thumb.addEventListener('click', function () {
      document.querySelectorAll('.product-thumb').forEach((t) => t.classList.remove('active'));
      this.classList.add('active');
      mainImg.src = this.dataset.full || this.querySelector('img')?.src;
    });
  });
}

// ====== OTP INPUT ======
function initOTPInputs() {
  const inputs = document.querySelectorAll('.otp-input');
  if (!inputs.length) return;

  inputs.forEach((input, i) => {
    input.addEventListener('input', function () {
      if (this.value.length === 1 && i < inputs.length - 1) {
        inputs[i + 1].focus();
      }
      updateOTPValue();
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'Backspace' && !this.value && i > 0) {
        inputs[i - 1].focus();
      }
    });

    input.addEventListener('paste', function (e) {
      const pasted = e.clipboardData.getData('text').trim();
      if (/^\d{4,6}$/.test(pasted)) {
        e.preventDefault();
        [...pasted].forEach((ch, idx) => {
          if (inputs[idx]) inputs[idx].value = ch;
        });
        inputs[Math.min(pasted.length - 1, inputs.length - 1)].focus();
        updateOTPValue();
      }
    });
  });

  function updateOTPValue() {
    const combined = [...inputs].map((i) => i.value).join('');
    const hidden = document.getElementById('otpValue');
    if (hidden) hidden.value = combined;
  }
}

// ====== FILTERS ======
function initFilters() {
  const form = document.getElementById('filterForm');
  if (!form) return;

  // Auto-submit on select change
  form.querySelectorAll('select').forEach((sel) => {
    sel.addEventListener('change', () => form.submit());
  });

  // Filter chips
  document.querySelectorAll('.filter-chip[data-filter]').forEach((chip) => {
    chip.addEventListener('click', function () {
      const name = this.dataset.filter;
      const val = this.dataset.value;
      const input = form.querySelector(`[name="${name}"]`);
      if (input) {
        input.value = this.classList.contains('active') ? '' : val;
        this.closest('.filter-chips')
          ?.querySelectorAll('.filter-chip')
          .forEach((c) => c.classList.remove('active'));
        if (input.value) this.classList.add('active');
        form.submit();
      }
    });
  });
}

// ====== MOBILE SEARCH ======
function initMobileSearch() {
  const toggle = document.getElementById('mobileSearchToggle');
  const bar = document.getElementById('mobileSearchBar');
  if (toggle && bar) {
    toggle.addEventListener('click', () => {
      bar.classList.toggle('open');
      if (bar.classList.contains('open')) bar.querySelector('input')?.focus();
    });
  }
}

// ====== TOAST ======
function showToast(msg, type = 'success') {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.style.background = type === 'error' ? 'var(--danger)' : 'var(--dark)';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// ====== CONFIRM DELETE ======
document.querySelectorAll('[data-confirm]').forEach((el) => {
  el.addEventListener('click', function (e) {
    if (!confirm(this.dataset.confirm || 'Are you sure?')) {
      e.preventDefault();
    }
  });
});

// ====== AFFILIATE CLICK TRACKING ======
document.querySelectorAll('[data-track-click]').forEach((link) => {
  link.addEventListener('click', function () {
    const productId = this.dataset.trackClick;
    fetch(`/products/${productId}/click`, { method: 'POST' }).catch(() => {});
  });
});

// ====== BOARD PIN FORM SUBMIT ======
const pinBoardForm = document.getElementById('pinBoardForm');
if (pinBoardForm) {
  pinBoardForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    const modal = document.getElementById('pinModal');
    const productId = modal?.dataset.productId;
    const boardId = this.querySelector('[name="boardId"]')?.value;
    const notes = this.querySelector('[name="notes"]')?.value;

    if (!boardId) return showToast('Select a board', 'error');

    try {
      const res = await fetch(`/boards/${boardId}/pin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, notes }),
      });
      const data = await res.json();
      if (data.success) {
        showToast('Pinned to board!');
        modal.classList.remove('open');
      } else {
        showToast(data.message || 'Error pinning product', 'error');
      }
    } catch (err) {
      showToast('Error pinning product', 'error');
    }
  });
}
