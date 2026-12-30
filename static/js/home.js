// The front page in motion. Without this script, or with motion off, the page is a plain, complete document.
(() => {
  const root = document.documentElement, $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const moving = () => root.classList.contains('moving');
  const hero = $('.hero'), ride = $('.ride'), stage = $('.stage'), finale = $('.finale'), online = $('.online');
  const seen = new Set();

  // Motion switch
  const button = $('.motion');
  const label = () => { button.title = moving() ? button.dataset.pause : button.dataset.play; button.setAttribute('aria-label', button.title); };
  button.hidden = false; label();
  button.addEventListener('click', () => {
    root.classList.toggle('moving');
    try { localStorage.motion = moving() ? 'on' : 'off'; } catch { /* private mode */ }
    label(); films(); if (moving()) start();
  });

  // Clips only play while they can be seen
  const clips = $$('.clip');
  const films = () => clips.forEach((v) => {
    const hidden = moving() && v.closest('.stop') && !v.closest('.stop').classList.contains('on');
    if (moving() && seen.has(v) && !hidden) v.play().catch(() => {}); else v.pause();
  });
  const eye = new IntersectionObserver((list) => {
    for (const e of list) {
      if (e.isIntersecting) { seen.add(e.target); e.target.classList.add('seen'); } else seen.delete(e.target);
    }
    films();
  }, { threshold: 0.15 });
  [hero, ride, finale, online, ...clips, ...$$('.show')].forEach((e) => eye.observe(e));

  // Garage
  const bikes = $$('.model'), picks = $$('.pick button');
  let bike = 0;
  picks.forEach((b, i) => b.addEventListener('click', () => {
    if (i === bike) return;
    bikes.forEach((f, k) => { f.classList.toggle('on', k === i); f.classList.toggle('gone', k === bike); });
    picks.forEach((x, k) => x.setAttribute('aria-pressed', k === i));
    bike = i;
  }));

  // The ride
  const stops = $$('.stop'), crews = $$('.crew'), rider = $('.rider'), wheels = $$('.wheel'), strips = $$('.strip'), dash = $('.dash');
  const hud = { bar: $('.bar i'), dist: $('.dist b'), fare: $('.fare b'), seats: $('.seats b'), times: $('.seats em') };
  const BOARD = [0.07, 0.29, 0.53, 0.77], FARES = [0, 1100, 3200, 5900, 11500];
  let aboard = 0, stop = 0, way = 0, fare = 0, shown = -1, lastY = scrollY, speed = 0;

  const board = (n) => {
    crews.forEach((c, i) => c.classList.toggle('on', i === n));
    hud.seats.textContent = n; hud.times.textContent = '×' + Math.max(1, n);
    if (n > aboard) { rider.classList.remove('hop'); void rider.offsetWidth; rider.classList.add('hop'); }
    aboard = n;
  };
  const goTo = (i) => {
    stops.forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('past', k < i); });
    stage.dataset.stop = i; stop = i; films();
  };

  // Rain and confetti
  const sheet = (canvas) => {
    const c = canvas.getContext('2d'); let w = 0, h = 0;
    new ResizeObserver(() => { w = canvas.width = canvas.clientWidth; h = canvas.height = canvas.clientHeight; }).observe(canvas);
    return { c, size: () => [w, h] };
  };
  const rain = sheet($('.rain')), drops = Array.from({ length: 130 }, () => ({ x: Math.random(), y: Math.random(), z: 0.35 + Math.random() * 0.65 }));
  const drawRain = (dt) => {
    const [w, h] = rain.size(), c = rain.c; c.clearRect(0, 0, w, h); c.strokeStyle = '#cfe6ff'; c.lineWidth = 1;
    for (const d of drops) {
      d.y += dt * d.z * 1.5; d.x -= dt * d.z * 0.1;
      if (d.y > 1.05) { d.y = -0.05; d.x = Math.random() * 1.1; }
      c.globalAlpha = d.z * 0.3; c.beginPath(); c.moveTo(d.x * w, d.y * h); c.lineTo(d.x * w - d.z * 3, d.y * h + d.z * 26); c.stroke();
    }
  };
  const party = sheet($('.confetti')), COLORS = ['#ffd640', '#ff5cab', '#5fe6fb', '#8f6bff', '#ffffff'];
  let paper = [], thrown = false;
  const throwPaper = () => {
    const [w, h] = party.size();
    paper = Array.from({ length: w < 700 ? 90 : 170 }, (_, i) => {
      const left = i % 2, a = (left ? -1.15 : -2) + (Math.random() - 0.5) * 0.7, v = h * (0.7 + Math.random() * 0.8);
      return { x: left ? 0 : w, y: h * 0.75, u: Math.cos(a) * v * 0.9, v: Math.sin(a) * v, r: Math.random() * 6, s: 4 + Math.random() * 6, t: 2 + Math.random() * 7, k: COLORS[i % 5] };
    });
  };
  const drawPaper = (dt) => {
    const [w, h] = party.size(), c = party.c; c.clearRect(0, 0, w, h);
    paper = paper.filter((p) => p.y < h + 20);
    for (const p of paper) {
      p.u *= 1 - 1.3 * dt; p.v += (h * 0.55 - p.v * 1.5) * dt; p.x += (p.u + Math.sin(p.r) * 24) * dt; p.y += p.v * dt; p.r += p.t * dt;
      c.save(); c.translate(p.x, p.y); c.rotate(p.r * 0.6); c.scale(1, Math.cos(p.r)); c.fillStyle = p.k; c.fillRect(-p.s, -p.s / 2, p.s * 2, p.s); c.restore();
    }
  };

  // Pointer, for depth in the first picture
  let px = 0, py = 0, mx = 0, my = 0;
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });

  let last = 0, running = false;
  const frame = (now) => {
    if (!moving()) { running = false; return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    const vh = innerHeight, y = scrollY;
    speed += ((y - lastY) / dt - speed) * Math.min(1, dt * 6); lastY = y;

    if (seen.has(hero)) {
      mx += (px - mx) * dt * 4; my += (py - my) * dt * 4;
      hero.style.setProperty('--mx', mx.toFixed(4)); hero.style.setProperty('--my', my.toFixed(4));
      hero.style.setProperty('--out', clamp(y / vh).toFixed(4));
      drawRain(dt);
    }
    if (seen.has(ride)) {
      const box = ride.getBoundingClientRect(), p = clamp(-box.top / (box.height - vh));
      way += (260 + clamp(speed, -500, 2600) * 0.55) * dt;
      const tile = strips[0].offsetHeight * strips[0].dataset.ratio || 2000, x = ((way % tile) + tile) % tile;
      strips.forEach((s) => { s.style.transform = `translate3d(${-x}px,0,0)${s.classList.contains('mirror') ? ' scaleY(-1)' : ''}`; });
      const q = 320, fast = way * 1.35; dash.style.transform = `translate3d(${-(((fast % q) + q) % q)}px,0,0)`;
      const turn = fast / (wheels[0].offsetWidth / 2 || 80); wheels.forEach((w) => { w.style.transform = `rotate(${turn}rad)`; });
      rider.style.setProperty('--push', clamp(speed / 2600, -0.4, 1).toFixed(3));
      const n = BOARD.filter((b) => p >= b).length; if (n !== aboard) board(n);
      const i = Math.min(stops.length - 1, Math.floor(p * stops.length)); if (i !== stop) goTo(i);
      fare += (FARES[n] - fare) * Math.min(1, dt * 5);
      const f = Math.round(fare / 100) * 100; if (f !== shown) { shown = f; hud.fare.textContent = f.toLocaleString('en'); }
      hud.dist.textContent = Math.round(700 * (1 - p)); hud.bar.style.transform = `scaleX(${p})`;
    }
    if (seen.has(finale)) {
      const b = finale.getBoundingClientRect(); finale.style.setProperty('--in', clamp(1 - b.top / vh).toFixed(4)); finale.style.setProperty('--move', clamp((vh - b.top) / (vh + b.height)).toFixed(4));
      if (!thrown && b.top < vh * 0.45) { thrown = true; throwPaper(); }
      drawPaper(dt);
    } else thrown = false;
    if (seen.has(online)) { const b = online.getBoundingClientRect(); online.style.setProperty('--move', (clamp((vh - b.top) / (vh + b.height)) - 0.5).toFixed(4)); }
    requestAnimationFrame(frame);
  };
  const start = () => { if (!running) { running = true; last = 0; lastY = scrollY; requestAnimationFrame(frame); } };
  goTo(0); start();
})();
