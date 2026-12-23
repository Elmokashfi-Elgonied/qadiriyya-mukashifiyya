export const formatTime = value => {
    const n = Math.max(0, Math.floor(value));
    return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
};

export function wireAudio(card) {
    const a = card.querySelector('audio');
    const box = card.querySelector('.qad-player');
    if (!a || !box) return () => {};
    const callbacks = new AbortController();
    const listen = (el, name, fn) => el?.addEventListener(name, fn, { signal: callbacks.signal });
    const get = key => box.querySelector(`[data-player="${key}"]`);
    const play=get('play'), label=get('label'), time=get('time'), total=get('duration'), seek=get('seek'), volume=get('volume'), volumeHint=get('volume-hint'), status=get('status');
    const declared = Number(card.dataset.duration);
    let duration = declared > 0 ? declared : 0;
    let requested = null;
    const note = message => { if (status.textContent !== message) status.textContent = message; status.hidden = !message; };
    const draw = () => {
        const safe = Number.isFinite(a.duration) && a.duration > 0;
        duration = safe ? a.duration : duration;
        total.textContent = duration > 0 ? formatTime(duration) : 'جارٍ تحديد المدة…';
        seek.disabled = !duration;
        seek.max = duration || 1;
        const seconds = requested === null ? a.currentTime : requested;
        seek.value = Math.min(seconds, duration);
        seek.setAttribute('aria-valuetext', formatTime(seconds));
        seek.style.setProperty('--qad-progress', `${duration ? (seconds / duration) * 100 : 0}%`);
        time.textContent = duration > 0 ? formatTime(seconds) : '…';
        box.classList.toggle('qad-is-playing', !a.paused && !a.ended);
        label.textContent = !a.paused && !a.ended ? 'إيقاف مؤقت' : 'تشغيل';
    };
    const hosted = card.dataset.hostedAudio === 'true';
    const sourceReady = () => !hosted || /^(blob:|https:\/\/[^/]+\.instinctusercontent\.com\/)/.test(a.getAttribute('src') || '');
    let queued = false;
    let guard;
    const start = () => {
        if (a.error) a.load();
        if (a.readyState < 3) note('جارٍ تحميل التسجيل…');
        a.play().catch(error => {
            if (error.name === 'NotAllowedError') note('أصبح التسجيل جاهزاً. اضغط تشغيل للمتابعة.');
            else if (error.name !== 'AbortError') note('تعذّر التشغيل. جرّب مرة أخرى أو افتح رابط التحميل.');
        });
    };
    const watcher = hosted ? new MutationObserver(() => {
        if (!sourceReady()) return;
        clearTimeout(guard);
        if (queued) { queued = false; start(); }
    }) : null;
    watcher?.observe(a,{attributes:true,attributeFilter:['src']});
    listen(play,'click', () => {
        if (queued) { queued=false; clearTimeout(guard); note(''); return; }
        if (!a.paused) { a.pause(); return; }
        if (sourceReady()) { start(); return; }
        queued = true;
        note('جارٍ تحميل التسجيل…');
        guard=setTimeout(() => { queued=false; note('تعذّر تحميل التسجيل. جرّب مرة أخرى أو افتح رابط التحميل.'); }, 18000);
    });
    listen(seek,'input', () => {
        const to = Number(seek.value);
        if (!Number.isFinite(to)) return;
        if (a.readyState >= 1) { requested = null; a.currentTime = to; }
        else { requested = to; a.preload = 'metadata'; }
        draw();
    });
    listen(a,'loadedmetadata', () => {
        if (requested !== null) { const to=requested; requested=null; a.currentTime = Math.min(to, a.duration); }
        if (a.paused) note('');
        draw();
    });
    for (const event of ['durationchange','timeupdate','play','seeked']) listen(a,event,draw);
    for (const event of ['playing','pause','ended']) listen(a,event,() => { note(''); draw(); });
    listen(a,'waiting',() => { if (!a.paused) note('جارٍ تحميل التسجيل…'); });
    listen(a,'error',() => { note('تعذّر تحميل التسجيل. جرّب مرة أخرى أو افتح رابط التحميل.'); draw(); });
    try {
        const saved = a.volume;
        a.volume = .5;
        const available = a.volume === .5;
        a.volume = saved;
        volume.hidden = !available;
        volumeHint.hidden = available;
    } catch { volume.hidden=true; volumeHint.hidden=false; }
    listen(volume,'input',() => { a.volume = Number(volume.value); });
    listen(a,'volumechange',() => { volume.value = a.volume; });
    const share = get('share'), panel = get('share-panel'), address = get('share-url');
    listen(share,'click', () => {
        panel.hidden = !panel.hidden;
        share.setAttribute('aria-expanded', String(!panel.hidden));
        if (!panel.hidden) { address.focus({preventScroll:true}); address.select(); }
    });
    listen(panel,'keydown', e => { if (e.key==='Escape') { panel.hidden = true; share.setAttribute('aria-expanded','false'); share.focus(); } });
    listen(get('copy'),'click', async () => {
        let okay = false;
        try { await navigator.clipboard.writeText(address.value); okay = true; } catch {
            address.focus({preventScroll:true}); address.select();
            try { okay = document.execCommand('copy'); } catch { /* visible selection stays available */ }
        }
        get('copy-status').textContent = okay ? 'تم نسخ الرابط' : 'حدّد الرابط وانسخه يدوياً';
    });
    listen(get('system-share'),'click', async () => {
        try { await navigator.share({title: a.getAttribute('aria-label'), url: address.value}); }
        catch (error) { if (error.name !== 'AbortError') { address.focus({preventScroll:true}); address.select(); } }
    });
    if (get('system-share')) get('system-share').hidden = typeof navigator.share !== 'function' || (typeof navigator.canShare === 'function' && !navigator.canShare({url:address.value}));
    draw();
    box.hidden = false;
    a.controls = false;
    a.hidden = true;
    return () => { queued=false; clearTimeout(guard); watcher?.disconnect(); callbacks.abort(); a.pause(); };
}

