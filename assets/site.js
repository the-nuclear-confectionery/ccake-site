// Hero: the group logo, with the six charges drifting slowly inside the cake.
// The logo image stays underneath for the first paint and for browsers without scripts.
const cake = document.getElementById('cake');
if (cake) {
  const c = cake.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Logo geometry: cake centre, radii, height and the angles of the two cut faces.
  const X = 683, TOP = 292, H = 330, R = 329, K = 44, CUT = [117, 22.5].map(d => d * Math.PI / 180), TAU = Math.PI * 2;
  const at = (a, y) => [X + R * Math.cos(a), y + K * Math.sin(a)];
  const arc = (a, b, y) => Array.from({ length: 41 }, (_, i) => at(a + (b - a) * i / 40, y));
  const letterC = new Path2D('M801 108A123 134 0 1 0 801 186L745 186A65 90 0 1 1 745 108Z');
  // face, home position (u along the cut, v down), size of the drift, colour, letter, anti-charge, tilt
  const charges = [
    [0, .52, .27, .12, .10, '#0070c0', 'B', 0, -18],
    [0, .50, .72, .12, .10, '#ffe000', 'S', 1, 80],
    [1, .30, .23, .09, .09, '#e0142d', 'Q', 0, 24],
    [1, .26, .70, .09, .10, '#00a04a', 'S', 0, 28],
    [1, .74, .29, .09, .10, '#f0f', 'B', 1, -20],
    [1, .73, .73, .09, .10, '#00e0f0', 'Q', 1, 30],
  ];
  const face = CUT.map(a => { const e = at(a, TOP); return { e, quad: [[X, TOP], e, [e[0], e[1] + H], [X, TOP + H]] }; });
  const shape = p => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); };
  const ink = w => { c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = '#000'; c.stroke(); };
  const solid = (f, p) => { if (p) shape(p); c.fillStyle = f; c.fill(); ink(13); };

  const candy = (i, t) => {
    const [f, u, v, du, dv, col, l, anti, tilt] = charges[i], e = face[f].e;
    const a = u + du * Math.sin(t * (.5 + i * .06) + i * 2.1), b = v + dv * Math.sin(t * (.62 - i * .04) + i * 1.3);
    c.save();
    c.translate(X + (e[0] - X) * a, TOP + (e[1] - TOP) * a + H * b);
    c.rotate((tilt + 26 * Math.sin(t * .5 + i)) * Math.PI / 180);
    c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fillStyle = col; c.fill(); ink(5);
    c.font = '800 41px Archivo, Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineWidth = 6; c.strokeText(l, 0, 2); c.fillStyle = '#fff'; c.fillText(l, 0, 2);
    if (anti) { c.beginPath(); c.moveTo(-12, -22); c.lineTo(12, -22); c.lineCap = 'butt'; c.lineWidth = 8; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke(); }
    c.restore();
  };
  const draw = t => {
    const k = cake.width / 1104;
    c.setTransform(k, 0, 0, k, -134 * k, 0); c.clearRect(134, 0, 1104, 716);
    c.beginPath(); c.ellipse(X, 636, 536, 68, 0, 0, TAU); solid('#1f4e79');
    face.forEach((f, n) => {
      shape(f.quad); c.fillStyle = '#f2f2f2'; c.fill();
      charges.forEach((q, i) => { if (q[0] === n) candy(i, t); });
      shape(f.quad); ink(13);
    });
    [[CUT[0], Math.PI], [0, CUT[1]]].forEach(([a, b]) => solid('#f2f2f2', [...arc(a, b, TOP), ...arc(b, a, TOP + H)]));
    solid('#f2f2f2', [[X, TOP], ...arc(CUT[0], CUT[1] + TAU, TOP)]);
    c.fillStyle = '#ff9d0a'; c.fill(letterC); c.lineWidth = 13; c.stroke(letterC);
  };
  let clock = 0, last = null, seen = true, raf = 0;
  const tick = now => {
    if (last !== null) clock += Math.min(50, now - last) / 1000;
    last = now; draw(clock);
    raf = seen ? requestAnimationFrame(tick) : 0;
  };
  new ResizeObserver(() => {
    const k = Math.min(devicePixelRatio || 1, 2);
    cake.width = Math.round(cake.clientWidth * k); cake.height = Math.round(cake.clientHeight * k);
    draw(clock); cake.parentNode.classList.add('ready');
  }).observe(cake);
  if (still) document.fonts.load('800 41px Archivo').then(() => draw(0));
  else new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !raf) { last = null; raf = requestAnimationFrame(tick); }
  }).observe(cake);
}

