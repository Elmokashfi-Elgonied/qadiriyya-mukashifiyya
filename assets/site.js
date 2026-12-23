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

// Search stays in the browser. The index contains only published site content.
(function () {
  const nav = document.querySelector('.qad-nav');
  if (!nav) return;
  const script = document.querySelector('script[src$="assets/site.js"]');
  if (!script) return;
  const base = new URL('../', script.src);
  const normalize = value => String(value).normalize('NFKC').replace(/[\p{M}\u0640]/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').toLowerCase().trim();
  const idFor = path => 'media-' + path.split('/').pop().replace(/\.[a-z0-9]+$/i,'');
  document.querySelectorAll('.qad-recording audio,.qad-recording video').forEach(media => {
    const card = media.closest('.qad-recording');
    card.id = idFor(media.getAttribute('src'));
    card.tabIndex = -1;
  });
  function reveal() {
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

// Search stays in the browser. The index contains only published site content.
(function () {
  const nav = document.querySelector('.qad-nav');
  if (!nav) return;
  const script = document.querySelector('script[src$="assets/site.js"]');
  if (!script) return;
  const base = new URL('../', script.src);
  const normalize = value => String(value).normalize('NFKC').replace(/[\p{M}\u0640]/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/[^\p{L}\p{N}]+/gu,' ').toLowerCase().trim();
  const idFor = path => 'media-' + path.split('/').pop().replace(/\.[a-z0-9]+$/i,'');
  document.querySelectorAll('.qad-recording audio,.qad-recording video').forEach(media => {
    const card = media.closest('.qad-recording');
    if (!card.id) card.id = idFor(media.getAttribute('src'));
    card.tabIndex = -1;
  });
  function reveal() {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    const item = document.getElementById(id);
    if (!item) return;
    if (item.matches('details.qad-poem')) {
      document.querySelectorAll('details.qad-poem[open]').forEach(other => { if(other !== item) other.open=false; });
      item.open=true;
      item.querySelector('summary')?.focus({preventScroll:true});
    } else if(item.matches('.qad-recording')) item.focus({preventScroll:true});
    else return;
    requestAnimationFrame(() => item.scrollIntoView({block:'start'}));
  }
  window.addEventListener('hashchange',reveal); if(location.hash) reveal();
  const index = [{"kind":"poem","title":"بالحب والنية بالتهليل والى الالفية يامريدهم","text":"بالحب والنية بالتهليل والى الالفية يامريدهم بعزم غير رية والى التهليل يغفر السيئة ثم الليلية ذكر القيام فيه المزية والى اورادك شمر دوام اذكر مجادك اترك مرادك لي مراد الله فيما ارادك جد لى ربك اجعله دوام تجاه باب قلبك نفسك لاتقلبك اعلنها دوام بقنابل حربك والى الخوف من الله املا بي الجوف كن مألوف للاخوان والغير معروف والى الصمود وخاف من اليوم الموعود شاهد مشهود غير الله ماليك معبود والى الصمت لاتكون هزار وخاف الشمت فوق يوم العمد بتجني لى ثمار الصمت اوعاك تجالس للسفيه ايضا تدانس كن دايما حارص ابعد جلوس ناس افالس يا ذا الجود صلي علي طه الموعود هواري وجنوده يفوزوا في اليوم الموعود","path":"madih","id":"poem-1"},{"kind":"poem","title":"مريد القوم قوم سافرفي الله دايما عافر","text":"مريد القوم قوم سافرفي الله دايما عافر يالله يا غافر يسرنا من عواسر فيضك دوام لينا وافر هممنا ليك تسافر بطه كنزي الوافر نبينا يألفوا النافر يوم القيامة الاخر لولاه من يباشر صديق صدق في قولوا فاروقنا العدولو عثمان يرتل قولو الكرار قايد الفحولوا ادنوا قريب يا احبابي واستنطوا لخطابي امشوا في الصوابي واحزروا الضهابي ياسالك الطريقة سو شيخك الرفيقة سلموا كل حقيقة بتجنة من معيقة طريقة زادو الكلمة بالمعرفة والهمة العاطل ما بيشمة ولا في القوم يلمه متكبر مابيعرفو والحاسد ما بيكرفو ناسو كبار يعرفو للسر دوام يصرفو لزيزاً في البداية في وسطه البلاية يحير في النهاية يمشوبو اهل العناية طريقا صعبة شروطه بعيداً حدو الموت الذهد في المقوت والسعد والسكوت احزر لا تكون متكبر لى لنفسك دايماً غبر باخوانك اوعي تعبر باسرار الشيخ لا تخبر مكاشفي القوم الفانا نحن و من معانا انصرنا على اعدانا شيطانا وهوانا الهواري جاب ابياتو فوق طريق ساداتو احفظه من هفوات وانزل عليه الرحمات ي اربنا الفراجا صلي على من ناجا مني السلام افواجا عد الحصى وامواجا","path":"madih","id":"poem-2"},{"kind":"poem","title":"عزاز وعزوا خبر اليل جابوه الما خزوا الزينين","text":"عزاز وعزوا خبر اليل جابوه الما خزوا الزينين بالله عزوا باليل سايرين بالسر تغزوا ما ناموا تمدوا قلبوا الشيطان والنفس تحدوا التركوا السبو من المعصوم كل يوم ماغبوا الليهم حبوا يلو الحضرات ورضاء الربوا القاموا هجو عند الهجعات خيالهم عجوا الشربوا ورجوا في بحار النور غراق يرجوا السادا وسدوا خلل الشيطان كل يوم ماغبوا يداهم مدوا جابو العصات الشربوا وفدوا نادي لى السدوا حلك الظلام فاتوا تعدوا مريدهم مدوا في بحار النور كل ليلة يهدوا ياحي يا ممدوا صلى على الباب المانسدو هواري يمدو هو والاحباب بوافر المدوا","path":"madih","id":"poem-3"},{"kind":"poem","title":"على ابطا السير يالله مولاى هون لي اسير يالله","text":"على ابطا السير يالله مولاى هون لي اسير يالله الله الله يجليل خالق النهار والليل مناي في حبك اسير بي جناحي اطير ثنيت بي نبي الخير صاحب التنزيل يوم عرقنا يسيل ليى حملنا يشيل صديق صدق في القيل عمر عثمان رتيل كرار يشد الحيل اعداه ضاقوا الويل يافمي فيهم سير فوق فرسان الليل راكبين عواتي الخيل سادة يعدلو الميل نادي لي اهل الطى صانوا النفسي من غي ديل عباد الحى شايلين كاسات الرى القولهم صواب السنة والكتاب القوم بيهم مرحب داوو الاجرب الليل صعب يااخوان مابيقدرو الفتران الا الدوام نشوان في سيرهم ولهان الليل فيه المعدوم فيه عزيز السوم ادفع الرسوم وادخل في سوق القوم الليل فيه الرحمات شهود المولى الزات فيه بدور كوبات بيشربوه الزاوات اللبسوا لي المرقوع كاربين حزام الجوع تركوا الممنوع لبسوا الجلالة دروع صليت على المعصوم طه ابى ام كلثوم الهوار عليه اللوم ماعبئ زار القوم","path":"madih","id":"poem-4"},{"kind":"poem","title":"تهللنا ببشرى هواتف تخبرنا بالله واثقين","text":"تهللنا ببشرى هواتف تخبرنا بالله واثقين ثرثرنا وجناح الملك يظللنا تعاظمنا وفي كنه الزات تقيبنا تبخترنا وزوايا الارض تجاوبنا توقلنا في بحار السر تقلقلنا تحجبنا بحجاب النور تطلسمنا سر سرنا بغيوب الله خبرنا تواكبنا املاك الرحمة تدعمنا ثامرنا وفي نور الله لسربلنا تزللنا ونفحات الله تجازبنا نجوم الليل تخاطبنا ومياه القيب تطهرنا تجمعنا في قنوات الكون تفرقنا تقربنا وعين الله تلاحظنا تجللنا بجلال الله تجملنا وتخطونا وخطوب الدهر تجاوزنا تجمهرنا واخوان في الله تحاببنا تعلمنا بالحنكا العاليه تكلمنا تفهمنا وبسلفنا الصالح تأثرنا تثامرنا حواري الخلد تداعبنا تجمعنا والخيال الراسية رحلنا تحوار وفي علو المريخ تفوقنا تطورنا وزوايه الارض بتفهمنا تقومنا عصافير الروح تجاوبنا سربلنا بجلال النور البسنا ارغمنا بحديث النعمة الزمنا تكاثرنا في فضاء الروح ماتزحمنا بعلا الهمات تتطيرنا نظرات الغرب تجازبنا تحيرنا في بداية السير توهمنا في غريب الحال تغيرنا بريح البشر تعطرنا تخاطبنا بانوار الروح اقبلنا تلاامنا اخوان في الله تراحمنا الصلاه هبنا لخير الرسل تقربنا بجمع الجمع تجمعنا الهواري واخوانه يقبلنا","path":"madih","id":"poem-5"},{"kind":"poem","title":"كم كم سوينا كم عزلنا وكم ولينا نحن اهل الله","text":"كم كم سوينا كم عزلنا وكم ولينا نحن اهل الله بالله بدينا بنور محمد بيه كفينا الما اختفينا ظاهرين كا الشمس نلنا وحبينا زهاد وراع متفشفينا الاقدام صفينا رهبان بالليل من الران عفينا بالحق مشينا طريقنا واضح لمن يجينا طوفنا وسعينا بيت الله محرمينا الماجافينا لمن يعادي ما ابينا احببنا ولمينا لاجل الله سامحنا وعفينا المحن اتختينا مامشلفت للشين والذين طولنا وسمينا هممنا عليا في الراح روينا ما بتاثر فينا قول الوشاه ...... طبنا وسقينا شراب القوم وقدنا السفينة نحن الصالحين صلحت بنا تلك الدارين ماتحكي فينا سلم لحالك تلقي التامين سلكنا ومشينا في طريق الله نومنا وصحينا بالنور جلينا نظراتنا تصلح لمن يجينا يامن يحينا صلي علي المختار نبينا جملا الحبينا الهواري يفوز والمحبينا","path":"madih","id":"poem-6"},{"kind":"poem","title":"والى والى اترك الاهمال يامريد القوم","text":"والى والى اترك الاهمال يامريد القوم الله يافعالي وفقنا ديما نوالي نتبع الكمال ونلحق القبالى ثاني بي المتعالى طه سيدي الغالي ارسلوا المتعالى غاية الامالى قل صحبه ياخالى النقرهم طوالى رضي الله عن كمالى الحر بهم سجالى بعدهم ياموالى فتح الاقفالى نادي اهل الداري اهل الطريق العالى السادة اهل الطاري الديمة هم عمالى فيضهم بهالى فايق الوبالى قم بليلك والى كلمة الاجلالى ............................... نادي للكمالى اهل القدر العالى كشيف ابو الهمال ريس العمالى الواصل الوصالي مرشد العطالى الزاهد الدينارى ماجمع للحالى من عبدك الهواري صلي يامتعالى بطه سيدي الغالى غايه الامالى","path":"madih","id":"poem-7"},{"kind":"poem","title":"اهل الحال","text":"اهل الحال اهل الحال اهل القول و الافعال نادهم لي ندعوك يا حي يا فعال يا عالم السر ومدى الاجال اغفر ذنبي يا متعال وما جنيت من افعال ثاني المقال على الرسول طه ابجمال بخلفاه اهل المال النصرو الدين بالدم والمال عرج يا فمي وجيب مقال فوق القوم حلوين المقال الزهدو الجبة ثم النعال عبوا الشيوم لذو الجلال هم الزهاد هم الابطال هم الجيدين سمحين الحال اهل الضراعة والسؤال كرام القوم زهاد المال ضيوف في الدنيا تاركين القال خفاف الجسم لبسوا الشمال همهم عالية وذكرهم طال وسمت ارواحهم فوق عالي العال عصمو النفوس من إهمام وطردوا إبليس في المجال قلوبهم ديمة في مقال إقبال نالوا الكمال وصلاح الحال صليت علي سمح الخصال رسول الله ماحي الضلال الهواري النظم سجع المقال البسه نور جلال الحال","path":"madih","id":"poem-8"},{"kind":"poem","title":"مني السلام لي البدوي واقوامو الكرام","text":"مني السلام لي البدوي واقوامو الكرام البدوي ابلسان القطب الشهير سبل السلام ذاد القرام جو القلوب سوى ابسهام ولى وامام بجاهو القوم قط لا تنام ساعة الصدام على الحركات يحضر دوام جنح الظلام خيالو بجيك قايد ....... قلا الكلام نظراتو كانت حكم الاعدام في الغيب امام ......................... سلم زمام امن به قطب ............. قوما هيام اهل الطريق بالليل قيام مرحب سلام بالاحمديه اهل النظام قال الكلام الهواري احمد يلقي انضمام صلى وسلام على الرسول نبي الاسلام","path":"madih","id":"poem-9"},{"kind":"poem","title":"الليل يا نايم","text":"الليل يا نايم الليل يا نايم فيه الغنائم يا راغب الليل الله يا دايم جود بالنعايم سرآ يقاوم نصلحبوا النايم ثاني النظايم بشافع الضايم قايد الهمايم حال الغنائم اصحابو تقاوم بأرواحها تساوم دومآ تداوم ترضى للدائم قوم صيح يا نايم لأهل ام تمايم نحل الجسايم بيض العمايم فيهم علامة جود واحترامه أهل الشهامة تقوى وإمامه غيهم طبيعة حق يا ربيعة زهدآ رفيعة وقلبآ قنيعة فيهم إشارة قوة ونضارة أهل العبارة جابو النصارة رهبان بليلهم أسمع تهليتهم نادى يا خليلهم للطايفة خيلهم صيام بنهارهم قوي تيارهم عمارات ديارهم ماخانو جارهم حلوين سجية يدهم سخية اهل البنية الهمم قوية الهواري نادى للقوم أسياده أهلوا واحبابه الرحمات زيادة صلي يا إلهي على المصباح مساء وصباح نلقى الرباح","path":"madih","id":"poem-10"},{"kind":"poem","title":"حافين عسكرهم","text":"حافين عسكرهم حافين عسكرهم الحال سكرهم القوم الرب قبلهم وسمع مدخلهم الرحمة مطرهم الخير عممهم دستر دنقرهم في الحرب ذكرهم طنطن شاعرهم بالزوق آسكرهم لاين لحكرهم الصاحي فكرهم الطيلة ذكرهم مولانا قلبهم أوعاك تنكرهم الحق أمرهم لله سفرهم التقوى تجرهم الساكره خمرهم بايعين لعمرهم الرقعة لبسهم في الذكر رقيصهم شقي النابشهم وروه دقشهم نقر لطلبهم بالله شغلهم ندارفي عصرهم كشيفنا بحرهم البنية فخرهم واقف لنصرهم بطه زخرهم صلوات تحصرهم الهواري ذكرهم في شؤنه نظرهم","path":"madih","id":"poem-11"},{"kind":"poem","title":"من نفسي غير راضي اهملت في اورادي يازيد","text":"من نفسي غير راضي اهملت في اورادي يازيد الله ياهادي ياحي ويا بادي معيد لاسعادي في سيري اكون بادي بثني بالهادي الخاتم والبادي امام العبادي رسل الله المجادي اصحابوا اسيادي الركبو الجيادي شايلين سنين ماضي لنصرة الهادي من نفسي غير راضي بادي الشيوم عابي بذكر الماضي جدي واجتهادي في الناس لا اكون عادي وامضي كالبادي ابعد هواي غادي واسير بسير هادي اكرمني بودادي ياخالق يا بادي الدنيا لغادي لاتملك لقيادي عجل بابعادي العمل الغير راضي سركي الليكون ماضي واركب في اجيادي الحقني باجدادي والقوم الزهادي عملي اليكون ماضي في رضاك يا بادي رجزت انشادي وغناي ياحادي راح زمني في الفاضي في اللهو والرادي وين زهرت شبابي راحت كاسرابي خلتني في اعتابي في داخل محرابي صليت علي الهادي رسل الله المجادي الهواري يكون راضي بالقسمة يا بادي","path":"madih","id":"poem-12"},{"kind":"poem","title":"طرقك فازوا بالسوار اللالوبة الوالك سار","text":"طرقك فازوا بالسوار اللالوبة الوالك سار يا مولانا يا ستار فينا اسبل الاستار فيك نهيم بليل ونهارارزقنا رضاك يا جبار ثانيا بالنبي المختار ولد فهري وابن نزار اصحاب الامنوا لنا الدارشيلله بيهم الاحرار اول بادي جيب مسدار فوق السادات الخبار قايمين الليل دوام سهار خاتين الحاسد والغدار صحيت بالليل سمعت حوار والخيل تكوس على الحوار قالو لي اوعة قوال اكتم سرك لا تكون خبار قالو لي قوم هاك انذار النوم كفاك يا شخار كب الخمر في الخمار واسقي القوم كبار وصغار في اخر الليل جوني رجال كاربين الحزام والشال قالو لي احمد قوم اختار ضربو لي الكنجي والتبال بعد ما هجت جوني رجال شايلين ابوسنجة وابو قلقال قالو لي اترك البهدال اوعاك الضجة والملمال شوية شوية سمعت صهال خيول النادر الخبار قايدنا الظهور كسار بعيد الدر من الفخار فزعي لمة يا زمال رميت حملي في الحمال بعد الضجة والسوكال لبست التاج والخلخال يا خلي اوعاك من انكارهذا قول غير فخار الايمان بالقوم واجب يا بار قال الجنيد يا احبار يا اخونا الليل اهل تُقال دايماً فيضهم بهال يسقوا للمريد السار الفوق اورادو ليل ونهار يا لالوبة ناسك وين طوال الباع طبعهم زين ناساً في الله دوام سايرين لغالي السوم هم شارين يا لالوبة ليلك ضاع نسيمك جاء وخبرك شاع زولك تبه مو سكاع عديل في سيروا مو هكاع يا لالوبة ليلك جن عاشقك قام وقلب حن عديل في سير خاتي السن لدرر القلوب يشحن يالالوبة الفراع صاحبك للاله ضراع في كبس الضلام شراع ومن الكبسة ما براع سلم امر قام بالليل وشد على عواتي الخيل كارب زندوشادي الحيل عديل في ركبو خاتي الميل يا لالوبة زولك قام للبلد البعيد هجام سمعه الهرجة فك سهام ضرب تلتال في الارقام يا لالوبة سحبك كب جاب برداً كبار ما غاب حبك في القلوب لبلب فاح تفاح والكرنب يا لالوبة زولك لاف قايم الليل مو خواف كاب جبخانتوا في الاطراف شايل السيبة في الاكتاف الهواري احمد جاب ابيات ماسك ديمة في السادات راجي القوم اهل النفحات يسقوه من حال الكاسات صلي يا واحد يا فراج لكنز الايس ثم الراج نبينا صاحب المعراج ترضيه وتاتي بالافراج","path":"madih","id":"poem-13"},{"kind":"poem","title":"سفن القوم رمت انا سفينتي تاخرت يا رسول الله","text":"سفن القوم رمت انا سفينتي تاخرت يا رسول الله يا من بيك القدار جرت قديما منك تسطرت عبدك ذنوبو تكاثرت بفضل منك تبعثرت فوق نبي الله انا حملي خات قلوبنا ليه قط ما نست من ذكراه ما سهت البيه ذنوبنا تشتت جباهنا عالية ما انحنت بحب قلوبنا توسعت البيه الرحمة تفجرت قولا صحيح النصوص اتت لي نبي الله الهمم سعت جدت اليه تقدمت يا جامع الامة من الشتت ادرك لقلوبنا العمت يا نبي الله من الشمت ادرك للامة تفرقت الحق بيها مهما سهت ضعف ايمانها وتزعزعت علما قديم كل شيء ثبت اقلام الله ليه سطرت لينا الرضى بما جرت به الاقدار وبكرت يا اخوان القوم هيا النشاط الدنيا عدونا مهما زهت النفس بيها تحزبت عامر القلوب كم خربت طار النوم عيني بكت مما جنيت من الغلط اصنام نفسي ما تكسرت غفلات قلبي ما تحولت يا نبي الله ادركني حتى لو كنت عاص انا حملي خت في عمل الخير افتح لي خط سفينتي تبحر بالقوم مشت صلاة الله بما حوت علوم الله ونطوت الهواري احمد خايف الشمت يكرم بك وقدم ثبت","path":"madih","id":"poem-14"},{"kind":"poem","title":"رياح الكون هبي بنبينا الصافي لب","text":"رياح الكون هبي بنبينا الصافي لب يا ربي احفظنا من السب الله الله دايما نكون ملبي نحظى مقام القربي ايضا على المنبي طه حبيب ربي يوم وضعه زال السبي والحق اصبح ملبي رسولنا من بداه الرب اصطفاه صعد عرج في علاه الناجى الله بفاه طه النبي الاميو الطاهر الهاشميو الناجي للعليو والنوره جليو يا ذا الكلام الحالي يا ذا الجناب العالي حبيبي رسولي الغالي الفيك دوام مقالي يا عالي المفاخر يا زايل المساخر الدين اضحى باهر ذي الهلال الشاهر حبيبي رسولي الداني يا صاحب المثاني الجانا بالمعاني والنص به اتاني ازهر انور امينو النور على جبينو بشرانا بيك يا زينو قط لم نخاف يمينو عن اصحابه ارضى صديق صفي اللب عمر عثمان الحب علي الكرار يا رب عد البحار وماه الصلوات تكون سواه الهواري ومن معاه يكون في الله قواه","path":"madih","id":"poem-15"},{"kind":"poem","title":"قل لمن يفهم كلامي","text":"قل لمن يفهم كلامي قل لمن يفهم كلامي والي للصوم والقيام في دجى الليل اصحى والي للذكر المدام نحمدالله جله خالق الخلق بنظام خالق الدنيا وايامها والدهور يا سلام واسع الرحمات لينا خالق النور والظلام ارسل الماحي الينا النبي بدر التمام ايها الاحباب هيمو في الليالي العظام والوا للاذكار دوما والسهر اجفو المنام اخلوا للجوف من كل شيء حرام جنبوا النفس شهوة والوا للسيوف والهيام تذكروا للموت دوما تذكروا القبر ابظلام تذكروا صمت اللسان حين يمنع الكلام تذكروا تذكروا حين توزن اعمالنا بالتمام تذكروا يوم نؤخذ بالنواصي والاقدام والوا للتهليل ليلا النور يجلى للظلام تحرو للصدق قولا ثم فعلا غير ملام حسنوا الاخلاق ايضاً مع المخلوق بالتمام ترقوا بالاخلاق تعلوا لمقامات الكرام احزروا طول الامال والتمني يا فهام راقبوا الله سراًوجهراً وازهدوا في الحطام الدنيا لا شيء فيها غير القسمة يا اقوام الرزق كالبرق ياتي تعودوا صدق الكلام صليت على سيدي منبع النور من ظلام افضل الخلق طراً الشفيع يوم الزحام بيها للهواري احمد ناظم القول والكلام بيها يرقى لمقاماً من مقامات حسن الختام","path":"madih","id":"poem-16"},{"kind":"poem","title":"افضل الانسان عند خروج الروح ارجو لا تنساني","text":"افضل الانسان عند خروج الروح ارجو لا تنساني باديا الحاني بالحي قديم الذات خالق الانسان جل شأن الله بطلب الرحمن الرحمة والرضوان والموت على الايمان ثانيا اوزاني برسول الله افضل الانسان من دناه الله يحضر الجسمان يوم خروج الروح واللمم مساني الرحمة للانسان طه خير الناس منقذ الدركان من نجاه الله بهجة الازمان سر حقيقة الله هو الحبيب الداني هاديا الانسان هو سيد الكون خلقه القرآن من حماه الله يامر بالحسان يكفل الايتام ذو الثمار الداني قلبي بيك ولهاني يا رسول الله والقيود حابساني يا بن عبد الله الله بيك اوصاني باتباعنا ليك يحبنا الرحمن صحبه الشجعان رضي الله عنهم جملة قوموا الركان بارادة الله كم زالو للبهتان بالسيف والحد كم جندلو الفرسان صليت على من جاني بالشريعة الغراء طيب المعاني الهواري والحباني يفوزو يوم الفوز ويدخلو الجنان في جوار رسول الله","path":"madih","id":"poem-17"},{"kind":"poem","title":"يا لساني قل ونم فوق القوم اهل العزم","text":"يا لساني قل ونم فوق القوم اهل العزم بديت باليقظ اللم ينم الحي موجود يا فهم بثني باليصل الرحم واصحابه اولو العزم بنظم انشادي يا فهم فوق الصوفية اهل العزم اهل الطريق اهل العلم اهل الصدق في الكلم ارباب سلوكنا المنرسم رهبان الليل حين ينقسم اهل الضمان حالف القسم الركنهم لم ينهدم كرام القوم ارجوالدعم نشرب كؤوسهم نصطلم الوصلكم واجب مهم محبكم لا شك سلم ارجوا المريد الا يهم كن في حبهم اب جزم اسمع مقالهم غير سأم تحظى بالرشد والعلم قوم الصوفية بالاسم يذكروا الله بالاسم لحومهم مسمة للخصم باغضهم من الخير حرم يربوا مريدهم في الرحم قبل الخلق والجسم هم يحضروك يوم تنعدم يوم خروج الروح من الجسم قوماً فطاحلة في العلم ما اغتروا في النوم بالحلم اهل الشهود اهل الحلم وين مثلهم في الكون عدم صليت على طيب الاسم سيدي الرسول بيه الختم الهواري احمد جاب نظم مع الاقوام يحسب يلم","path":"madih","id":"poem-18"},{"kind":"poem","title":"يامنادي نادي نادي المكاشفي مربينا","text":"يامنادي نادي نادي المكاشفي مربينا يارب العبادي خالق الجمادي اصلح فسادي وابلغ مرادي ثنيت اقصادي بالنبى الهادي رسل المجادي قايد السعادي اصحاب الهادي شايلن الماضي ............................ كشيف استازي جليس الهادي الكفو نادي بيهو الامدادي مالى الفواضي مراف للماضي السيفو ماضي الضربو قاضي شيخ المشايخ من الله خايف امان الخايف لي مكة طايف شيخ السلوكو مالك الملوكوا مك المكوك ............... شيخ المسالك نور الحوالك اوصيك ياسالك املك ومالك سمح الخصال الدينو غالي الشربو حالى السرو مالى الهواري جابا راجي الاجابة ياذو الاجابة افتح لي ابوبا صلي يامولانة لي ملجانة طه ملجانا به حجانا","path":"madih","id":"poem-19"},{"kind":"poem","title":"قم بالليل ياذاكر بالكلمة ام سوقاً عامر هيا قوماك يا ذاكر","text":"قم بالليل ياذاكر بالكلمة ام سوقاً عامر هيا قوماك يا ذاكر بليلك دايما سافر للكلمة الفيها غامر بي محبة لا تكون نافر بالتقوة غلبك عامر عملك بالنية ابديه بالسهر تمم ليهو طول الامل خليهو ابليس اللعين اكويه سافر وسوق لي قومك عند الله يكبر كومك تاجر العزيز في سومك صافي البحورلعومك خلى البطا والرية ووالى للالفية الدنيا مش هميه بتلقي للمزية ساهر وشد لي حيلك مولاك يوفر كيلك هواتف الحق تاتيلك نظرات القرب تدنيلك ياشيخى عبد الباقي بجاهك تم مرادي خط بالك لي يااسنادي والحقني باجدادي صليت علي المعصوم خاتم الرسل عموم الهواري يكبر كومو بالله يصل لي قومو","path":"madih","id":"poem-20"},{"kind":"poem","title":"يا قلبي سلم لي الفي الجزيرة شيخنا المعلم كشيف ابونا","text":"يا قلبي سلم لي الفي الجزيرة شيخنا المعلم كشيف ابونا ابدا وكلم عن نقايبوا حليم ومحلم كم نارا مظلم كم ربا ناسا سفيه ومجرم امين ومسلم كم قط عيبا بغيب مؤمن يادايرو احرم الكعبة حولو تطوف وتحرم الاسم شاهر ترك العلايق الدينو ظاهر النورو باهر زهد الدراهم وين مثلوا النادر حافظ وصاين وقلبو رحمة حاشة الضقاين السرو باين الكشيف ابونا قايد السفاين اليدو فاعلة عند المضيقة خيالو حافلة كم فكة حاسرة كم ربا ناس للكلمة ناشرة المعلم رضي الله عنه ياقومو هيجو وبه ابشرو المافي عصرو زمان ساق مسورو الحال ابشرو الهوار كفاك صلى دواما علي ملجاك عينو ترعاك ان جاك ضيمً اذكر مولاك","path":"madih","id":"poem-21"},{"kind":"poem","title":"الخيرو فيهم اتق الله واتقيهم الصالحين","text":"الخيرو فيهم اتق الله واتقيهم الصالحين الصالحين الخيرو فيهم دايما لله رافعين اياديهم لا تعاديهم الله بيعادي من يعاديهم عاليه مبانيهم التقوى ساسم الله قريب ليهم لا تساويهم تادب ليهم بوس اياديهم قوم وامش ليهم ان ضاق بيك الحال زور واواليهم الضيق يزول بيهم بدعوتهم السحب تنهمر بيهم نظاف اوانيهم طاهرين الكفوف الحور قواريهم الجنة قصور مباح ليهم الله الكريم حقق امانيهم قوم وصيح ليهم اهل الله الجميع ملوك وجنديهم يجوك بحربيهم .....................الجيلي ابيهم كبار سواريهم هم كرام الضيف والضعيف ....بيهم يامريد اخدم وطيع ليهم بقلب سليم لا تمتحن ليهم صل ياباريهم علي النبي المعصوم في الظلمة نور ليهم هواري يحسب ليهم في الدين والدنيا يكرم بذكريهم","path":"madih","id":"poem-22"},{"kind":"poem","title":"الباقي باقي احسن نتوب ونرجي الباقي","text":"الباقي باقي احسن نتوب ونرجي الباقي الله يامجادي عبدك راجيك رافع الايادي ليك محتاجي احفظه من غفلة وعنادي بالعتاقي بثني غناي غاية مرادي نبينا الهادي سيدى الرسول منه الامدادي دايماً بنادي وصيح للساكن بغدادي الجيلي اب ايادي عند المدد كم دار سوادي بنظم انشادي كشيف ابوي شيخ الزهادي والى السهادي نفحتو بتجيب ناسا بعادي","path":"madih","id":"poem-23"},{"kind":"video","title":"دعوة الشيخ في داخل المسجد مع الفقراء والمريدين","path":"recordings","id":"media-sheikh-ahmad-dua-masjid","subtitle":"التسجيلات"},{"kind":"audio","title":"مدحة الله الله لا اله الا الله","path":"reciters/al-mukashifi","id":"media-bismillah","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"البردة","path":"reciters/al-mukashifi","id":"media-legacy-1","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"افضل الانسان","path":"reciters/al-mukashifi","id":"media-legacy-2","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"تهللنا","path":"reciters/al-mukashifi","id":"media-legacy-3","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"جل جلالو","path":"reciters/al-mukashifi","id":"media-legacy-4","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"الفي الجزيرة","path":"reciters/al-mukashifi","id":"media-legacy-5","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"ياذاكر","path":"reciters/al-mukashifi","id":"media-legacy-6","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"سفن القوم","path":"reciters/al-mukashifi","id":"media-legacy-7","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"نشيد 1","path":"reciters/al-mukashifi","id":"media-legacy-7-1","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"نشيد 2","path":"reciters/al-mukashifi","id":"media-legacy-7-2","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"نشيد 3","path":"reciters/al-mukashifi","id":"media-legacy-7-3","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"4 نشيد","path":"reciters/al-mukashifi","id":"media-legacy-7-4","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"نشيد 5","path":"reciters/al-mukashifi","id":"media-legacy-7-5","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"نشيد 6","path":"reciters/al-mukashifi","id":"media-legacy-7-6","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"اللالوبه","path":"reciters/al-mukashifi","id":"media-legacy-8","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"يانفسي تابعتي الهواء","path":"reciters/al-mukashifi","id":"media-legacy-9","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"محبوبت الذاكرين","path":"reciters/al-mukashifi","id":"media-legacy-10","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"الصالحين","path":"reciters/al-mukashifi","id":"media-legacy-11","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"بالحب والنيه","path":"reciters/al-mukashifi","id":"media-legacy-12","subtitle":"الخليفة الشيخ المكاشفي الهواري"},{"kind":"audio","title":"مدحة الطريقة","path":"reciters/al-nazir","id":"media-al-tariqa","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"الهي صلي","path":"reciters/al-nazir","id":"media-legacy-1","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"عمل ايه انا يافقير","path":"reciters/al-nazir","id":"media-legacy-2","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"امسك فيه تلقى الراحة","path":"reciters/al-nazir","id":"media-legacy-3","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"فازوبا قبيل","path":"reciters/al-nazir","id":"media-legacy-4","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"مرحبا باهل الليله","path":"reciters/al-nazir","id":"media-legacy-5","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"الجيلى ابو النمير","path":"reciters/al-nazir","id":"media-legacy-6","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"وريث السادة قوماك","path":"reciters/al-nazir","id":"media-legacy-7","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"الليلة الليل جن","path":"reciters/al-nazir","id":"media-legacy-8","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"القدموا ساروا","path":"reciters/al-nazir","id":"media-legacy-9","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"صلاتي بحققها","path":"reciters/al-nazir","id":"media-legacy-10","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"أهل الله","path":"reciters/al-nazir","id":"media-legacy-11","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"الباقي باقي","path":"reciters/al-nazir","id":"media-legacy-12","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"طريقا ذاتو عالي","path":"reciters/al-nazir","id":"media-legacy-13","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"القبه علت","path":"reciters/al-nazir","id":"media-legacy-14","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"اهل الحال","path":"reciters/al-nazir","id":"media-legacy-15","subtitle":"الشيخ النزير الهواري"},{"kind":"audio","title":"مجير الجانى","path":"reciters/sahl","id":"media-mujeer-al-jani","subtitle":"الشيخ سهل الهواري"},{"kind":"audio","title":"الليل يا نايم","path":"reciters/sahl","id":"media-al-layl-ya-nayim","subtitle":"الشيخ سهل الهواري"}].map(item => ({...item,n:normalize(item.title),c:normalize(item.text || '')}));
  const reciters={
    'reciters/sahl':['سهل','الشيخ سهل','سهل الهواري','الشيخ سهل الهواري'],
    'reciters/al-mukashifi':['مكاشفي','المكاشفي','الشيخ المكاشفي','المكاشفي الهواري','الشيخ المكاشفي الهواري','الخليفة الشيخ المكاشفي الهواري'],
    'reciters/al-nazir':['نزير','النزير','نذير','النذير','الشيخ النزير','النزير الهواري','الشيخ النزير الهواري','الشيخ النذير الهواري']
  };
  const labels={poem:'قصائد الديوان',audio:'تسجيلات صوتية',video:'تسجيلات مرئية'};
  const searchIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></svg>';
  const css=document.createElement('style'); css.textContent=".qad-nav{position:relative}\n.qad-nav .qad-search-launch{position:absolute;z-index:1;inset-block-start:calc(100% + 7px);inset-inline-end:9px;min-block-size:44px;min-inline-size:54px;display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:0 9px;color:#f4d895;background:#112f27;border:1px solid #cbae6b8c;border-radius:999px;font:inherit;font-weight:700;font-size:15px;line-height:1;cursor:pointer}\n.qad-search-launch svg,.qad-search-field svg{inline-size:16px;block-size:16px;flex:none}\n.qad-nav .qad-search-launch:hover,.qad-nav .qad-search-launch:focus-visible{background:#244938;color:#fff2d2;border-color:#e2c37b;outline:0}\n.qad-site .qad-search{box-sizing:border-box;inline-size:min(91vw,540px);max-block-size:min(80dvh,680px);overflow:auto;overscroll-behavior:contain;padding:0;border:1px solid #b7995a;border-radius:17px;background:#fcfaf5;color:#18362b;font:inherit;text-align:start;box-shadow:0 16px 56px #071b1680}\n.qad-search::backdrop{background:#0d211b9e}\n.qad-search-head{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:11px 16px;border-block-end:2px solid #b89a58;background:#14372c;color:#f9ebcd}\n.qad-site .qad-search-head h2{margin:0;font-size:25px;line-height:1.2;color:inherit}\n.qad-search-close{min-inline-size:44px;min-block-size:44px;padding:0;border:1px solid #d8bd8270;border-radius:50%;background:transparent;color:#f9ebcd;font:400 24px/1 system-ui;cursor:pointer}\n.qad-search-close:hover{background:#2a503d}\n.qad-search-body{padding:15px 16px 18px}\n.qad-search-label{display:block;margin-block-end:6px;font-size:17px;line-height:1.4;color:#334d40}\n.qad-search-field{display:flex;align-items:center;gap:9px;padding-inline:13px;background:#fffcf5;border:1px solid #ad965e;border-radius:10px;color:#745b2b}\n.qad-search-field:focus-within{outline:2px solid #8b6c36;outline-offset:2px}\n.qad-search-field input{box-sizing:border-box;min-inline-size:0;inline-size:100%;min-block-size:46px;padding:5px 0;background:none;border:0;color:#173629;font:inherit;font-size:18px;outline:none}\n.qad-search-field input::placeholder{color:#626b5b}\n.qad-site .qad-search-status{margin-block:9px 3px;font-size:15px;line-height:1.35;color:#4a5e51}\n.qad-site .qad-search-results h3{margin-block:12px 5px;font-size:19px;line-height:1.35;color:#684e23}\n.qad-search-results ul{list-style:none;padding:0;margin:0;display:grid;gap:5px}\n.qad-search-results a{display:flex;align-items:center;justify-content:space-between;gap:8px;box-sizing:border-box;min-block-size:48px;padding:6px 11px;background:#f4efdf;border:1px solid #e8dfc6;border-radius:8px;color:#15382e;text-decoration:none;font-weight:700;line-height:1.37}\n.qad-search-results a:hover,.qad-search-results a:focus-visible{background:#ebe3ca;outline-color:#9b7939}\n.qad-search-results a > span{min-inline-size:0;overflow-wrap:anywhere}\n.qad-search-results bdi{color:#785a2a;font-size:22px;line-height:1;font-weight:400}\n.qad-search-results small{display:block;margin-block-start:2px;color:#4c6053;font-size:14px;font-weight:400}\n.qad-recording:target,.qad-poem:target{scroll-margin-block-start:16px;outline:2px solid #b89a58;outline-offset:3px}\n@media(min-width:640px){.qad-nav .qad-search-launch{inset-inline-end:16px;inset-block-start:calc(100% + 12px);padding-inline:12px}.qad-search-head{padding-inline:22px}.qad-search-body{padding:18px 22px 22px}}\n@media(min-width:1100px){\n  .file-card:has(.qad-site){width:100%;max-width:none}\n  .qad-site{width:100%;max-width:none;margin-inline:0}\n  body > .qad-site{min-block-size:100vh;background:#fcfaf5}\n  .qad-site .qad-hero-body{max-inline-size:1180px;margin-inline:auto;box-sizing:border-box}\n  .qad-site .qad-content:has(> .qad-recordings){max-inline-size:1050px}\n  .qad-site .qad-recordings{align-items:start;gap:22px}\n}\n"; document.head.append(css);
  const button=document.createElement('button'); button.type='button'; button.className='qad-search-launch'; button.innerHTML=searchIcon+'<span>بحث</span>'; button.setAttribute('aria-label','بحث'); button.setAttribute('aria-haspopup','dialog'); button.setAttribute('aria-controls','qad-search-panel'); nav.append(button);
  const d=document.createElement('dialog'); d.className='qad-search'; d.id='qad-search-panel'; d.dir='rtl'; d.lang='ar'; d.setAttribute('aria-labelledby','qad-search-title');
  d.innerHTML='<div class="qad-search-head"><h2 id="qad-search-title">البحث في الموقع</h2><button type="button" class="qad-search-close" aria-label="إغلاق البحث">×</button></div><div class="qad-search-body"><label class="qad-search-label" for="qad-search-q">اكتب اسم مادح أو تسجيل أو كلمة من قصيدة</label><div class="qad-search-field">'+searchIcon+'<input id="qad-search-q" type="search" autocomplete="off" maxlength="100" enterkeyhint="search" placeholder="مثال: سهل"></div><p class="qad-search-status" role="status"></p><div class="qad-search-results"></div></div>';
  document.querySelector('.qad-site').append(d);
  const input=d.querySelector('input'),status=d.querySelector('[role=status]'),out=d.querySelector('.qad-search-results');
  function run(){
    const q=normalize(input.value);out.replaceChildren();
    if(!q){status.textContent='ابحث في الديوان والتسجيلات الصوتية والمرئية.';return;}
    const words=q.split(' '),person=Object.keys(reciters).find(path=>reciters[path].some(name=>normalize(name)===q));
    const rows=index.filter(r=>person ? r.kind==='audio' && r.path===person : words.every(w=>r.n.includes(w)||r.c.includes(w)||normalize([r.subtitle,...(reciters[r.path]||[])].filter(Boolean).join(' ')).includes(w))).sort((a,b)=>(b.n===q)-(a.n===q)+2*(b.n.includes(q)-a.n.includes(q)));
    status.textContent=rows.length?new Intl.NumberFormat('ar-u-nu-arab').format(rows.length)+' نتيجة':'ما لقينا نتيجة. جرّب كلمة تانية.';
    for(const [kind,label] of Object.entries(labels)){
      const group=rows.filter(r=>r.kind===kind);if(!group.length)continue;
      const section=document.createElement('section'), heading=document.createElement('h3'), list=document.createElement('ul'); heading.textContent=label; section.append(heading,list);out.append(section);
      for(const r of group){
        const li=document.createElement('li'),a=document.createElement('a'),copy=document.createElement('span'),title=document.createElement('span'),arrow=document.createElement('bdi');
        title.textContent=r.title; copy.append(title); if(r.subtitle){const meta=document.createElement('small');meta.textContent=r.subtitle;copy.append(meta);}
        arrow.setAttribute('aria-hidden','true');arrow.textContent='‹';a.href=new URL(r.path+'/#'+encodeURIComponent(r.id),base).href;a.append(copy,arrow);
        a.addEventListener('click',()=>{d.close();if(a.href===location.href)reveal();});li.append(a);list.append(li);
      }
    }
  }
  button.addEventListener('click',()=>{d.showModal();input.focus();});
  d.querySelector('.qad-search-close').addEventListener('click',()=>d.close());
  input.addEventListener('input',run);run();
})();