export const normalizeTrack = value => value.normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىي]/g,'ي').replace(/ة/g,'ه').trim().toLocaleLowerCase('ar');

export function wireArchive(root) {
    if (!root) return;
    const list = root.querySelector('.qad-audio-tracks');
    const tracks = [...list.querySelectorAll('.qad-recording')];
    const search = root.querySelector('.qad-track-search');
    const sort = root.querySelector('.qad-track-sort');
    const result = root.querySelector('.qad-track-result');
    const empty = root.querySelector('.qad-track-empty');
    const number = new Intl.NumberFormat('ar-u-nu-arab');
    const order = new Intl.Collator('ar',{numeric:true,sensitivity:'base'});
    const title = card => card.querySelector('h3').textContent;
    const refresh = reorder => {
        if (reorder) {
            const next = tracks.slice();
            if (sort?.value==='title') next.sort((x,y) => order.compare(title(x),title(y)));
            if (sort?.value==='duration') next.sort((x,y) => Number(x.dataset.duration)-Number(y.dataset.duration));
            // moveBefore keeps a currently playing media element connected; earlier browsers recover its offset.
            const running = tracks.map(row => row.querySelector('audio')).find(a => !a.paused);
            const position = running?.currentTime;
            for (const row of next) {
                if (typeof list.moveBefore === 'function') list.moveBefore(row,null);
                else list.append(row);
            }
            if (running?.paused) { running.currentTime = position; running.play().catch(() => {}); }
        }
        const q = normalizeTrack(search.value);
        let matched=0;
        for (const row of tracks) {
            row.hidden = !normalizeTrack(title(row)).includes(q);
            if (!row.hidden) matched++;
            else row.querySelector('audio').pause();
        }
        empty.hidden = matched!==0;
        result.hidden = !q;
        result.textContent = `النتائج: ${number.format(matched)} من ${number.format(tracks.length)}`;
    };
    const events = new AbortController();
    search.addEventListener('input',() => refresh(false),{signal:events.signal});
    sort?.addEventListener('change',() => refresh(true),{signal:events.signal});
    window.addEventListener('hashchange',() => {
        const target = document.getElementById(location.hash.slice(1));
        if (target?.hidden && list.contains(target)) { search.value=''; refresh(false); }
    },{capture:true,signal:events.signal});
    root.querySelector('.qad-track-tools').hidden=false;
    refresh(false);
    const cleanup = tracks.map(wireAudio);
    return () => { events.abort(); cleanup.forEach(fn => fn()); };
}