// The cake from above: one atlas with 46 time steps, drawn in four slices in sync.
document.querySelectorAll('.cake4').forEach(el => {
  const N = +el.dataset.n || 480, COLS = 10, STEPS = +el.dataset.steps || 46, T0 = +(el.dataset.t0 || .6), DT = +(el.dataset.dt || .04), FPS = 9, TAUS = el.dataset.taus ? el.dataset.taus.split(',').map(Number) : null, HOLD = 1.2, FADE = 0;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = el.closest('.fig4') || el.closest('section') || document, tau = box.querySelector('.tau span');
  const sw = [...el.querySelectorAll('.sw')], li = [...box.querySelectorAll('.key4 li, .lab')], bar = box.querySelector('.track i');
  const part = [[0, 0], [1, 0], [1, 1], [0, 1]], cv = sw.map(s => s.querySelector('canvas')), cx = cv.map(c => c.getContext('2d'));
  const img = new Image(); let seen = false, raf = 0, clock = 0, last = null;
  const size = () => cv.forEach(c => { const k = Math.min(devicePixelRatio || 1, 2); c.width = c.height = Math.max(1, Math.round(c.clientWidth * k)); });
  const put = (c, i, j, a, mode) => { const x = (j % COLS) * N + part[i][0] * N / 2, y = Math.floor(j / COLS) * N + part[i][1] * N / 2; c.globalAlpha = a; c.globalCompositeOperation = mode; c.drawImage(img, x, y, N / 2, N / 2, 0, 0, c.canvas.width, c.canvas.width); };
  const run = STEPS / FPS, total = run + HOLD + FADE;
  const draw = t => {
    t %= total; let a, b, f;
    if (t < run) { a = b = Math.min(STEPS - 1, Math.floor(t * FPS)); f = 0; }
    else { a = b = STEPS - 1; f = 0; }
    cx.forEach((c, i) => { c.globalCompositeOperation = 'copy'; c.imageSmoothingQuality = 'high'; put(c, i, a, 1 - f, 'copy'); if (f > 0) put(c, i, b, f, 'lighter'); });
    if (bar) bar.style.width = 100 * Math.min(1, t / run) + '%';
    if (tau) tau.textContent = (TAUS ? TAUS[f > .5 ? b : a] : T0 + DT * (f > .5 ? b : a)).toFixed(1);
  };
  const tick = m => { if (last !== null) clock += Math.min(60, m - last) / 1000; last = m; draw(clock); raf = seen ? requestAnimationFrame(tick) : 0; };
  img.onload = async () => {
    await img.decode().catch(() => {});
    size(); draw(0); el.classList.add('ready');
    new ResizeObserver(() => { size(); draw(clock); box.style && box.style.setProperty('--fm5', sw[0].clientWidth * 5 / (2 * (+el.dataset.half || 10)) + 'px'); }).observe(el);
    if (!still) new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = null; raf = requestAnimationFrame(tick); } }).observe(el);
  };
  img.src = el.dataset.src;
  // one slice at a time slides out; pointing at a slice or a label picks it
  let hold = false, k = -1;
  const show = i => { sw.forEach((s, j) => s.classList.toggle('out', j === i)); li.forEach((l, j) => l.classList.toggle('on', j === i)); };
  [...sw.map(s => s.querySelector('.q')), ...li].forEach(e => {
    const i = +(e.dataset.k ?? e.parentNode.dataset.k);
    for (const v of ['mouseenter', 'focus', 'click']) e.addEventListener(v, () => { hold = true; show(i); });
    for (const v of ['mouseleave', 'blur']) e.addEventListener(v, () => { hold = false; });
  });
  if (!still) setInterval(() => { if (hold || !seen) return; k = (k + 1) % 5; show(k === 4 ? -1 : k); }, 3600);
});

