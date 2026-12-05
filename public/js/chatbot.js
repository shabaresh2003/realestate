(function () {
  var box = document.getElementById('chat'), openBtn = document.getElementById('chatOpen'), closeBtn = document.getElementById('chatClose');
  if (!box) return;
  var log = document.getElementById('chatLog'), opts = document.getElementById('chatOpts'), form = document.getElementById('chatForm'), input = document.getElementById('chatInput');
  var wa = document.currentScript && document.currentScript.dataset.wa;
  var ctx = {}; try { ctx = JSON.parse(sessionStorage.getItem('ipctx') || '{}'); } catch (e) {}
  var started = false;

  function add(text, who) {
    var d = document.createElement('div'); d.className = 'msg ' + who; d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
  }
  function setOptions(list) {
    opts.innerHTML = '';
    (list || []).forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o; b.addEventListener('click', function () { send(o); }); opts.appendChild(b);
    });
  }
  function card(p) {
    var a = document.createElement('a'); a.className = 'mini'; a.href = p.url;
    var img = document.createElement('img'); img.src = p.img; img.alt = ''; img.width = 72; img.height = 56;
    var t = document.createElement('div');
    var s1 = document.createElement('strong'); s1.textContent = p.title;
    var s2 = document.createElement('span'); s2.textContent = p.meta;
    var s3 = document.createElement('b'); s3.textContent = p.badge || 'Verified listing';
    t.appendChild(s1); t.appendChild(s2); t.appendChild(s3); a.appendChild(img); a.appendChild(t); log.appendChild(a);
  }
  function link(text, href) {
    var a = document.createElement('a'); a.className = 'mini'; a.href = href; a.textContent = text; a.target = '_blank'; a.rel = 'noopener'; a.style.fontWeight = '600'; log.appendChild(a);
  }
  function send(text) {
    if (text) add(text, 'me');
    input.value = ''; setOptions([]);
    var typing = add('Typing...', 'bot typing');
    fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: text || '', ctx: ctx }) })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        typing.remove();
        if (!j.ok) { add(j.error || 'Sorry, something went wrong.', 'bot'); return; }
        ctx = j.ctx || {}; sessionStorage.setItem('ipctx', JSON.stringify(ctx));
        (j.messages || []).forEach(function (m) { add(m, 'bot'); });
        (j.properties || []).forEach(card);
        if (j.viewAll) link('View all matching properties', j.viewAll);
        if (j.whatsapp && wa) link('Continue on WhatsApp', wa);
        if (j.leadCreated && window.gtag) gtag('event', 'generate_lead', { method: 'chatbot' });
        setOptions(j.options);
        log.scrollTop = log.scrollHeight;
      })
      .catch(function () { typing.remove(); add('I could not reach the server. Please call us instead.', 'bot'); });
  }
  function open() {
    box.hidden = false; openBtn.hidden = true; input.focus();
    if (!started) { started = true; send(''); }
  }
  function close() { box.hidden = true; openBtn.hidden = false; openBtn.focus(); }
  openBtn.addEventListener('click', open); closeBtn.addEventListener('click', close);
  box.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  form.addEventListener('submit', function (e) { e.preventDefault(); var v = input.value.trim(); if (v) send(v); });
})();
