/* Honeytreat Digital Solutions — site behaviour (no libraries) */
(function () {
  'use strict';
  var C = window.HDS_CONFIG || {};
  var header = document.querySelector('[data-header]');
  var burger = document.querySelector('[data-burger]');
  var mobile = window.matchMedia('(max-width: 900px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Products / Solutions menus ---------- */
  function panelFor(key) { return document.querySelector('[data-menu-panel="' + key + '"]'); }
  function closeMenus(except) {
    document.querySelectorAll('[data-menu-toggle]').forEach(function (b) {
      var key = b.getAttribute('data-menu-toggle');
      if (key === except) return;
      b.setAttribute('aria-expanded', 'false');
      var p = panelFor(key);
      if (p) p.hidden = true;
    });
  }
  function setBurger(open) {
    if (!burger || !header) return;
    header.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  document.querySelectorAll('[data-menu-toggle]').forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var key = b.getAttribute('data-menu-toggle');
      var open = b.getAttribute('aria-expanded') !== 'true';
      closeMenus(key);
      b.setAttribute('aria-expanded', String(open));
      var p = panelFor(key);
      if (p) p.hidden = !open;
      if (open && mobile.matches) setBurger(false);
    });
  });
  if (burger) {
    burger.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !header.classList.contains('open');
      closeMenus();
      setBurger(open);
    });
  }
  if (header) {
    header.addEventListener('mouseleave', function () { if (!mobile.matches) closeMenus(); });
  }
  document.addEventListener('click', function (e) {
    if (header && !header.contains(e.target)) { closeMenus(); setBurger(false); }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeMenus(); setBurger(false); }
  });

  /* ---------- Tabs ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        var p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true); }
      });
    });
    /* pricing.html#surdrive opens that product's plans */
    if (list.getAttribute('data-tabs') === 'pricing' && location.hash) {
      var keys = ['qwikcare', 'surdrive', 'myhoneytreat', 'aremu'];
      var k = keys.indexOf(location.hash.slice(1).toLowerCase());
      if (k >= 0) select(k);
    }
  });

  /* ---------- FAQs ---------- */
  document.querySelectorAll('.faq-q').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', String(open));
      var a = document.getElementById(b.getAttribute('aria-controls'));
      if (a) a.hidden = !open;
    });
  });

  /* ---------- Counting stats ---------- */
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && !reduce && 'IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countObserver.unobserve(en.target);
        var el = en.target;
        var end = Number(el.getAttribute('data-count'));
        var t0 = performance.now();
        (function step(now) {
          var k = Math.min(1, (now - t0) / 1600);
          el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
          if (k < 1) requestAnimationFrame(step);
        })(t0);
      });
    }, { threshold: 0.3 });
    counters.forEach(function (el) { el.textContent = '0'; countObserver.observe(el); });
  }

  /* ---------- WhatsApp buttons ---------- */
  var wa = String(C.whatsappNumber || '').replace(/\D/g, '');
  document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
    if (wa) {
      a.href = 'https://wa.me/' + wa + (C.whatsappMessage ? '?text=' + encodeURIComponent(C.whatsappMessage) : '');
      a.target = '_blank';
      a.rel = 'noopener';
    } else if (document.getElementById('project-form')) {
      /* No number yet: on the contact page, hide the WhatsApp card rather than link to the same page */
      a.style.display = 'none';
    } else {
      a.href = 'contact.html#project-form';
    }
  });

  /* ---------- Live prices from the CRM feed ---------- */
  var priceEls = document.querySelectorAll('[data-crm-price]');
  if (priceEls.length && C.pricesEndpoint) {
    var money = new Intl.NumberFormat(C.locale || 'en-NG', { style: 'currency', currency: C.currency || 'NGN', maximumFractionDigits: 0 });
    fetch(C.pricesEndpoint, { headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (data) {
        var map = typeof C.mapPrices === 'function' ? C.mapPrices(data) : data;
        priceEls.forEach(function (el) {
          var v = map && map[el.getAttribute('data-crm-price')];
          if (v == null) return;
          var amount = typeof v === 'object' ? v.price : v;
          var unit = typeof v === 'object' ? v.unit : null;
          if (typeof amount === 'number') el.textContent = money.format(amount);
          else if (amount) el.textContent = String(amount);
          else return;
          el.classList.remove('price-pending');
          var u = el.parentNode.querySelector('[data-crm-unit]');
          if (u) { if (unit) u.textContent = String(unit); u.hidden = false; }
        });
      })
      .then(function () {
        var badge = document.querySelector('[data-crm-status]');
        if (badge) badge.hidden = false;
      })
      .catch(function (err) { if (window.console) console.warn('HDS: prices could not be loaded', err); });
  }

  /* ---------- "Start a project" form ---------- */
  var form = document.querySelector('[data-project-form]');
  if (form) {
    var formView = document.querySelector('[data-form-view]');
    var sentView = document.querySelector('[data-sent-view]');
    var sentMsg = document.querySelector('[data-sent-msg]');
    var errorEl = form.querySelector('[data-form-error]');
    var submitBtn = form.querySelector('[type="submit"]');
    var chips = Array.prototype.slice.call(document.querySelectorAll('[data-chip]'));
    var defaultMsg = sentMsg ? sentMsg.textContent : '';

    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        c.setAttribute('aria-pressed', String(c.getAttribute('aria-pressed') !== 'true'));
      });
    });

    function showSent(viaEmail) {
      if (sentMsg) sentMsg.textContent = viaEmail
        ? 'Your email app should open with your request filled in. Press send and it reaches our team.'
        : defaultMsg;
      formView.hidden = true;
      sentView.hidden = false;
      sentView.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      errorEl.hidden = true;
      var data = {};
      new FormData(form).forEach(function (v, k) { data[k] = v; });
      data.interests = chips.filter(function (c) { return c.getAttribute('aria-pressed') === 'true'; })
        .map(function (c) { return c.textContent.trim(); });
      data.page = location.href;
      data.submittedAt = new Date().toISOString();
      data._subject = 'New project request from ' + (data.company || data.name || 'the website');

      if (C.formEndpoint) {
        submitBtn.classList.add('btn-loading');
        fetch(C.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          showSent(false);
        }).catch(function () {
          errorEl.textContent = 'Sorry, we could not send your request. Please try again, or email ' + (C.formEmail || 'us') + '.';
          errorEl.hidden = false;
        }).then(function () { submitBtn.classList.remove('btn-loading'); });
      } else {
        var lines = [
          'Name: ' + (data.name || ''),
          'Organisation: ' + (data.company || ''),
          'Email: ' + (data.email || ''),
          'Phone / WhatsApp: ' + (data.phone || ''),
          'Interested in: ' + (data.interests.join(', ') || 'Not specified'),
          'Agreed to be contacted: ' + (data.contact_consent === 'yes' ? 'Yes' : 'No'),
          'Acknowledged privacy notice: ' + (data.privacy_acknowledgement === 'yes' ? 'Yes' : 'No'),
          '',
          data.msg || ''
        ];
        var subject = 'New project request from ' + (data.company || data.name || 'the website');
        window.location.href = 'mailto:' + (C.formEmail || '') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
        showSent(true);
      }
    });

    var resetBtn = document.querySelector('[data-form-reset]');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        sentView.hidden = true;
        formView.hidden = false;
      });
    }
  }

  /* ---------- Footer year ---------- */
  document.querySelectorAll('footer span').forEach(function (s) {
    if (s.textContent.indexOf('© 2026') === 0) s.textContent = s.textContent.replace('2026', String(new Date().getFullYear()));
  });
})();
