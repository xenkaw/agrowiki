(function () {
  // ── Skip link (keyboard accessibility) ──
  const skipLink = document.createElement('a');
  skipLink.href = '#main-content';
  skipLink.className = 'skip-link';
  skipLink.textContent = 'Перейти к содержимому';
  document.body.prepend(skipLink);
  const mainEl = document.querySelector('main.app-main');
  if (mainEl && !mainEl.id) mainEl.id = 'main-content';

  // ── Mobile menu with aria-expanded ──
  const menuButton = document.querySelector('[data-mobile-menu]');
  const menuPanel = document.querySelector('[data-mobile-panel]');
  if (menuButton && menuPanel) {
    menuButton.addEventListener('click', () => {
      const isOpen = menuPanel.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
    });
    // Close on Escape
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuPanel.classList.contains('open')) {
        menuPanel.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.focus();
      }
    });
    // Close when clicking outside
    document.addEventListener('click', (e) => {
      if (!menuPanel.contains(e.target) && !menuButton.contains(e.target)) {
        menuPanel.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
      }
    });
  }

  document.querySelectorAll('[data-chip]').forEach((chip) => {
    chip.addEventListener('click', () => {
      const parent = chip.closest('.chips');
      if (!parent) return;
      parent.querySelectorAll('[data-chip]').forEach((item) => item.classList.remove('active'));
      chip.classList.add('active');
    });
  });

  document.querySelectorAll('[data-open-modal]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const modal = document.getElementById(trigger.getAttribute('data-open-modal'));
      if (modal) {
        document.querySelectorAll('.modal-backdrop.open').forEach((item) => {
          item.classList.remove('open');
          item.setAttribute('aria-hidden', 'true');
        });
        modal.classList.add('open');
        modal.setAttribute('aria-hidden', 'false');
      }
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((button) => {
    button.addEventListener('click', () => {
      const modal = button.closest('.modal-backdrop');
      if (modal) {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      }
    });
  });

  document.querySelectorAll('.modal-backdrop').forEach((backdrop) => {
    backdrop.addEventListener('click', (event) => {
      if (event.target === backdrop) {
        backdrop.classList.remove('open');
        backdrop.setAttribute('aria-hidden', 'true');
      }
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      document.querySelectorAll('.modal-backdrop.open').forEach((modal) => {
        modal.classList.remove('open');
        modal.setAttribute('aria-hidden', 'true');
      });
    }
  });

  document.querySelectorAll('[data-table-search]').forEach((input) => {
    const table = input.closest('.table-card, .data-panel')?.querySelector('table');
    if (!table) return;
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    const emptyRow = table.querySelector('[data-empty-row]');
    const filter = () => {
      const value = input.value.trim().toLowerCase();
      let shown = 0;
      rows.forEach((row) => {
        if (row === emptyRow) return;
        const text = row.textContent.toLowerCase();
        const match = !value || text.includes(value);
        row.style.display = match ? '' : 'none';
        if (match) shown += 1;
      });
      if (emptyRow) emptyRow.style.display = shown ? 'none' : '';
    };
    input.addEventListener('input', filter);
    filter();
  });

  document.querySelectorAll('[data-reset-search]').forEach((button) => {
    button.addEventListener('click', () => {
      const panel = button.closest('.table-card, .data-panel');
      const input = panel?.querySelector('[data-table-search]');
      if (input) {
        input.value = '';
        input.dispatchEvent(new Event('input'));
        input.focus();
      }
    });
  });

  document.querySelectorAll('[data-file-name]').forEach((input) => {
    input.addEventListener('change', () => {
      const target = document.querySelector(input.getAttribute('data-file-name'));
      if (target) target.textContent = input.files?.[0]?.name || 'Файл не выбран';
    });
  });

  // ── Store: auto-submit filters on change ──
  const filtersForm = document.getElementById('filters-form');
  if (filtersForm) {
    filtersForm.querySelectorAll('select, input[type=checkbox], input[type=radio]').forEach((ctrl) => {
      ctrl.addEventListener('change', () => filtersForm.submit());
    });
    // Price range: submit on blur (not on every keystroke)
    filtersForm.querySelectorAll('input[type=number]').forEach((ctrl) => {
      ctrl.addEventListener('blur', () => filtersForm.submit());
      ctrl.addEventListener('keydown', (e) => { if (e.key === 'Enter') filtersForm.submit(); });
    });
    // Count active filters and show badge
    const updateFilterBadge = () => {
      const badge = document.querySelector('.filter-active-count');
      if (!badge) return;
      let count = 0;
      filtersForm.querySelectorAll('input[type=checkbox]:checked').forEach(() => count++);
      filtersForm.querySelectorAll('input[type=radio]:checked').forEach((r) => { if (r.value && r.value !== '0') count++; });
      filtersForm.querySelectorAll('input[type=number]').forEach((n) => { if (n.value) count++; });
      const selects = filtersForm.querySelectorAll('select');
      selects.forEach((s) => { if (s.value) count++; });
      badge.textContent = String(count);
      badge.style.display = count > 0 ? '' : 'none';
    };
    filtersForm.querySelectorAll('input, select').forEach((c) => c.addEventListener('change', updateFilterBadge));
    updateFilterBadge();
  }

  // ── Product card qty +/- buttons ──
  document.querySelectorAll('[data-qty-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = btn.closest('[data-qty-wrap]')?.querySelector('input[type=number]');
      if (!input) return;
      const step = Number(btn.dataset.qtyBtn);
      const val = Number(input.value) + step;
      input.value = Math.max(Number(input.min || 1), Math.min(Number(input.max || 999), val));
    });
  });

  // ── Animate flash messages out after 4s ──
  document.querySelectorAll('.flash').forEach((flash) => {
    setTimeout(() => {
      flash.style.transition = 'opacity .4s ease, max-height .4s ease';
      flash.style.opacity = '0';
      flash.style.maxHeight = '0';
      flash.style.overflow = 'hidden';
      setTimeout(() => flash.remove(), 450);
    }, 4000);
  });

})();
