/**
 * SecRads — Main JavaScript
 */

/** @type {Record<string, unknown>|null} */
let content = null;

/**
 * Get a nested value from an object using a dot path (e.g. "faq.items.0.question").
 * @param {Record<string, unknown>} obj
 * @param {string} path
 * @returns {string|string[]|Record<string, unknown>|undefined}
 */
function getValue(obj, path) {
  const parts = path.split('.');
  let current = obj;
  for (const part of parts) {
    if (current == null) return undefined;
    const key = /^\d+$/.test(part) ? parseInt(part, 10) : part;
    current = current[key];
  }
  return current;
}

/**
 * Apply loaded content to the page: meta, all [data-content], and dynamic blocks.
 * @param {Record<string, unknown>} data
 */
function applyContent(data) {
  const meta = data.meta;
  if (meta && typeof meta === 'object') {
    if (typeof meta.title === 'string') {
      document.title = meta.title;
    }
    const descMeta = document.querySelector('meta[name="description"]');
    if (descMeta && typeof meta.description === 'string') {
      descMeta.setAttribute('content', meta.description);
    }
  }

  document.querySelectorAll('[data-content]').forEach((el) => {
    const path = el.getAttribute('data-content');
    if (!path) return;
    const value = getValue(data, path);
    if (value == null) return;
    const isHtml = el.getAttribute('data-html') === 'true';
    if (isHtml && typeof value === 'string') {
      el.innerHTML = value;
    } else if (typeof value === 'string') {
      el.textContent = value;
    }
  });

  document.querySelectorAll('[data-placeholder]').forEach((el) => {
    const path = el.getAttribute('data-placeholder');
    if (!path) return;
    const value = getValue(data, path);
    if (typeof value === 'string') {
      el.setAttribute('placeholder', value);
    }
  });

  fillMarquee(data);
  fillContactRoleOptions(data);
  fillContactHours(data);
  setContactEmailHref(data);
}

/**
 * Fill marquee track with items from content (duplicated for seamless loop).
 * @param {Record<string, unknown>} data
 */
function fillMarquee(data) {
  const marquee = data.marquee;
  if (!marquee || typeof marquee !== 'object') return;
  const items = marquee.items;
  const dot = (marquee.dot != null && typeof marquee.dot === 'string') ? marquee.dot : '✦';
  if (!Array.isArray(items)) return;

  const track = document.querySelector('.marquee-track');
  if (!track) return;

  track.innerHTML = '';
  const fragment = document.createDocumentFragment();
  for (let i = 0; i < 2; i++) {
    items.forEach((label) => {
      const span = document.createElement('span');
      span.className = 'marquee-item';
      span.appendChild(document.createTextNode(label));
      const dotSpan = document.createElement('span');
      dotSpan.className = 'marquee-dot';
      dotSpan.textContent = dot;
      dotSpan.setAttribute('aria-hidden', 'true');
      span.appendChild(dotSpan);
      fragment.appendChild(span);
    });
  }
  track.appendChild(fragment);
}

/**
 * Fill contact form role select options from content.
 * @param {Record<string, unknown>} data
 */
function fillContactRoleOptions(data) {
  const form = data.contact && data.contact.form;
  if (!form || typeof form !== 'object') return;
  const options = form.roleOptions;
  if (!Array.isArray(options)) return;

  const select = document.getElementById('role');
  if (!select) return;

  select.innerHTML = '';
  const placeholder = form.rolePlaceholder;
  const placeholderOpt = document.createElement('option');
  placeholderOpt.value = '';
  placeholderOpt.textContent = typeof placeholder === 'string' ? placeholder : 'Select your role';
  select.appendChild(placeholderOpt);

  options.forEach((label) => {
    const opt = document.createElement('option');
    opt.value = String(label).toLowerCase().replace(/\s*\/\s*/g, '-').replace(/\s+/g, '-');
    opt.textContent = label;
    select.appendChild(opt);
  });
}

/**
 * Fill contact support hours (allow newline in value).
 * @param {Record<string, unknown>} data
 */
function fillContactHours(data) {
  const contact = data.contact;
  if (!contact || typeof contact !== 'object') return;
  const value = contact.hoursValue;
  if (typeof value !== 'string') return;

  const el = document.querySelector('[data-content="contact.hoursValue"]');
  if (!el) return;
  el.innerHTML = value.replace(/\n/g, '<br>');
}

/**
 * Set contact email link href from content.
 * @param {Record<string, unknown>} data
 */
function setContactEmailHref(data) {
  const email = data.contact && data.contact.emailValue;
  if (typeof email !== 'string') return;
  const link = document.querySelector('a[href^="mailto:"]');
  if (link) {
    link.setAttribute('href', 'mailto:' + email);
  }
}

/**
 * Load content.json and apply to the page.
 */
function loadContent() {
  fetch('data/content.json')
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load content');
      return res.json();
    })
    .then((data) => {
      content = data;
      applyContent(data);
    })
    .catch((err) => {
      console.warn('Content load failed:', err);
    });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadContent);
} else {
  loadContent();
}

/**
 * Toggle mobile navigation menu open/close.
 */
function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  if (menu) {
    menu.classList.toggle('open');
  }
}

/**
 * Toggle FAQ accordion item open/close.
 * @param {HTMLElement} btn - The clicked FAQ question button.
 */
function toggleFaq(btn) {
  const item = btn.closest('.faq-item');
  if (item) {
    item.classList.toggle('open');
  }
}
