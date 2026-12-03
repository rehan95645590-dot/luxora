/**
 * Oreliaa Atelier — Core Interactive Theme Script
 */
document.addEventListener('DOMContentLoaded', () => {
  initCartDrawer();
  initMobileNav();
  initCurrencyModal();
  initAccordions();
  initProductVariants();
  initProductGallery();
});

// Mobile Navigation Drawer Controller
function initMobileNav() {
  const drawer = document.getElementById('mobile-nav-drawer');
  const backdrop = document.getElementById('mobile-nav-backdrop');
  const openBtn = document.querySelector('[data-mobile-nav-open]');
  const closeTriggers = document.querySelectorAll('[data-mobile-nav-close]');

  if (!drawer || !backdrop || !openBtn) return;

  function openNav() {
    drawer.classList.add('active');
    backdrop.classList.add('active');
    drawer.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeNav() {
    drawer.classList.remove('active');
    backdrop.classList.remove('active');
    drawer.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  openBtn.addEventListener('click', (e) => {
    e.preventDefault();
    openNav();
  });

  closeTriggers.forEach(el => {
    el.addEventListener('click', closeNav);
  });
}

// Cart Drawer Controller
function initCartDrawer() {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-drawer-backdrop');
  const openButtons = document.querySelectorAll('[data-cart-drawer-open]');
  const closeButtons = document.querySelectorAll('[data-cart-drawer-close]');

  if (!drawer || !backdrop) return;

  function openDrawer() {
    drawer.classList.add('active');
    backdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    drawer.classList.remove('active');
    backdrop.classList.remove('active');
    document.body.style.overflow = '';
  }

  openButtons.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openDrawer();
  }));

  closeButtons.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    closeDrawer();
  }));

  backdrop.addEventListener('click', closeDrawer);

  // Intercept Add to Cart forms for seamless slide-out drawer
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('form[action*="/cart/add"]');
    if (!form) return;

    e.preventDefault();
    const submitBtn = form.querySelector('[type="submit"]');
    const originalText = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Handcrafting Order...</span>';
    }

    try {
      const formData = new FormData(form);
      const res = await fetch('/cart/add.js', {
        method: 'POST',
        body: formData
      });
      if (res.ok) {
        await updateCartState();
        openDrawer();
      }
    } catch (err) {
      console.error('Add to cart failed:', err);
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
      }
    }
  });

  // Handle quantity +/- and Remove buttons inside cart drawer
  drawer.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-cart-qty-update]');
    if (!btn) return;

    e.preventDefault();
    const line = Number(btn.dataset.line);
    const quantity = Math.max(0, Number(btn.dataset.qty));
    if (!line) return;

    btn.disabled = true;
    try {
      const res = await fetch('/cart/change.js', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ line, quantity })
      });
      if (res.ok) {
        await updateCartState();
      }
    } catch (err) {
      console.error('Cart update failed:', err);
    } finally {
      btn.disabled = false;
    }
  });
}

async function updateCartState() {
  try {
    const [cartRes, sectionRes] = await Promise.all([
      fetch('/cart.js'),
      fetch('/?section_id=cart-drawer')
    ]);

    if (cartRes.ok) {
      const cart = await cartRes.json();
      const countBubbles = document.querySelectorAll('.cart-count-bubble');
      countBubbles.forEach(b => {
        b.textContent = cart.item_count;
        b.style.display = cart.item_count > 0 ? 'flex' : 'none';
      });
    }

    if (sectionRes.ok) {
      const html = await sectionRes.text();
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const nextDynamic = doc.getElementById('cart-drawer-dynamic');
      const currentDynamic = document.getElementById('cart-drawer-dynamic');
      if (nextDynamic && currentDynamic) {
        currentDynamic.innerHTML = nextDynamic.innerHTML;
      }
    }
  } catch (err) {
    console.error('Failed to update cart state', err);
  }
}

// Regional & Currency Modal
function initCurrencyModal() {
  const modal = document.getElementById('country-currency-modal');
  const openButtons = document.querySelectorAll('[data-currency-modal-open]');
  const closeButtons = document.querySelectorAll('[data-modal-close]');
  const regionCards = document.querySelectorAll('.region-card');

  if (!modal) return;

  function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
  }

  openButtons.forEach(btn => btn.addEventListener('click', (e) => {
    e.preventDefault();
    openModal();
  }));

  closeButtons.forEach(btn => btn.addEventListener('click', closeModal));

  regionCards.forEach(card => {
    card.addEventListener('click', () => {
      regionCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const currency = card.dataset.currency;
      const country = card.dataset.country;
      const triggerLabel = document.querySelector('[data-active-region-label]');
      if (triggerLabel) {
        triggerLabel.textContent = `${country} (${currency})`;
      }
      setTimeout(closeModal, 250);
    });
  });
}

// Collapsible Accordions (Materials, Leather Grading, Electrics)
function initAccordions() {
  const triggers = document.querySelectorAll('[data-accordion-trigger]');
  triggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const parent = trigger.closest('.accordion-item');
      if (parent) {
        parent.classList.toggle('active');
      }
    });
  });
}

// Product Variant & Swatch Selector
function initProductVariants() {
  const swatches = document.querySelectorAll('.swatch-option');
  swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      const parent = swatch.closest('.swatch-group');
      if (parent) {
        parent.querySelectorAll('.swatch-option').forEach(s => s.classList.remove('active'));
        swatch.classList.add('active');
        const selectedValue = swatch.dataset.value;
        const label = parent.querySelector('.selected-swatch-name');
        if (label) label.textContent = selectedValue;
      }
    });
  });

  const plugOptions = document.querySelectorAll('.plug-pill');
  plugOptions.forEach(pill => {
    pill.addEventListener('click', () => {
      const parent = pill.closest('.plug-group');
      if (parent) {
        parent.querySelectorAll('.plug-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
      }
    });
  });
}

// Product Page Multi-Image Gallery
function initProductGallery() {
  const gallery = document.querySelector('[data-product-gallery]');
  if (!gallery) return;

  const mainImg = document.getElementById('main-product-featured-img');
  const thumbs = Array.from(gallery.querySelectorAll('[data-gallery-thumb]'));
  const prevBtn = gallery.querySelector('[data-gallery-prev]');
  const nextBtn = gallery.querySelector('[data-gallery-next]');

  if (!mainImg || thumbs.length === 0) return;

  let currentIndex = 0;

  function showSlide(index) {
    currentIndex = (index + thumbs.length) % thumbs.length;
    const activeThumb = thumbs[currentIndex];
    const newSrc = activeThumb.dataset.mediaSrc;
    const newAlt = activeThumb.dataset.mediaAlt;

    if (newSrc) mainImg.src = newSrc;
    if (newAlt) mainImg.alt = newAlt;

    thumbs.forEach((t, i) => t.classList.toggle('active', i === currentIndex));
  }

  thumbs.forEach((thumb, index) => {
    thumb.addEventListener('click', () => showSlide(index));
  });

  if (prevBtn) {
    prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));
  }
}
