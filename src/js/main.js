(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initDropdowns() {
    const toggles = [...document.querySelectorAll('[data-dropdown-toggle]')];
    const closeAll = (restore = false) => {
      toggles.forEach(toggle => {
        const panel = document.getElementById(toggle.getAttribute('aria-controls'));
        toggle.setAttribute('aria-expanded', 'false');
        panel?.classList.remove('is-open');
        if (restore && toggle === document.activeElement) toggle.focus();
      });
    };
    toggles.forEach(toggle => {
      const panel = document.getElementById(toggle.getAttribute('aria-controls'));
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        closeAll();
        if (!open) { toggle.setAttribute('aria-expanded', 'true'); panel?.classList.add('is-open'); }
      });
      toggle.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
          event.preventDefault(); closeAll(); toggle.setAttribute('aria-expanded', 'true'); panel?.classList.add('is-open');
          panel?.querySelector('a')?.focus();
        }
      });
      panel?.addEventListener('keydown', event => {
        if (event.key === 'Escape') { event.preventDefault(); closeAll(); toggle.focus(); }
      });
    });
    document.addEventListener('click', event => { if (!event.target.closest('[data-site-header]')) closeAll(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeAll(); });
  }

  function initMobileMenu() {
    const toggle = document.querySelector('[data-mobile-toggle]');
    const menu = document.querySelector('[data-mobile-menu]');
    if (!toggle || !menu) return;
    const icon = toggle.querySelector('[data-mobile-icon]');
    const setOpen = open => {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close mobile menu' : 'Open mobile menu');
      menu.classList.toggle('hidden', !open);
      icon?.classList.toggle('fa-bars', !open);
      icon?.classList.toggle('fa-xmark', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (!open) menu.querySelectorAll('[data-mobile-panel]').forEach(panel => panel.classList.add('hidden'));
      if (!open) menu.querySelectorAll('[data-mobile-submenu]').forEach(button => button.setAttribute('aria-expanded', 'false'));
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    document.querySelector('[data-mobile-close]')?.addEventListener('click', () => { setOpen(false); toggle.focus(); });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setOpen(false); toggle.focus(); }
    });
    window.matchMedia('(min-width: 900px)').addEventListener('change', event => { if (event.matches) setOpen(false); });
    document.querySelectorAll('[data-mobile-submenu]').forEach(button => {
      button.addEventListener('click', () => {
        const panel = document.getElementById(button.getAttribute('aria-controls'));
        const open = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!open));
        panel?.classList.toggle('hidden', open);
      });
    });
  }

  function initAccordions() {
    document.querySelectorAll('[data-accordion-button]').forEach(button => {
      button.addEventListener('click', () => {
        const panel = document.getElementById(button.getAttribute('aria-controls'));
        const open = button.getAttribute('aria-expanded') === 'true';
        button.setAttribute('aria-expanded', String(!open));
        if (panel) panel.hidden = open;
      });
    });
  }

  function initTabs() {
    document.querySelectorAll('[data-tabs]').forEach(group => {
      const tabs = [...group.querySelectorAll('[data-tab]')];
      const panels = [...group.querySelectorAll('[data-tab-panel]')];
      const activate = tab => {
        tabs.forEach(item => { item.setAttribute('aria-selected', String(item === tab)); item.tabIndex = item === tab ? 0 : -1; });
        panels.forEach(panel => { panel.hidden = panel.id !== tab.getAttribute('aria-controls'); });
      };
      tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => activate(tab));
        tab.addEventListener('keydown', event => {
          if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
          event.preventDefault();
          const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
          activate(tabs[next]); tabs[next].focus();
        });
      });
    });
  }

  function initCarousels() {
    document.querySelectorAll('[data-carousel]').forEach(carousel => {
      const slides = [...carousel.querySelectorAll('[data-slide]')];
      const status = carousel.querySelector('[data-carousel-status]');
      let index = 0;
      const show = next => {
        index = (next + slides.length) % slides.length;
        slides.forEach((slide, position) => { slide.hidden = position !== index; });
        if (status) status.textContent = `${index + 1} of ${slides.length}`;
      };
      carousel.querySelector('[data-carousel-prev]')?.addEventListener('click', () => show(index - 1));
      carousel.querySelector('[data-carousel-next]')?.addEventListener('click', () => show(index + 1));
      show(0);
    });
  }

  function initPricing() {
    document.querySelectorAll('[data-pricing]').forEach(pricing => {
      const buttons = [...pricing.querySelectorAll('[data-billing]')];
      const update = period => {
        buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.billing === period)));
        pricing.querySelectorAll('[data-price]').forEach(price => { price.textContent = price.dataset[period]; });
        pricing.querySelectorAll('[data-regular-price]').forEach(price => {
          const value = price.dataset[period];
          price.textContent = value || '';
          price.hidden = !value;
        });
        pricing.querySelectorAll('[data-billing-note]').forEach(note => { note.textContent = period === 'yearly' ? 'user / mo · billed yearly' : 'user / mo · billed monthly'; });
      };
      buttons.forEach(button => button.addEventListener('click', () => update(button.dataset.billing)));
      update('yearly');
    });
  }

  function initCollections() {
    document.querySelectorAll('[data-collection]').forEach(collection => {
      const input = collection.querySelector('[data-search-input]');
      const filters = [...collection.querySelectorAll('[data-filter]')];
      const items = [...collection.querySelectorAll('[data-collection-item]')];
      const empty = collection.querySelector('[data-empty-state]');
      const count = collection.querySelector('[data-result-count]');
      const apply = () => {
        const query = (input?.value || '').trim().toLowerCase();
        let visible = 0;
        items.forEach(item => {
          const textMatch = !query || (item.dataset.search || item.textContent).toLowerCase().includes(query);
          const filterMatch = filters.every(filter => filter.value === 'all' || (item.dataset[filter.dataset.filter] || '').split(',').includes(filter.value));
          item.hidden = !(textMatch && filterMatch);
          if (!item.hidden) visible++;
        });
        if (empty) empty.hidden = visible !== 0;
        if (count) count.textContent = `${visible} ${visible === 1 ? 'result' : 'results'}`;
      };
      input?.addEventListener('input', apply);
      filters.forEach(filter => filter.addEventListener('change', apply));
      const params = new URLSearchParams(window.location.search);
      const requested = params.get('category') || params.get('team');
      if (requested && filters[0] && [...filters[0].options].some(option => option.value === requested)) filters[0].value = requested;
      apply();
    });
  }

  function initForms() {
    document.querySelectorAll('[data-demo-form]').forEach(form => {
      form.setAttribute('novalidate', '');
      const showError = (field, message) => {
        const error = form.querySelector(`[data-error-for="${field.id}"]`);
        field.setAttribute('aria-invalid', String(Boolean(message)));
        if (error) { error.textContent = message; error.classList.toggle('is-visible', Boolean(message)); }
      };
      const validate = field => {
        let message = '';
        const value = field.type === 'checkbox' ? field.checked : field.value.trim();
        if (field.required && !value) message = field.type === 'checkbox' ? 'Please confirm before continuing.' : 'This field is required.';
        else if (field.type === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) message = 'Enter a valid email address.';
        else if (field.minLength > 0 && value.length < field.minLength) message = `Use at least ${field.minLength} characters.`;
        else if (field.dataset.match && value !== document.getElementById(field.dataset.match)?.value) message = 'Passwords do not match.';
        showError(field, message);
        return !message;
      };
      form.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('blur', () => validate(field));
        field.addEventListener('input', () => { if (field.getAttribute('aria-invalid') === 'true') validate(field); });
      });
      form.addEventListener('submit', event => {
        event.preventDefault();
        const fields = [...form.querySelectorAll('input, select, textarea')];
        const valid = fields.map(validate).every(Boolean);
        if (!valid) { fields.find(field => field.getAttribute('aria-invalid') === 'true')?.focus(); return; }
        const success = form.querySelector('[data-form-success]');
        if (success) { success.hidden = false; success.focus(); }
      });
    });
    document.querySelectorAll('[data-password-toggle]').forEach(button => {
      button.addEventListener('click', () => {
        const input = document.getElementById(button.dataset.passwordToggle);
        if (!input) return;
        const visible = input.type === 'text'; input.type = visible ? 'password' : 'text';
        button.setAttribute('aria-pressed', String(!visible));
        button.textContent = visible ? 'Show password' : 'Hide password';
      });
    });
  }

  function initCookiePreferences() {
    document.querySelectorAll('[data-cookie-choice]').forEach(button => {
      button.addEventListener('click', () => {
        try { localStorage.setItem('clickup-demo-cookie-choice', button.dataset.cookieChoice); } catch {}
        const status = document.querySelector('[data-cookie-status]');
        if (status) status.textContent = `Preference saved in this browser: ${button.dataset.cookieChoice}. This demo sets no tracking cookies.`;
      });
    });
  }

  initDropdowns();
  initMobileMenu();
  initAccordions();
  initTabs();
  initCarousels();
  initPricing();
  initCollections();
  initForms();
  initCookiePreferences();
  if (reduceMotion) document.querySelectorAll('video[autoplay]').forEach(video => { video.removeAttribute('autoplay'); video.pause(); });
})();
