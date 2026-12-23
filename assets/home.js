// The three things on the home page you can touch: the light cord, the switch on a rack, the dial for the rooms. Without this file the page is still complete.
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), part = (f) => { try { f(); } catch (e) { console.warn(e); } };
const seen = (el, f, o) => { if ('IntersectionObserver' in window) new IntersectionObserver((e) => e.forEach((x) => f(x.isIntersecting)), o).observe(el); else f(true); };
let lamp = false, pulled = false;

// 1. The cord. It hangs where it hangs in the picture, swings and stretches, and clicks once per pull.
part(() => {
  const room = $('#room'), L = $('#lamp'), nap = $('#nap'), wink = $('#wink'), svg = $('#string'), sp = $('#sp'), knob = $('#knob'), brass = $('.brass', svg), pull = $('#pull'), mom = $('#mom'), zz = $('.zz'), full = $('.full', room), tall = matchMedia('(max-width:900px) and (orientation:portrait),(max-width:600px)');
  // where things are in the two pictures, as parts of their width and height
  const WIDE = { r: 1.8, top: [.6645, .1021], a: [.6579, .3599], b: [.6568, .4031], nap: [.695, .27, .285, .73], wink: [.755, .5, .16, .16], head: [.865, .5] }, TALL = { r: .9375, top: [.3967, .1805], a: [.4, .3502], b: [.4006, .379], nap: [.385, .24, .42, .62], wink: [.5, .42, .24, .15], head: [.665, .46] };
  let G = null, x = 0, y = 0, vx = 0, vy = 0, grab = null, raf = 0, last = 0, skip = false, near = true, mommed = false, shut = 0;
  function fit() {
    const q = tall.matches ? TALL : WIDE, W = room.clientWidth, H = room.clientHeight, h = Math.max(W / q.r, H), w = h * q.r, [fx, fy] = getComputedStyle(full).objectPosition.split(' ').map((v) => parseFloat(v) / 100), ox = (W - w) * fx, oy = (H - h) * fy, at = (p) => [ox + p[0] * w, oy + p[1] * h];
    for (const [el, c] of [[nap, q.nap], [wink, q.wink]]) { const [l, t] = at(c); Object.assign(el.style, { left: l + 'px', top: t + 'px', width: c[2] * w + 'px', height: c[3] * h + 'px' }); }
    const [tx, ty] = at(q.top), [ax, ay] = at(q.a), [, by] = at(q.b), [zx, zy] = at(q.head); G = { tx, ty, ax, ay, len: Math.max(30, (by - ay) * 1.3) };
    zz.style.left = zx + 'px'; zz.style.top = zy + 'px'; brass.setAttribute('width', G.len * .42); brass.setAttribute('height', G.len); brass.setAttribute('x', -G.len * .21); brass.setAttribute('rx', G.len * .13); $('.ring', svg).setAttribute('cy', G.len / 2); draw();
  }
  function draw() { const kx = G.ax + x, ky = G.ay + y, slack = Math.max(0, -y) * 1.6 + 1.5, mx = (G.tx + kx) / 2 + (vx > 0 ? -1 : 1) * Math.min(16, Math.abs(vx) * .016) + slack, my = (G.ty + ky) / 2; sp.setAttribute('d', `M${G.tx.toFixed(1)} ${G.ty.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${kx.toFixed(1)} ${(ky + 2).toFixed(1)}`);
    const an = Math.atan2(G.tx - kx, ky - G.ty) * 57.3 * .9; knob.setAttribute('transform', `translate(${kx.toFixed(1)} ${ky.toFixed(1)}) rotate(${an.toFixed(1)})`); pull.style.left = kx + 'px'; pull.style.top = ky + G.len / 2 - 11 + 'px'; }
  function tick(t) { const dt = Math.min(.032, (t - last) / 1000 || .016) / 4; last = t; if (!grab) for (let i = 0; i < 4; i++) { vx += (-64 * x - 1.7 * vx) * dt; vy += (-560 * y - 17 * vy) * dt; x += vx * dt; y += vy * dt; } draw(); if (grab || Math.abs(x) + Math.abs(y) + (Math.abs(vx) + Math.abs(vy)) * .03 > .12) raf = requestAnimationFrame(tick); else { x = y = vx = vy = raf = 0; draw(); } }
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  function click() { lamp = !lamp; pulled = true; room.classList.remove('hint'); root.classList.toggle('lit', lamp); L.classList.toggle('on', lamp); pull.setAttribute('aria-pressed', lamp); clearTimeout(shut); if (lamp) { shut = setTimeout(() => L.classList.add('up'), calm.matches ? 0 : 520); if (!mommed) { mommed = true; setTimeout(hello, 1300); } } else shut = setTimeout(() => L.classList.remove('up'), 120); end(); }
  function hello() { mom.append($('#t-mom').content.cloneNode(true)); setTimeout(() => mom.classList.add('out'), 6500); setTimeout(() => mom.replaceChildren(), 6900); }
  const tug = () => { if (!calm.matches) { vy = 820; vx += 46; go(); } setTimeout(click, calm.matches ? 0 : 75); };
  pull.addEventListener('pointerdown', (e) => { if (e.button) return; pull.setPointerCapture(e.pointerId); grab = { id: e.pointerId, px: e.clientX, py: e.clientY, x, y, done: false, moved: false }; go(); });
  pull.addEventListener('pointermove', (e) => { if (!grab || e.pointerId !== grab.id) return; const a = e.clientX - grab.px, b = e.clientY - grab.py; if (Math.hypot(a, b) > 7) grab.moved = true; const nx = clamp(grab.x + a * .85, -130, 130), ny = b > 0 ? 96 * (1 - Math.exp(-(grab.y + b) / 90)) : Math.max(-34, b * .5); vx = (nx - x) * 14; vy = 0; x = nx; y = ny; if (y > 32 && !grab.done) { grab.done = true; click(); } });
  const drop = (e) => { if (!grab || e.pointerId !== grab.id) return; skip = grab.done || grab.moved; if (skip) setTimeout(() => (skip = false), 60); grab = null; vx = clamp(vx, -420, 420); go(); };
  pull.addEventListener('pointerup', drop); pull.addEventListener('pointercancel', drop); pull.addEventListener('click', () => { if (skip) { skip = false; return; } tug(); });
  svg.removeAttribute('hidden'); pull.hidden = false; room.classList.add('hint'); fit(); addEventListener('resize', fit); if (tall.addEventListener) tall.addEventListener('change', fit);
  seen(room, (v) => (near = v));
  // it sways a little until somebody pulls it; Byte blinks when the light is on
  setInterval(() => { if (near && !pulled && !grab && !calm.matches && !document.hidden) { vx += 62; go(); } }, 5200);
  (function blink() { setTimeout(() => { if (near && lamp && !calm.matches && L.classList.contains('up')) { wink.classList.add('on'); setTimeout(() => wink.classList.remove('on'), 115); } blink(); }, 2400 + Math.random() * 3600); })();
});

