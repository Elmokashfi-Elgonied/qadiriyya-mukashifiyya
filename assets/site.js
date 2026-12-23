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