// Shared clock for the whole cakes: plays while visible, holds at the end, starts again.
const player = (el, run, hold, draw) => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, fig = el.closest('.fig1'), bar = fig.querySelector('.track i');
  let clock = 0, last = null, seen = false, raf = 0;
  const show = () => { const t = clock % (run + hold); draw(Math.min(1, t / run)); bar.style.width = 100 * Math.min(1, t / run) + '%'; };
  const tick = m => { if (last !== null) clock += Math.min(60, m - last) / 1000; last = m; show(); raf = seen ? requestAnimationFrame(tick) : 0; };
  if (still) clock = run * .6;
  el.classList.add('ready');
  new ResizeObserver(() => {
    const c = el.querySelector('canvas'), k = Math.min(devicePixelRatio || 1, 2);
    c.width = c.height = Math.max(1, Math.round(c.clientWidth * k)); show();
    fig.style.setProperty('--fm5', el.querySelector('.q').clientWidth * el.dataset.len + 'px');
  }).observe(el);
  if (!still) new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = null; raf = requestAnimationFrame(tick); } }).observe(el);
};
// Source term: change in the energy density caused by two back-to-back jets.
document.querySelectorAll('.cake1.jet').forEach(el => {
  const N = 540, STEPS = 46, HALF = 3.4, img = new Image(), c = el.querySelector('canvas').getContext('2d'), tau = el.closest('.fig1').querySelector('.tau span');
  el.dataset.len = 1 / (2 * HALF);
  const put = (j, a, mode) => { c.globalAlpha = a; c.globalCompositeOperation = mode; c.drawImage(img, (j % 10) * N, Math.floor(j / 10) * N, N, N, 0, 0, c.canvas.width, c.canvas.width); };
  const draw = f => {
    const W = c.canvas.width, s = f * (STEPS - 1), a = Math.floor(s), b = Math.min(STEPS - 1, a + 1), t = .6 + .06 * s;
    c.imageSmoothingQuality = 'high'; put(a, 1 - (s - a), 'copy'); put(b, s - a, 'lighter');
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const x = (t - .6) / (2 * HALF) * W, r = W * .03, u = W / 540;
    for (const d of [-1, 1]) {
      c.lineCap = 'round'; c.strokeStyle = '#111'; c.fillStyle = '#111'; c.lineWidth = 2.4 * u; c.setLineDash([2 * u, 7 * u]);
      if (x > r) { c.beginPath(); c.moveTo(W / 2, W / 2); c.lineTo(W / 2 + d * (x - r), W / 2); c.stroke(); }
      c.setLineDash([]);
      const p = W / 2 + d * x, q = p + d * r * 2.5;
      c.lineWidth = 4 * u; c.beginPath(); c.moveTo(p + d * r, W / 2); c.lineTo(q - d * 6 * u, W / 2); c.stroke();
      c.beginPath(); c.moveTo(q + d * 5 * u, W / 2); c.lineTo(q - d * 7 * u, W / 2 - 8 * u); c.lineTo(q - d * 7 * u, W / 2 + 8 * u); c.fill();
      c.beginPath(); c.arc(p, W / 2, r, 0, 7); c.fillStyle = '#1b1b1f'; c.fill(); c.lineWidth = 3 * u; c.strokeStyle = '#fff'; c.stroke();
    }
    tau.textContent = t.toFixed(1);
  };
  img.onload = () => player(el, 7, 1.4, draw); img.src = el.dataset.src;
});
// Adaptive SPH: real particle positions around one tracked particle.
document.querySelectorAll('.cake1.sph').forEach(async el => {
  const D = await (await fetch(el.dataset.src)).json(), HALF = .34, n = D.tau.length, c = el.querySelector('canvas').getContext('2d');
  const box = el.closest('section'), $ = s => box.querySelector(s), tau = el.closest('.fig1').querySelector('.tau span');
  el.dataset.len = .1 / (2 * HALF);
  const P = D.p.map(a => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i] / 1000, a[i + 1] / 1000]); return o; });
  // follow each particle to the next step, so the motion is smooth
  const next = P.map((A, k) => k === n - 1 ? A.map(() => -1) : A.map(p => { let m = .016, b = -1; P[k + 1].forEach((q, i) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < m) { m = d; b = i; } }); return b; }));
  const avg = a => a.map((_, k) => { const w = a.slice(Math.max(0, k - 2), k + 3); return w.reduce((x, y) => x + y) / w.length; }), LA = avg(D.n), LF = avg(D.fixed);
  const X = k => 36 + 296 * k / (n - 1), Y = v => 154 - v * 6.3, path = (a, s) => a.slice(0, Math.floor(s) + 1).map((v, k) => (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  const draw = f => {
    const W = c.canvas.width, u = W / 500, s = f * (n - 1), k = Math.floor(s), g = s - k, k2 = Math.min(n - 1, k + 1);
    const h = D.h2[k] + (D.h2[k2] - D.h2[k]) * g, h0 = D.h2[0], Z = W / (2 * HALF), px = v => W / 2 + v * Z, py = v => W / 2 - v * Z;
    c.clearRect(0, 0, W, W); c.lineJoin = 'round';
    c.beginPath(); c.arc(W / 2, W / 2, h * Z, 0, 7); c.fillStyle = '#ffd58a'; c.fill();
    const dot = (x, y, a) => {
      const d = Math.hypot(x, y), near = d < h + .002; c.globalAlpha = a;
      c.beginPath(); c.arc(px(x), py(y), (near ? 8 : 5) * u, 0, 7); c.fillStyle = near ? '#0070c0' : '#6b4027'; c.fill(); c.lineWidth = (near ? 2.4 : 1.4) * u; c.strokeStyle = '#111'; c.stroke();
    };
    const hit = new Set();
    P[k].forEach((p, i) => { const j = k2 === k ? -1 : next[k][i]; if (j < 0) dot(p[0], p[1], k2 === k ? 1 : 1 - g); else { const q = P[k2][j]; hit.add(j); dot(p[0] + (q[0] - p[0]) * g, p[1] + (q[1] - p[1]) * g, 1); } });
    if (k2 !== k) P[k2].forEach((q, j) => { if (!hit.has(j)) dot(q[0], q[1], g); });
    c.globalAlpha = 1;
    c.beginPath(); c.arc(W / 2, W / 2, h * Z, 0, 7); c.lineWidth = 9 * u; c.strokeStyle = '#111'; c.stroke(); c.lineWidth = 5 * u; c.strokeStyle = '#ff9d0a'; c.stroke();
    c.beginPath(); c.arc(W / 2, W / 2, h0 * Z, 0, 7); c.setLineDash([9 * u, 7 * u]); c.lineWidth = 3.6 * u; c.strokeStyle = '#1f4e79'; c.stroke(); c.setLineDash([]);
    c.beginPath(); c.arc(W / 2, W / 2, 11 * u, 0, 7); c.fillStyle = '#ff9d0a'; c.fill(); c.lineWidth = 3 * u; c.strokeStyle = '#111'; c.stroke();
    tau.textContent = (D.tau[k] + (D.tau[k2] - D.tau[k]) * g).toFixed(1);
    $('.ha').textContent = h.toFixed(3); $('.na').textContent = D.n[k]; $('.nf').textContent = D.fixed[k];
    $('.la').setAttribute('d', path(LA, s)); $('.lf').setAttribute('d', path(LF, s));
    for (const [q, v] of [['.da', LA[k]], ['.df', LF[k]]]) { $(q).setAttribute('cx', X(k)); $(q).setAttribute('cy', Y(v)); }
  };
  player(el, 11, 2.5, draw);
});