// 2. The clip: plays while you can see it, the steps fill up along with it.
part(() => {
  const v = $('#clip'), S = $$('#steps li'), T = S.map((l) => +l.dataset.t); let want = !calm.matches, inside = false; if (!want) return; // with reduced motion it keeps its own controls and waits
  v.removeAttribute('controls'); const b = document.createElement('button'); b.type = 'button'; b.className = 'pause'; b.setAttribute('aria-label', 'Pause the clip'); b.setAttribute('aria-pressed', 'false'); b.innerHTML = '<svg class="st" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 4.5h4v15H6zM14 4.5h4v15h-4z"/></svg><svg class="go" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7 4.5 19 12 7 19.5z"/></svg>'; v.after(b);
  const run = () => { if (want && inside) { const p = v.play(); if (p) p.catch(() => { want = false; b.setAttribute('aria-pressed', 'true'); }); } else v.pause(); };
  b.onclick = () => { want = !want; b.setAttribute('aria-pressed', String(!want)); run(); };
  seen(v, (x) => { inside = x; run(); }, { threshold: .25 });
  (function step() { if (!v.paused && v.duration) { const t = v.currentTime; S.forEach((l, i) => l.style.setProperty('--p', clamp((t - T[i]) / ((T[i + 1] || v.duration - .3) - T[i]), 0, 1).toFixed(3))); } setTimeout(() => requestAnimationFrame(step), 40); })();
});

