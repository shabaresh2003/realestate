(function () {
  // ---- mobile nav ----
  var t = document.getElementById('navToggle'), nav = document.getElementById('nav');
  if (t) t.addEventListener('click', function () {
    var open = nav.classList.toggle('open'); t.setAttribute('aria-expanded', open);
  });

  // ---- toast ----
  var toastEl = document.getElementById('toast'), toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2400);
  }

  // ---- hero popular locality quick-fill ----
  var heroLoc = document.getElementById('heroLoc');
  document.querySelectorAll('[data-fill-loc]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!heroLoc) return;
      heroLoc.value = btn.dataset.fillLoc;
      heroLoc.focus();
    });
  });

  // ---- home featured category filter tabs ----
  var homeTabs = document.querySelector('[data-home-filter]');
  var homeGrid = document.getElementById('homeFeaturedGrid');
  var homeEmpty = document.getElementById('homeFilterEmpty');
  if (homeTabs && homeGrid) {
    homeTabs.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cat-tab]');
      if (!btn) return;
      var cat = btn.dataset.catTab;
      homeTabs.querySelectorAll('[data-cat-tab]').forEach(function (b) {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', b === btn ? 'true' : 'false');
      });
      var shown = 0;
      homeGrid.querySelectorAll('.prop-card').forEach(function (c) {
        var ok = cat === 'all' || c.dataset.cat === cat;
        c.hidden = !ok;
        if (ok) shown++;
      });
      if (homeEmpty) homeEmpty.hidden = shown > 0;
    });
  }

  // ---- sector & verification explorer ----
  var appData = {
    residential: { title: 'Residential Properties', text: 'Apartments, villas, independent houses, and residential plots reviewed for access roads, utilities, and clear layout details.' },
    commercial: { title: 'Commercial & Industrial', text: 'Offices, retail showrooms, business spaces, and industrial parcels checked for frontage, parking, power backup, and zoning.' },
    agriculture: { title: 'Agricultural Land & Farm Houses', text: 'Fertile farmland, orchards, and countryside retreats with water availability, boundary access, and acreage details.' },
    verification: { title: 'Confidential Title & Record Review', text: 'Seller contacts, document references, and verification notes are securely stored in the private admin workspace before any listing goes live.' },
  };
  var appWrap = document.querySelector('[data-approvals]'), appBox = document.getElementById('approvalBox');
  if (appWrap && appBox) {
    appWrap.addEventListener('click', function (e) {
      var b = e.target.closest('[data-app]');
      if (!b || !appData[b.dataset.app]) return;
      appWrap.querySelectorAll('.app-pill').forEach(function (x) { x.classList.toggle('active', x === b); });
      var info = appData[b.dataset.app];
      appBox.innerHTML = '';
      var strong = document.createElement('strong'); strong.textContent = info.title;
      var p = document.createElement('p'); p.className = 'muted small'; p.textContent = info.text;
      appBox.appendChild(strong); appBox.appendChild(p);
    });
  }

  // ---- 4-step journey interactive highlight ----
  var journey = document.querySelector('[data-journey]');
  if (journey) {
    journey.addEventListener('click', function (e) {
      var step = e.target.closest('.j-step');
      if (!step) return;
      journey.querySelectorAll('.j-step').forEach(function (s) { s.classList.toggle('active', s === step); });
    });
  }

  // ---- listings grid/list toggle ----
  var listingsGrid = document.getElementById('listingsGrid');
  document.querySelectorAll('[data-view-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!listingsGrid) return;
      var mode = btn.dataset.viewMode;
      listingsGrid.classList.toggle('is-list', mode === 'list');
      document.querySelectorAll('[data-view-mode]').forEach(function (b) {
        var active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });
  });

  // ---- gallery + lightbox ----
  document.querySelectorAll('[data-gallery]').forEach(function (g) {
    var main = g.querySelector('#gMain');
    var thumbs = Array.prototype.slice.call(g.querySelectorAll('.g-thumbs button'));
    var counter = g.querySelector('#gCounter');
    var idx = 0;
    function show(i) {
      if (!thumbs.length || !main) return;
      idx = (i + thumbs.length) % thumbs.length;
      main.src = thumbs[idx].dataset.full;
      thumbs.forEach(function (x, k) {
        if (k === idx) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current');
      });
      if (counter) counter.textContent = (idx + 1) + ' / ' + thumbs.length;
    }
    thumbs.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    var prev = g.querySelector('.g-prev'), next = g.querySelector('.g-next');
    if (prev) prev.addEventListener('click', function () { show(idx - 1); });
    if (next) next.addEventListener('click', function () { show(idx + 1); });

    // Lightbox
    var lb = document.getElementById('lightbox'), lbImg = document.getElementById('lbImg');
    if (lb && lbImg && main) {
      function openLb() {
        lbImg.src = main.src;
        lb.hidden = false;
      }
      function closeLb() { lb.hidden = true; }
      main.addEventListener('click', openLb);
      var lbClose = document.getElementById('lbClose'), lbPrev = document.getElementById('lbPrev'), lbNext = document.getElementById('lbNext');
      if (lbClose) lbClose.addEventListener('click', closeLb);
      if (lbPrev) lbPrev.addEventListener('click', function () { show(idx - 1); lbImg.src = main.src; });
      if (lbNext) lbNext.addEventListener('click', function () { show(idx + 1); lbImg.src = main.src; });
      lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
      document.addEventListener('keydown', function (e) {
        if (lb.hidden) return;
        if (e.key === 'Escape') closeLb();
        else if (e.key === 'ArrowLeft') { show(idx - 1); lbImg.src = main.src; }
        else if (e.key === 'ArrowRight') { show(idx + 1); lbImg.src = main.src; }
      });
    }
  });

  // ---- detail page: area unit converter ----
  var areaOut = document.getElementById('areaConvertOut');
  if (areaOut) {
    var sqft = Number(areaOut.dataset.sqft) || 0;
    var factors = { sqft: [1, 'sq.ft'], sqyd: [9, 'sq.yd'], gunta: [1089, 'guntas'], acre: [43560, 'acres'] };
    document.querySelectorAll('.unit-switch [data-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = factors[btn.dataset.unit];
        if (!f) return;
        document.querySelectorAll('.unit-switch [data-unit]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        var val = sqft / f[0];
        var formatted = val >= 100 ? Math.round(val).toLocaleString('en-IN') : (Math.round(val * 100) / 100).toString();
        areaOut.textContent = formatted + ' ' + f[1];
      });
    });
  }

  // ---- detail page: tour type toggle ----
  var tourToggle = document.querySelector('[data-tour-toggle]');
  if (tourToggle) {
    var msgField = document.querySelector('.detail-side textarea[name=message]');
    tourToggle.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-tour]');
      if (!btn) return;
      tourToggle.querySelectorAll('[data-tour]').forEach(function (b) { b.classList.toggle('active', b === btn); });
      if (msgField) {
        var base = msgField.value.replace(/^\[.*?\]\s*/, '');
        msgField.value = '[' + btn.dataset.tour + '] ' + base;
      }
      showToast('Selected: ' + btn.dataset.tour);
    });
  }

  // ---- share / copy link ----
  document.querySelectorAll('[data-copy-link]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = btn.dataset.copyLink || location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () { showToast('Property link copied!'); });
      } else {
        showToast('Share URL: ' + url);
      }
    });
  });

  // ---- quick preview modal ----
  var qm = document.getElementById('quickModal');
  if (qm) {
    var qmImg = document.getElementById('qmImg'), qmCode = document.getElementById('qmCode'),
      qmCat = document.getElementById('qmCat'), qmTitle = document.getElementById('qmTitle'),
      qmLoc = document.getElementById('qmLoc'), qmSpecs = document.getElementById('qmSpecs'),
      qmDesc = document.getElementById('qmDesc'), qmLink = document.getElementById('qmLink'),
      qmWa = document.getElementById('qmWa');
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-quick-view]');
      if (btn) {
        qmImg.src = btn.dataset.img;
        qmImg.alt = btn.dataset.title;
        qmCode.textContent = btn.dataset.code;
        qmCat.textContent = btn.dataset.cat;
        qmTitle.textContent = btn.dataset.title;
        qmLoc.textContent = btn.dataset.loc;
        qmDesc.textContent = btn.dataset.desc;
        qmLink.href = btn.dataset.url;
        if (qmWa) {
          var baseWa = qmWa.href.split('?')[0];
          qmWa.href = baseWa + '?text=' + encodeURIComponent('Hi, I am interested in ' + btn.dataset.title + ' (' + btn.dataset.code + ').');
        }
        qmSpecs.innerHTML = '';
        [btn.dataset.beds ? btn.dataset.beds + ' BHK' : '', btn.dataset.baths ? btn.dataset.baths + ' Bath' : '', btn.dataset.area, btn.dataset.facing ? btn.dataset.facing + ' Facing' : ''].filter(Boolean).forEach(function (s) {
          var li = document.createElement('li'); li.textContent = s; qmSpecs.appendChild(li);
        });
        qm.hidden = false;
        return;
      }
      if (e.target.closest('[data-close-modal]')) qm.hidden = true;
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !qm.hidden) qm.hidden = true; });
  }

  // ---- shortlist (saved properties drawer) ----
  var STORAGE_KEY = 'ip_shortlist_v1';
  function getSaved() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (e) { return []; } }
  function setSaved(list) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) {} }

  var drawer = document.getElementById('shortlistDrawer'), openDrawerBtn = document.getElementById('shortlistOpen'),
    countEl = document.getElementById('shortlistCount'), itemsEl = document.getElementById('shortlistItems'),
    footEl = document.getElementById('shortlistFoot'), waEl = document.getElementById('shortlistWa'),
    clearBtn = document.getElementById('shortlistClear');

  function syncShortlistUI() {
    var list = getSaved();
    if (countEl) countEl.textContent = list.length;
    var ids = {}; list.forEach(function (x) { ids[String(x.id)] = true; });
    document.querySelectorAll('[data-save-prop]').forEach(function (btn) {
      var saved = !!ids[String(btn.dataset.id)];
      btn.classList.toggle('is-saved', saved);
      btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      if (btn.classList.contains('btn')) btn.textContent = saved ? 'Saved in shortlist' : 'Save to shortlist';
    });
    if (!itemsEl) return;
    itemsEl.innerHTML = '';
    if (!list.length) {
      var p = document.createElement('p');
      p.className = 'muted';
      p.textContent = 'No properties shortlisted yet. Tap the heart icon on any property card to save it here.';
      itemsEl.appendChild(p);
      if (footEl) footEl.hidden = true;
      return;
    }
    if (footEl) footEl.hidden = false;
    list.forEach(function (item) {
      var row = document.createElement('div'); row.className = 'saved-item';
      var img = document.createElement('img'); img.src = item.img; img.alt = '';
      var info = document.createElement('div'); info.className = 'saved-item-info';
      var a = document.createElement('a'); a.href = '/properties/' + item.slug; a.textContent = item.title;
      var meta = document.createElement('span'); meta.className = 'muted small'; meta.textContent = item.code + ' · ' + item.loc;
      var rm = document.createElement('button'); rm.type = 'button'; rm.className = 'saved-item-rm'; rm.setAttribute('aria-label', 'Remove'); rm.textContent = '×';
      rm.addEventListener('click', function () {
        setSaved(getSaved().filter(function (x) { return String(x.id) !== String(item.id); }));
        syncShortlistUI();
      });
      info.appendChild(a); info.appendChild(meta);
      row.appendChild(img); row.appendChild(info); row.appendChild(rm);
      itemsEl.appendChild(row);
    });
    if (waEl) {
      var chatWa = document.querySelector('script[data-wa]');
      var waBase = chatWa ? chatWa.dataset.wa.split('?')[0] : 'https://wa.me/';
      var summary = list.map(function (x) { return x.code + ' (' + x.title + ')'; }).join(', ');
      waEl.href = waBase + '?text=' + encodeURIComponent('Hi, here is my shortlisted properties list: ' + summary);
    }
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-save-prop]');
    if (!btn) return;
    var list = getSaved();
    var id = String(btn.dataset.id);
    var exists = list.some(function (x) { return String(x.id) === id; });
    if (exists) {
      list = list.filter(function (x) { return String(x.id) !== id; });
      showToast('Removed from shortlist');
    } else {
      list.unshift({ id: id, title: btn.dataset.title, slug: btn.dataset.slug, loc: btn.dataset.loc, img: btn.dataset.img, code: btn.dataset.code });
      showToast('Saved to shortlist!');
    }
    setSaved(list);
    syncShortlistUI();
  });

  if (openDrawerBtn && drawer) {
    openDrawerBtn.addEventListener('click', function () { drawer.hidden = false; openDrawerBtn.setAttribute('aria-expanded', 'true'); syncShortlistUI(); });
    drawer.addEventListener('click', function (e) {
      if (e.target.closest('[data-close-drawer]')) { drawer.hidden = true; openDrawerBtn.setAttribute('aria-expanded', 'false'); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !drawer.hidden) { drawer.hidden = true; openDrawerBtn.setAttribute('aria-expanded', 'false'); }
    });
  }
  if (clearBtn) clearBtn.addEventListener('click', function () { setSaved([]); syncShortlistUI(); showToast('Shortlist cleared'); });
  syncShortlistUI();

  // ---- open chat from CTA ----
  var openChatCta = document.getElementById('openChatFromCta');
  if (openChatCta) openChatCta.addEventListener('click', function () {
    var chatBtn = document.getElementById('chatOpen');
    if (chatBtn) chatBtn.click();
  });

  // ---- autosubmit sort ----
  document.querySelectorAll('[data-autosubmit]').forEach(function (s) { s.addEventListener('change', function () { s.form.submit(); }); });

  // ---- analytics events for call / whatsapp clicks ----
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-track]');
    if (a && window.gtag) gtag('event', a.dataset.track, { page_path: location.pathname });
  });

  // ---- enquiry forms ----
  document.querySelectorAll('[data-enquiry]').forEach(function (form) {
    form.elements.ts.value = Date.now();
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.className = 'form-msg'; msg.textContent = 'Sending...';
      var body = {}; new FormData(form).forEach(function (v, k) { body[k] = v; });
      fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
        .then(function (res) {
          if (res.ok && res.j.ok) {
            msg.className = 'form-msg ok'; msg.textContent = 'Thank you! An advisor will call you shortly.';
            form.reset(); form.elements.ts.value = Date.now();
            if (window.gtag) gtag('event', 'generate_lead', { method: 'enquiry_form' });
          } else {
            msg.className = 'form-msg err';
            msg.textContent = res.j.errors ? Object.values(res.j.errors).join(' ') : (res.j.error || 'Could not send. Please call us.');
          }
        })
        .catch(function () { msg.className = 'form-msg err'; msg.textContent = 'Network problem. Please try again or call us.'; });
    });
  });
})();