// The real-run figures show one CCAKE output step at a time, as saved, with no blending: 9 steps per second, like the O+O GIFs.
const RATE = 9, HOLD9 = 1.5, step = (f, n) => Math.min(n - 1, Math.floor(f * n));
// Source term from the real run: jet minus no jet, at midrapidity, with the jets where CCAKE put them.
document.querySelectorAll('.cake1.rjet').forEach(async el => {
  const D = await (await fetch(el.dataset.meta)).json(), N = +el.dataset.n, n = D.tau.length, HALF = D.half, img = new Image();
  const c = el.querySelector('canvas').getContext('2d'), tau = el.closest('.fig1').querySelector('.tau span');
  el.dataset.len = 1 / (2 * HALF);
  const put = (j, a, mode) => { c.globalAlpha = a; c.globalCompositeOperation = mode; c.drawImage(img, (j % 10) * N, Math.floor(j / 10) * N, N, N, 0, 0, c.canvas.width, c.canvas.width); };
  const draw = f => {
    const W = c.canvas.width, a = step(f, n), u = W / 540, Z = W / (2 * HALF);
    c.imageSmoothingQuality = 'high'; put(a, 1, 'copy');
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    D.jets[a].forEach((J, i) => {
      const [x, y, E] = J, S = D.jets[0][i];
      const px = W / 2 + x * Z, py = W / 2 - y * Z, sx = W / 2 + S[0] * Z, sy = W / 2 - S[1] * Z, d = i === 0 ? 1 : -1, r = 13 * u;
      c.lineCap = 'round'; c.strokeStyle = '#111'; c.fillStyle = '#111'; c.lineWidth = 2.4 * u; c.setLineDash([2 * u, 7 * u]);
      if (Math.abs(px - sx) > r) { c.beginPath(); c.moveTo(sx, sy); c.lineTo(px - d * r, py); c.stroke(); }
      c.setLineDash([]);
      const q = px + d * r * 2.4;
      c.lineWidth = 4 * u; c.beginPath(); c.moveTo(px + d * r, py); c.lineTo(q - d * 6 * u, py); c.stroke();
      c.beginPath(); c.moveTo(q + d * 5 * u, py); c.lineTo(q - d * 7 * u, py - 8 * u); c.lineTo(q - d * 7 * u, py + 8 * u); c.fill();
      c.beginPath(); c.arc(px, py, r, 0, 7); c.fillStyle = '#1b1b1f'; c.fill(); c.lineWidth = 3 * u; c.strokeStyle = '#fff'; c.stroke();
      c.font = `700 ${17 * u}px Archivo, Arial, sans-serif`; c.textAlign = 'center'; c.lineWidth = 5 * u; c.strokeStyle = '#fff'; c.fillStyle = '#111';
      const t = E.toFixed(0) + ' GeV'; c.strokeText(t, px, py - r - 9 * u); c.fillText(t, px, py - r - 9 * u);
    });
    tau.textContent = D.tau[a].toFixed(1);
  };
  img.onload = () => img.decode().catch(() => {}).then(() => player(el, n / RATE, HOLD9, draw)); img.src = el.dataset.src;
});
// Adaptive SPH from the real run: the whole Pb+Pb event, one particle at the center followed, and a magnifier on its neighbours.
document.querySelectorAll('.cake1.rsph').forEach(async el => {
  const [D, buf] = await Promise.all([fetch(el.dataset.src).then(r => r.json()), fetch(el.dataset.all).then(r => r.json()).then(j => Uint8Array.from(atob(j.b64), c => c.charCodeAt(0)).buffer)]);
  const n = D.tau.length, M = D.all, XY = new Int16Array(buf, 0, n * M * 2), FL = new Uint8Array(buf, n * M * 4, n * M);
  const ov = el.querySelector('.q canvas'), oc = ov.getContext('2d'), zm = el.querySelector('.loupe canvas'), zc = zm.getContext('2d');
  const lead = el.querySelector('.lead line'), box = el.closest('section'), $ = s => box.querySelector(s), tau = el.closest('.fig1').querySelector('.tau span');
  const HA = D.halfall, HZ = D.half;
  el.dataset.len = 5 / (2 * HA);
  const P = D.p.map((a, k) => { const m = new Map(); for (let i = 0; i < a.length; i += 2) m.set(D.i[k][i / 2], [a[i] / 1000, a[i + 1] / 1000]); return m; });
  const LA = D.n, LF = D.fixed;
  const T0 = D.tau[0], T1 = D.tau[n - 1], X = t => 36 + 296 * (t - T0) / (T1 - T0), Y = v => 154 - v * 1.24;
  $('.tend').textContent = T1.toFixed(1) + ' fm/c';
  const path = (a, k) => a.slice(0, k + 1).map((v, k) => (k ? 'L' : 'M') + X(D.tau[k]).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  new ResizeObserver(() => { const k = Math.min(devicePixelRatio || 1, 2); zm.width = zm.height = Math.max(1, Math.round(zm.clientWidth * k)); }).observe(zm);
  const draw = f => {
    const k = step(f, n), h = D.h2[k], [tx, ty] = D.track[k];
    // the whole event
    const W = ov.width, u = W / 500, Z = W / (2 * HA), px = v => W / 2 + v * Z, py = v => W / 2 - v * Z;
    oc.clearRect(0, 0, W, W);
    const o1 = k * M * 2, r = 1.9 * u;
    for (const fluid of [0, 1]) {
      oc.beginPath();
      for (let i = 0; i < M; i++) {
        if (!FL[k * M + i] !== !fluid) continue;
        const x = XY[o1 + 2 * i] / 1000, y = XY[o1 + 2 * i + 1] / 1000;
        oc.moveTo(px(x) + r, py(y)); oc.arc(px(x), py(y), r, 0, 7);
      }
      oc.fillStyle = fluid ? '#8a5a35' : '#c9c2b8'; oc.fill();
    }
    const cx = px(tx), cy = py(ty);
    oc.beginPath(); oc.arc(cx, cy, Math.max(h * Z, 3 * u), 0, 7); oc.lineWidth = 2.5 * u; oc.strokeStyle = '#111'; oc.stroke();
    oc.beginPath(); oc.arc(cx, cy, 5.5 * u, 0, 7); oc.fillStyle = '#ff9d0a'; oc.fill(); oc.lineWidth = 2.2 * u; oc.stroke();
    // the callout from the particle to the magnifier, in units of the figure
    const rb = el.getBoundingClientRect(), qb = ov.getBoundingClientRect(), lb = zm.getBoundingClientRect();
    if (rb.width && qb.width && lb.width) {
    const ax = (qb.left - rb.left + cx / W * qb.width) / rb.width * 100, ay = (qb.top - rb.top + cy / W * qb.height) / rb.height * 100;
    const bx = (lb.left - rb.left + lb.width / 2) / rb.width * 100, by = (lb.top - rb.top + lb.height / 2) / rb.height * 100, d = Math.hypot(bx - ax, by - ay), rr = lb.width / 2 / rb.width * 100 + 1.2;
    lead.setAttribute('x1', ax); lead.setAttribute('y1', ay); lead.setAttribute('x2', bx - (bx - ax) / d * rr); lead.setAttribute('y2', by - (by - ay) / d * rr);
    }
    // the magnifier: the same particle and its neighbours
    const V = zm.width, v = V / 300, ZZ = V / (2 * HZ), qx = a => V / 2 + a * ZZ, qy = a => V / 2 - a * ZZ;
    zc.clearRect(0, 0, V, V);
    zc.beginPath(); zc.arc(V / 2, V / 2, h * ZZ, 0, 7); zc.fillStyle = '#ffd58a'; zc.fill();
    const dot = (x, y, a) => { const near = Math.hypot(x, y) < h; zc.globalAlpha = a; zc.beginPath(); zc.arc(qx(x), qy(y), (near ? 5 : 3.4) * v, 0, 7); zc.fillStyle = near ? '#0070c0' : '#6b4027'; zc.fill(); zc.lineWidth = (near ? 1.6 : 1) * v; zc.strokeStyle = '#111'; zc.stroke(); };
    P[k].forEach(p => dot(p[0], p[1], 1));
    zc.globalAlpha = 1;
    zc.beginPath(); zc.arc(V / 2, V / 2, h * ZZ, 0, 7); zc.lineWidth = 6 * v; zc.strokeStyle = '#111'; zc.stroke(); zc.lineWidth = 3.4 * v; zc.strokeStyle = '#ff9d0a'; zc.stroke();
    zc.beginPath(); zc.arc(V / 2, V / 2, D.h2fixed * ZZ, 0, 7); zc.setLineDash([7 * v, 5 * v]); zc.lineWidth = 2.6 * v; zc.strokeStyle = '#1f4e79'; zc.stroke(); zc.setLineDash([]);
    zc.beginPath(); zc.arc(V / 2, V / 2, 7 * v, 0, 7); zc.fillStyle = '#ff9d0a'; zc.fill(); zc.lineWidth = 2.2 * v; zc.strokeStyle = '#111'; zc.stroke();
    tau.textContent = D.tau[k].toFixed(1);
    $('.ha').textContent = h.toFixed(2); $('.na').textContent = D.n[k]; $('.nf').textContent = D.fixed[k];
    $('.la').setAttribute('d', path(LA, k)); $('.lf').setAttribute('d', path(LF, k));
    for (const [q, val] of [['.da', LA[k]], ['.df', LF[k]]]) { $(q).setAttribute('cx', X(D.tau[k])); $(q).setAttribute('cy', Y(val)); }
  };
  player(el, n / RATE, HOLD9, draw);
});
// Diffusion: the same event without and with diffusion; drag the line to compare.
document.querySelectorAll('.cake1.rdiff').forEach(el => {
  const N = +el.dataset.n, taus = el.dataset.taus.split(',').map(Number), n = taus.length, A = new Image(), B = new Image();
  const cv = [el.querySelector('.ca'), el.querySelector('.cb')], cx = cv.map(c => c.getContext('2d')), tau = el.closest('.fig1').querySelector('.tau span'), q = el.querySelector('.q');
  const drag = el.querySelector('.drag'), setX = () => q.style.setProperty('--x', drag.value + '%');
  drag.addEventListener('input', setX); setX();
  el.dataset.len = 5 / (2 * +el.dataset.half);
  const put = (c, img, j, a, mode) => { c.globalAlpha = a; c.globalCompositeOperation = mode; c.drawImage(img, (j % 10) * N, Math.floor(j / 10) * N, N, N, 0, 0, c.canvas.width, c.canvas.width); };
  const draw = f => {
    const a = step(f, n);
    cx.forEach((c, i) => { c.imageSmoothingQuality = 'high'; put(c, i ? B : A, a, 1, 'copy'); });
    tau.textContent = taus[a].toFixed(1);
  };
  let left = 2; const go = () => { if (--left) return; new ResizeObserver(() => { const k = Math.min(devicePixelRatio || 1, 2); cv[1].width = cv[1].height = Math.max(1, Math.round(cv[1].clientWidth * k)); }).observe(cv[1]); player(el, n / RATE, HOLD9, draw); };
  A.onload = () => A.decode().catch(() => {}).then(go); B.onload = () => B.decode().catch(() => {}).then(go); A.src = el.dataset.a; B.src = el.dataset.b;
});
// Equation of state: SPH particles of the same event in the T and muB plane, lattice QCD and holography.
document.querySelectorAll('.eosplot').forEach(async el => {
  const D = await (await fetch(el.dataset.src)).json(), n = D.tau.length, c = el.querySelector('canvas').getContext('2d');
  const fig = el.closest('.fig1'), tau = fig.querySelector('.tau span'), bar = fig.querySelector('.track i'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MU = [0, 1000], TT = [130, 300], SETS = [['lat', '#0070c0'], ['holo', '#ff9d0a']];
  // a particle stops where it reaches the particlization temperature
  const stop = {}; for (const [k] of SETS) { const m = D[k][0].length / 2; stop[k] = Array.from({ length: m }, (_, i) => { for (let f = 0; f < n; f++) if (D[k][f][2 * i + 1] < 150) return f; return n; }); }
  const size = () => { const r = Math.min(devicePixelRatio || 1, 2); c.canvas.width = Math.round(el.clientWidth * r); c.canvas.height = Math.round(el.clientHeight * r); };
  const draw = f => {
    const W = c.canvas.width, H = c.canvas.height, u = W / 600, L = 64 * u, R = W - 18 * u, T = 18 * u, Bm = H - 52 * u;
    const X = v => L + (v - MU[0]) / (MU[1] - MU[0]) * (R - L), Y = v => Bm - (v - TT[0]) / (TT[1] - TT[0]) * (Bm - T);
    c.clearRect(0, 0, W, H); c.font = `${15 * u}px "IBM Plex Sans", Arial, sans-serif`; c.fillStyle = '#333'; c.strokeStyle = '#ddd'; c.lineWidth = 1.2 * u;
    for (let v = 150; v <= 300; v += 50) { c.beginPath(); c.moveTo(L, Y(v)); c.lineTo(R, Y(v)); c.stroke(); c.textAlign = 'right'; c.fillText(v, L - 8 * u, Y(v) + 5 * u); }
    for (let v = 0; v <= 1000; v += 250) { c.textAlign = 'center'; c.fillText(v, X(v), Bm + 22 * u); }
    c.fillText('μB (MeV)', (L + R) / 2, H - 8 * u); c.save(); c.translate(16 * u, (T + Bm) / 2); c.rotate(-Math.PI / 2); c.fillText('T (MeV)', 0, 0); c.restore();
    c.strokeStyle = '#111'; c.lineWidth = 2.5 * u; c.beginPath(); c.moveTo(L, T); c.lineTo(L, Bm); c.lineTo(R, Bm); c.stroke();
    c.setLineDash([8 * u, 6 * u]); c.beginPath(); c.moveTo(L, Y(150)); c.lineTo(R, Y(150)); c.stroke(); c.setLineDash([]);
    const s = f * (n - 1), a = Math.floor(s), b = Math.min(n - 1, a + 1), g = s - a;
    for (const [k, col] of SETS) {
      const A = D[k][a], B = D[k][b], m = A.length / 2;
      for (let i = 0; i < m; i++) {
        const st = stop[k][i]; let mu, t, done = false;
        if (a >= st) { const z = Math.max(0, st - 1); mu = D[k][z][2 * i]; t = Math.max(150, D[k][z][2 * i + 1]); done = true; }
        else if (b >= st) { mu = A[2 * i]; t = A[2 * i + 1]; }
        else { mu = A[2 * i] + (B[2 * i] - A[2 * i]) * g; t = A[2 * i + 1] + (B[2 * i + 1] - A[2 * i + 1]) * g; }
        c.globalAlpha = done ? .28 : .9; c.beginPath(); c.arc(X(mu), Y(t), 4.6 * u, 0, 7); c.fillStyle = col; c.fill(); c.lineWidth = 1.2 * u; c.strokeStyle = '#111'; c.stroke();
      }
    }
    c.globalAlpha = 1; tau.textContent = (D.tau[a] + (D.tau[b] - D.tau[a]) * g).toFixed(1); bar.style.width = 100 * f + '%';
  };
  const run = 13, hold = 2.2; let clock = still ? run * .5 : 0, last = null, seen = false, raf = 0;
  const show = () => { const t = clock % (run + hold); draw(Math.min(1, t / run)); };
  const tick = m => { if (last !== null) clock += Math.min(60, m - last) / 1000; last = m; show(); raf = seen ? requestAnimationFrame(tick) : 0; };
  new ResizeObserver(() => { size(); show(); }).observe(el);
  if (!still) new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) { last = null; raf = requestAnimationFrame(tick); } }).observe(el);
});

document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const t = document.getElementById(b.dataset.copy).textContent;
  try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Press Cmd+C'; getSelection().selectAllChildren(document.getElementById(b.dataset.copy)); }
  setTimeout(() => b.textContent = 'Copy', 1800);
}));