// 3. The switch. The numbers are the game's: pay x1, x1.5, x2.2; heat x1, x1.7, x2.8; over 78 degrees a rack pays less, at 100 it burns.
part(() => {
  const box = $('#heat'), I = $$('#hpic img'), sw = $('#sw'), R = $$('input', sw), deg = $('#deg'), nm = $('#hname'), pay = $('#pay'), gl = $('#gl'), lcd = $('.lcd'), smoke = $('#smoke'), M = [[1, 1], [1.5, 1.7], [2.2, 2.8]], N = ['Cool', 'Warm', 'Throttling', 'Critical', 'On fire', 'Byte is on it'], C = ['#2aa9e0', '#d8b98a', '#ff9a1f', '#ff4a2e', '#ff6a1a', '#8fe9ff'], base = 8.44;
  let T = 55, mode = 0, st = 0, z = 1, burn = 0, live = false, last = 0, hist = Array(61).fill(55), acc = 0, told = false, bye = 0; const m = [$$('.msg', $('#t-smoke').content)[0], $$('.msg', $('#t-smoke').content)[1]];
  const load = () => I.forEach((i) => { if (i.dataset.src) { i.srcset = i.dataset.srcset; i.src = i.dataset.src; delete i.dataset.src; } });
  const show = (n) => { if (n === st) return; st = n; const i = I[n]; i.style.transition = 'none'; i.style.opacity = 0; i.style.zIndex = ++z; i.getBoundingClientRect(); i.style.transition = 'opacity .32s linear'; i.style.opacity = 1; nm.textContent = N[n]; lcd.style.setProperty('--c', C[n]); };
  const pick = (k) => { mode = k; sw.style.setProperty('--m', k); R[k].checked = true; };
  R.forEach((r) => r.addEventListener('change', () => { load(); if (burn) return pick(mode); pick(+r.value); go(); }));
  function draw() { deg.textContent = Math.round(T); const f = burn ? 0 : T <= 78 ? 1 : T < 92 ? .85 : .7; pay.textContent = '$' + (base * M[mode][0] * f).toFixed(2) + '/s'; pay.style.color = burn ? C[3] : f < 1 ? C[2] : ''; box.style.setProperty('--h', clamp((T - 66) / 40, 0, .85).toFixed(3)); gl.setAttribute('d', 'M' + hist.map((h, i) => `${i * 4} ${(56 - (h - 40) / 64 * 52 - 2).toFixed(1)}`).join('L')); }
  function tick(t) { const dt = Math.min(.1, (t - last) / 1000 || .016) * 1.55; last = t;
    if (burn) { burn += dt; if (burn < 4.6) { T = 101 + Math.sin(burn * 9) * 1.2; show(4); if (burn > .9 && !smoke.childElementCount) smoke.append(m[0].cloneNode(true)); } else if (burn < 9) { T = Math.max(58, T - dt * 11); show(5); if (burn > 6.2 && !told) { told = true; smoke.replaceChildren(m[1].cloneNode(true)); bye = setTimeout(() => smoke.classList.add('out'), 6000); } } else { burn = 0; pick(0); } }
    else { const g = 28 + 27 * M[mode][1]; let d = (g - T) * Math.min(1, dt * (g > T ? .34 : .75)); if (d > 0 && T + d > 78) d = Math.min(d, Math.max(0, 78 - T) + 2.5 * dt); T += d; if (T >= 100) { burn = .01; told = false; clearTimeout(bye); smoke.classList.remove('out'); smoke.replaceChildren(); } else show(T < 60 ? 0 : T < 78 ? 1 : T < 92 ? 2 : 3); }
    acc += dt; if (acc > .2) { acc = 0; hist.push(T); hist.shift(); } draw(); if (live && (burn || Math.abs(28 + 27 * M[mode][1] - T) > .05 || hist[0] !== hist[60])) requestAnimationFrame(tick); else run = false; }
  let run = false; const go = () => { if (!run && live) { run = true; last = performance.now(); requestAnimationFrame(tick); } };
  seen(box, (v) => { if (v) load(); }, { rootMargin: '700px' }); seen(box, (v) => { live = v; go(); }); pick(0); draw();
});

