document.addEventListener('click', async function (event) {
  var button = event.target.closest ? event.target.closest('.qad-copy') : null;
  if (!button) return;
  var body = button.closest('.qad-poem-body');
  var lines = body.querySelectorAll('.qad-poem-text > p > span'), text = [];
  for (var i = 0; i < lines.length; i++) text.push(lines[i].textContent);
  text = text.join('\n');
  var status = body.querySelector('.qad-copy-status'), copied = false;
  try { await navigator.clipboard.writeText(text); copied = true; } catch (e) {
    var field = document.createElement('textarea');
    field.value = text; field.setAttribute('readonly', '');
    field.style.cssText = 'position:fixed;opacity:0;top:0;right:0;font-size:16px';
    body.appendChild(field); field.select(); field.setSelectionRange(0, text.length);
    try { copied = document.execCommand('copy'); } catch (e2) {}
    body.removeChild(field);
  }
  status.textContent = copied ? 'تم النسخ' : 'تعذّر النسخ';
});

(function () {
  var form = document.getElementById('fb-form');
  if (!form) return;
  var send = document.getElementById('fb-send'), err = document.getElementById('fb-error');
  var done = document.querySelector('.qad-feedback-done'), again = document.getElementById('fb-again');
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (form.botcheck && form.botcheck.checked) return;
    err.hidden = true; send.disabled = true; send.textContent = '\u062c\u0627\u0631\u064d \u0627\u0644\u0625\u0631\u0633\u0627\u0644...';
    var data = {};
    new FormData(form).forEach(function (value, key) { data[key] = value; });
    fetch(form.getAttribute('data-endpoint'), { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (r) {
        if (!r.ok || !(r.body.success === true || r.body.success === 'true')) throw new Error('failed');
        form.reset(); form.hidden = true; done.hidden = false;
      })
      .catch(function () { err.hidden = false; })
      .then(function () { send.disabled = false; send.textContent = '\u0625\u0631\u0633\u0627\u0644'; });
  });
  again.addEventListener('click', function () { done.hidden = true; form.hidden = false; });
})();

// Remove any offline cache left by an earlier build, so updates always show.
(function () {
  if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistrations().then(function (list) { list.forEach(function (r) { r.unregister(); }); }).catch(function () {});
  if (window.caches) caches.keys().then(function (keys) { keys.forEach(function (k) { if (k.indexOf('qad-') === 0) caches.delete(k); }); }).catch(function () {});
})();

// Poems behave as an accordion: opening one closes the others.
(function () {
  var list = document.querySelector('.qad-poems-list');
  if (!list) return;
  list.addEventListener('click', function (event) {
    var summary = event.target.closest ? event.target.closest('summary') : null;
    if (!summary || !list.contains(summary)) return;
    event.preventDefault();
    var current = summary.parentNode, willOpen = !current.open;
    var all = list.querySelectorAll('details.qad-poem');
    for (var i = 0; i < all.length; i++) all[i].open = false;
    current.open = willOpen;
    if (willOpen) setTimeout(function () { try { current.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (e) { current.scrollIntoView(); } }, 30);
  });
})();

// Audio controls never play over each other, even on pages with several recordings.
document.addEventListener('play', function (event) {
  var playing = event.target;
  if (!(playing instanceof HTMLAudioElement)) return;
  var players = document.querySelectorAll('audio');
  for (var i = 0; i < players.length; i++) {
    if (players[i] !== playing && !players[i].paused) players[i].pause();
  }
}, true);

// Visitor statistics: Google is not contacted unless the visitor opts in.
(function () {
  var id = 'G-E8486ZL9H4';
  if (!/^G-[A-Z0-9]+$/.test(id)) return;
  var key = 'qad-analytics-consent-v1';
  var footer = document.querySelector('.qad-footer');
  if (!footer) return;
  var choice = '';
  try { choice = localStorage.getItem(key) || ''; } catch (e) {}
  var started = false;
  function start() {
    if (started) return;
    started = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    function tag() { window.dataLayer.push(arguments); }
    tag('consent', 'default', {analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('js', new Date());
    tag('config', id, {allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:15552000,cookie_update:false,cookie_prefix:'qad',cookie_domain:'none',cookie_path:'/qadiriyya-mukashifiyya/',page_location:location.origin+location.pathname,page_referrer:''});
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(script);
  }
  function stop() {
    window['ga-disable-' + id] = true;
    var domains = ['', '; domain=' + location.hostname, '; domain=.' + location.hostname];
    document.cookie.split(';').forEach(function (cookie) {
      var name = cookie.split('=')[0].trim();
      if (name !== 'qad_ga' && name !== 'qad_ga_' + id.slice(2)) return;
      domains.forEach(function (domain) { document.cookie = name + '=; Max-Age=0; path=/qadiriyya-mukashifiyya/' + domain; });
    });
  }
  var settings = document.createElement('details');
  settings.style.cssText = 'max-width:38rem;margin:10px auto;text-align:center;padding:0 12px;color:inherit';
  var summary = document.createElement('summary');
  summary.textContent = 'الخصوصية وإحصاءات الزيارة';
  summary.style.cssText = 'cursor:pointer;min-height:44px;padding:8px 0';
  settings.appendChild(summary);
  var note = document.createElement('p');
  note.textContent = 'الإحصاءات اختيارية. إذا سمحت بها، نستخدم Google Analytics وملفات تعريف الارتباط لمعرفة عدد الزيارات والصفحات المفتوحة والبلد التقريبي ونوع الجهاز. لا نرسل اسمك أو بيانات نموذج الملاحظات إلى الإحصاءات. تقدر تغيّر اختيارك هنا في أي وقت.';
  settings.appendChild(note);
  var link = document.createElement('a');
  link.href = 'https://policies.google.com/privacy?hl=ar';
  link.rel = 'noopener noreferrer';
  link.target = '_blank';
  link.textContent = 'سياسة خصوصية Google';
  var linkLine = document.createElement('p'); linkLine.appendChild(link); settings.appendChild(linkLine);
  var row = document.createElement('div');
  row.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:center;gap:10px';
  var state = document.createElement('p'); state.setAttribute('role','status');
  function status() {
    state.textContent = choice === 'yes' ? 'الإحصاءات مفعّلة لهذا المتصفح.' : choice === 'no' ? 'الإحصاءات متوقفة لهذا المتصفح.' : '';
  }
  function addButton(text, value) {
    var button = document.createElement('button');
    button.className = 'qad-submit'; button.type = 'button'; button.textContent = text;
    button.addEventListener('click', function () {
      var wasStarted = started;
      choice = value;
      try { localStorage.setItem(key, value); } catch (e) {}
      if (value === 'yes') { if (wasStarted && window['ga-disable-' + id]) location.reload(); else start(); }
      else { stop(); }
      status();
    });
    row.appendChild(button);
  }
  addButton('السماح بالإحصاءات', 'yes');
  addButton('من دون إحصاءات', 'no');
  settings.appendChild(row); settings.appendChild(state);
  footer.appendChild(settings);
  settings.open = !choice;
  status();
  if (choice === 'yes') start();
})();