// 4. The dial. Swipe it, click it, or use the arrow keys.
part(() => {
  const sec = $('#rooms'), set = $('#set'), dial = $('#dial'), sc = $('#scale'), B = $$('button', sc), F = $$('.rm', set), pv = $('#prev'), nx = $('#next'); let cur = -1, aim = -1, tm = 0;
  const at = (i) => B[i].offsetLeft - (sc.clientWidth - B[i].offsetWidth) / 2, wake = (i) => { const im = F[i] && $('img', F[i]); if (im) im.loading = 'eager'; };
  function show(i) { if (i === cur) return; cur = i; F.forEach((f, k) => f.classList.toggle('on', k === i)); B.forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; }); sec.style.setProperty('--rc', F[i].dataset.c); pv.disabled = !i; nx.disabled = i === B.length - 1; }
  const near = () => clamp(Math.round((sc.scrollLeft - at(0)) / 154), 0, B.length - 1);
  function to(i, focus) { i = clamp(i, 0, B.length - 1); aim = i; wake(i); wake(i + 1); show(i); sc.scrollTo({ left: at(i), behavior: calm.matches ? 'auto' : 'smooth' }); if (focus) B[i].focus({ preventScroll: true }); clearTimeout(tm); tm = setTimeout(() => (aim = -1), 700); }
  set.classList.add('live'); dial.hidden = false; F.forEach((f, i) => { f.setAttribute('role', 'tabpanel'); f.setAttribute('aria-labelledby', B[i].id); });
  B.forEach((b, i) => b.addEventListener('click', () => to(i))); pv.onclick = () => to(cur - 1); nx.onclick = () => to(cur + 1);
  sc.addEventListener('keydown', (e) => { const k = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: B.length - 1 }[e.key]; if (k === undefined) return; e.preventDefault(); to(k, true); });
  sc.addEventListener('scroll', () => { if (aim < 0) { const i = near(); wake(i); wake(i + 1); show(i); } }, { passive: true });
  addEventListener('resize', () => { sc.scrollLeft = at(cur); }); show(0); sc.scrollLeft = at(0); seen(sec, (v) => { if (v) { wake(0); wake(1); wake(2); } }, { rootMargin: '500px' });
});

// 5. What the first server would have made while you were reading.
const t0 = Date.now(); let tell = false;
function end() { const h = $('#endh'); if (h) h.textContent = lamp ? 'The light is on. The rack is empty.' : 'The closet is still dark.'; }
part(() => { const p = $('#endp'); const say = () => { const s = Math.round((Date.now() - t0) / 1000); if (!tell || s < 20) return; const m = Math.floor(s / 60), r = s % 60, n = (k, w) => `${k} ${w}${k === 1 ? '' : 's'}`; p.replaceChildren(`You’ve been here for ${m ? n(m, 'minute') + (r ? ' and ' : '') : ''}${r || !m ? n(r, 'second') : ''}. Your first server would have made `, Object.assign(document.createElement('b'), { textContent: '$' + Math.round(s * 2.11).toLocaleString('en-US') }), ' by now.'); }; seen(p, (v) => { tell = v; say(); }); setInterval(say, 1000); end(); });
})();
