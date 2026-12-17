/* Estudio Norte · motor del scroll en capas
   Todo lo que se mueve es una función pura del scroll: si volvés para atrás, se deshace igual. */
(() => {
  'use strict';

  // ===== Datos de contacto: completalos acá =====
  const CONTACTO = {
    whatsapp: '',   // solo números, con código de país
    instagram: '',  // usuario sin @
    direccion: '',  // aparece en el pie. Vacío = "Turnos con cita previa"
  };

  // ===== Modos =====
  const qs = new URLSearchParams(location.search);
  const SHOT = qs.get('screenshot') === '1';
  // Decisión del estudio: las animaciones se muestran a todos, aunque el sistema pida menos movimiento.
  // Cada visitante las puede apagar con el botoncito del encabezado (queda guardado en su navegador).
  // ?reducedMotion=1 fuerza la versión quieta y ?reducedMotion=0 la animada.
  const MOTION_KEY = 'landing-animaciones';
  const store = {
    get() { try { return localStorage.getItem(MOTION_KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(MOTION_KEY, v); } catch (e) { /* modo privado: no se guarda */ } },
  };
  const qsRM = qs.get('reducedMotion');
  let RM = qsRM === '1' || (qsRM !== '0' && store.get() === 'off');
  const COARSE = matchMedia('(pointer: coarse)').matches;
  const CAN_POINT = !COARSE && !SHOT; // el parallax de puntero además se apaga con RM
  const root = document.documentElement;
  root.classList.toggle('rm', RM);
  root.classList.toggle('shot', SHOT);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  // ===== Línea de tiempo (en "pantallas" de scroll) =====
  const L = 14.2;
  const MARKS = { inicio: 0, estudio: 2.9, diseno: 4.9, tecnica: 7.0, trabajos: 8.45, agenda: 11.4, contacto: 13.7 };

  // ===== Utilidades =====
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const inOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out3 = (t) => 1 - Math.pow(1 - t, 3);
  const lin = (t) => t;
  const k = (u, a, b, f = inOut) => f(clamp((u - a) / (b - a)));

  let vh = innerHeight || 800;
  let vw = innerWidth || 1280;
  let u = 0;
  let mx = 0, my = 0, tx = 0, ty = 0;

  const el = (id) => document.getElementById(id);
  const S = {
    s1: el('s1'), s2: el('s2'), s3: el('s3'), s4: el('s4'), gal: el('gal'), s5: el('s5'), s6: el('s6'), cur: el('cur'),
  };
  const E = {
    s1bg: el('s1-bg'), s1glow: el('s1-glow'), s1near: el('s1-near'), hero: el('hero'),
    s2bg: el('s2-bg'), s2mid: el('s2-mid'), s2near: el('s2-near'), s2copy: el('s2-copy'),
    s3bg: el('s3-bg'), s3near: el('s3-near'), s3copy: el('s3-copy'),
    s4bg: el('s4-bg'), s4near: el('s4-near'), s4copy: el('s4-copy'),
    strip: el('strip'),
    s5bg: el('s5-bg'), s5near: el('s5-near'), s5copy: el('s5-copy'),
    s6bg: el('s6-bg'), s6near: el('s6-near'), s6copy: el('s6-copy'), foot: el('foot'),
    curL: el('cur-l'), curR: el('cur-r'), curLine: el('cur-line'),
    topbar: el('topbar'), progress: el('progress'), track: el('track'),
  };
  const cards = [...document.querySelectorAll('.card')];
  const cardImgs = cards.map((c) => c.querySelector('img'));

  // Escribe un estilo solo si cambió: cuando una capa ya llegó a su tope no se le vuelve a tocar
  // el estilo en cada cuadro, y el navegador se ahorra recalcular
  let memo = new Map();
  function put(node, prop, value) {
    let m = memo.get(node);
    if (!m) { m = {}; memo.set(node, m); }
    if (m[prop] === value) return;
    m[prop] = value;
    node.style[prop] = value;
  }

  // Activa solo las escenas que están en su ventana de tiempo
  const on = (node, visible) => {
    if (node._on === visible) return;
    node._on = visible;
    node.classList.toggle('off', !visible);
  };

  // Transformación de una capa: x, y en % de la capa, escala, rotación, y profundidad para el puntero
  function T(node, x = 0, y = 0, s = 1, r = 0, d = 0) {
    if (RM) { put(node, 'transform', 'none'); return; }
    const px = (mx * d).toFixed(2), py = (my * d).toFixed(2);
    put(node, 'transform',
      `translate3d(calc(${x.toFixed(3)}% + ${px}px), calc(${y.toFixed(3)}% + ${py}px), 0) ` +
      `scale(${s.toFixed(4)}) rotate(${r.toFixed(3)}deg)`);
  }

  // Texto: entra subiendo, sale subiendo
  function copy(node, a, b, c, d) {
    const i = k(u, a, b, out3);
    const o = c === undefined ? 0 : k(u, c, d, inOut);
    const alpha = Math.min(i, 1 - o);
    put(node, 'opacity', alpha.toFixed(3));
    put(node, 'visibility', alpha < 0.005 ? 'hidden' : 'visible');
    put(node, 'transform', RM ? 'none' : `translate3d(0, ${((1 - i) * 48 - o * 40).toFixed(1)}px, 0)`);
  }

  // Revelado de una escena: con recorte (clip-path) o, en movimiento reducido, con fundido
  function reveal(node, t, clipFn) {
    if (RM) { put(node, 'clipPath', 'none'); put(node, 'opacity', t.toFixed(3)); return; }
    put(node, 'opacity', '1');
    put(node, 'clipPath', t >= 1 ? 'none' : clipFn(t));
  }

  // ===== Carga escalonada de imágenes =====
  // Al abrir solo baja la portada. El resto se pide en el orden del recorrido, en segundo plano,
  // y si alguien baja rápido, la escena que viene se adelanta en la fila.
  const GROUPS = [
    { at: 0.9,  nodes: [S.s2] },
    { at: 2.9,  nodes: [S.s3] },
    { at: 4.9,  nodes: [S.s4] },
    { at: 6.9,  nodes: [S.gal] },
    { at: 9.4,  nodes: [S.s5] },
    { at: 11.4, nodes: [S.s6] },
    { at: 99,   nodes: [el('reserva')] },
  ];
  function loadImg(img) {
    const src = img.dataset.src;
    if (!src) return Promise.resolve();
    delete img.dataset.src;
    img.src = src;
    // decode() prepara la imagen fuera del scroll, así no traba cuando aparece
    return (img.decode ? img.decode() : Promise.resolve()).catch(() => {});
  }
  function loadGroup(g) {
    if (g.done) return g.done;
    const imgs = g.nodes.flatMap((n) => [...n.querySelectorAll('img[data-src]')]);
    g.done = Promise.all(imgs.map(loadImg));
    return g.done;
  }
  let nextNeeded = 0;
  function loadAhead() {
    while (nextNeeded < GROUPS.length && u >= GROUPS[nextNeeded].at) loadGroup(GROUPS[nextNeeded++]);
  }
  async function loadAll() {
    for (const g of GROUPS) await loadGroup(g);
  }

  // ===== Medidas =====
  let stripShift = 0;
  let curTravel = 0;
  const CUR_SRC = 'imagenes/landing/t1-cortinas.webp';
  // Arma cada cortina con los paños necesarios para cubrir un poco más de media pantalla
  function buildCurtain(panel, frac) {
    const imgW = 1.07 * vh * 16 / 9;
    // Topes: con un alto de 0 (pasa un instante al cambiar a modo celular en el inspector)
    // la cuenta daba infinitos paños y la página se colgaba
    const cw = Math.max(40, Math.round(imgW * frac));
    const n = Math.min(14, Math.ceil((0.56 * vw) / cw) + 1);
    if (panel.dataset.n !== String(n) || panel.dataset.cw !== String(cw)) {
      panel.innerHTML = '';
      for (let i = 0; i < n; i++) {
        const box = document.createElement('div');
        box.className = (n - 1 - i) % 2 ? 'cbox m' : 'cbox'; // el paño del centro siempre al derecho
        box.style.width = `${cw}px`;
        const img = document.createElement('img');
        img.src = CUR_SRC;
        img.alt = '';
        box.appendChild(img);
        panel.appendChild(box);
      }
      panel.dataset.n = n;
      panel.dataset.cw = cw;
    }
    // Cerrada: el borde interior queda pasando apenas el centro
    const offset = 0.53 * vw - n * cw;
    if (panel === E.curL) panel.style.left = `${offset}px`;
    else panel.style.right = `${offset}px`;
  }
  let cardCenters = [];
  function measure() {
    // Tamaños de transición (0 o casi 0) se ignoran: se queda con la última medida buena
    if (innerWidth < 120 || innerHeight < 120) return false;
    vw = innerWidth;
    vh = innerHeight;
    E.track.style.height = `${Math.round((L + 1) * vh)}px`;
    stripShift = -1;
    buildCurtain(E.curL, 0.257);
    buildCurtain(E.curR, 0.25);
    curTravel = 0.53 * vw + 80;
    ambient.resize();
  }

  // ===== Render =====
  function render() {
    // Escena 1: la calle. La cámara avanza hacia la puerta, las flores pasan de largo.
    on(S.s1, u < 1.75);
    if (u < 1.75) {
      const t = k(u, 0, 1.6, lin);
      T(E.s1bg, 0, lerp(0, -2.5, t), lerp(1, 1.17, k(u, 0, 1.6, (x) => x * (2 - x))), 0, 6);
      put(E.s1glow, 'transform', E.s1bg.style.transform); // el resplandor viaja pegado al fondo
      const tn = k(u, 0, 1.3, (x) => x * x);
      T(E.s1near, 0, lerp(0, 20, tn), lerp(1, 1.28, tn), 0, 24);
      const ho = k(u, 0.12, 0.8, inOut);
      put(E.hero, 'opacity', (1 - ho).toFixed(3));
      put(E.hero, 'transform', RM ? 'none' : `translate3d(${(mx * 10).toFixed(1)}px, ${(-ho * vh * 0.16 + my * 6).toFixed(1)}px, 0) scale(${(1 + ho * 0.06).toFixed(3)})`);
      put(E.hero, 'visibility', ho > 0.995 ? 'hidden' : 'visible');
    }

    // Cortinas: se cierran, se lee una línea, se abren ya dentro del estudio
    const curOn = !RM && u > 0.95 && u < 2.45;
    on(S.cur, curOn);
    if (curOn) {
      const close = k(u, 1.0, 1.56);
      const open = k(u, 1.84, 2.4);
      const off = (1 - close) + open;
      put(E.curL, 'transform', `translate3d(${(-off * curTravel).toFixed(1)}px, 0, 0)`);
      put(E.curR, 'transform', `translate3d(${(off * curTravel).toFixed(1)}px, 0, 0)`);
      const lo = Math.min(k(u, 1.48, 1.62), 1 - k(u, 1.76, 1.88));
      put(E.curLine, 'opacity', lo.toFixed(3));
      put(E.curLine, 'transform', `translate3d(0, ${((1 - lo) * 12).toFixed(1)}px, 0)`);
    }

    // Escena 2: el estudio
    on(S.s2, u > (RM ? 1.35 : 1.66) && u < 4.3);
    if (u > 1.35 && u < 4.3) {
      if (RM) put(S.s2, 'opacity', k(u, 1.4, 1.8, lin).toFixed(3));
      const t = k(u, 1.7, 4.25, lin);
      T(E.s2bg, lerp(-2, 2, t), 0, lerp(1.12, 1.0, k(u, 1.7, 4.0, out3)), 0, 6);
      T(E.s2mid, lerp(3, -2, t), lerp(14, -3, k(u, 1.75, 4.2, out3)), lerp(1, 1.04, t), 0, 14);
      T(E.s2near, lerp(-5, 3, t), lerp(-24, 5, k(u, 1.75, 4.1, out3)), 1, lerp(-7, 3, t), 26);
      copy(E.s2copy, 2.2, 2.6, 3.65, 3.95);
    }

    // Escena 3: el diseño. Entra desde abajo como una hoja que se desliza.
    on(S.s3, u > 3.55 && u < 6.3);
    if (u > 3.55 && u < 6.3) {
      reveal(S.s3, k(u, 3.6, 4.25), (t) => `inset(${((1 - t) * 100).toFixed(2)}% 0 0 0)`);
      const t = k(u, 3.6, 6.25, lin);
      T(E.s3bg, 0, lerp(3, -3, t), lerp(1.16, 1.04, t), lerp(-2.5, 0.6, t), 6);
      T(E.s3near, lerp(-9, 3, t), lerp(20, -6, k(u, 3.6, 6.1, out3)), lerp(1.06, 1, t), lerp(-5, 3, t), 28);
      copy(E.s3copy, 4.2, 4.6, 5.55, 5.85);
    }

    // Escena 4: la máquina. Entra con un iris desde los vasitos de tinta.
    on(S.s4, u > 5.55 && u < 8.35);
    if (u > 5.55 && u < 8.35) {
      reveal(S.s4, k(u, 5.6, 6.3), (t) => `circle(${(t * 130).toFixed(2)}% at 62% 68%)`);
      const t = k(u, 5.6, 8.3, lin);
      T(E.s4bg, 0, lerp(0, -3, t), lerp(1.28, 1.04, k(u, 5.6, 8.0, out3)), 0, 6);
      const tm = k(u, 5.8, 8.3, out3);
      T(E.s4near, lerp(30, -5, tm), lerp(26, -4, tm), lerp(1.08, 1, tm), lerp(12, -3, tm), 24);
      copy(E.s4copy, 6.3, 6.7, 7.55, 7.85);
    }

    // Galería: sube como un panel y los trabajos corren de lado
    on(S.gal, u > 7.55 && u < 10.9);
    if (u > 7.55 && u < 10.9) {
      const up = k(u, 7.6, 8.35);
      if (RM) { put(S.gal, 'opacity', up.toFixed(3)); put(S.gal, 'transform', 'none'); }
      else put(S.gal, 'transform', `translate3d(0, ${((1 - up) * 100).toFixed(3)}%, 0)`);
      if (!RM) {
        // La tira y las tarjetas se miden una sola vez, recién cuando la galería está visible
        // (oculta mide 0). Antes se medían en cada cuadro y eso obligaba a recalcular el diseño.
        if (stripShift < 0) {
          stripShift = Math.max(0, E.strip.scrollWidth - vw);
          cardCenters = cards.map((c) => c.offsetLeft + c.offsetWidth / 2);
        }
        const x = -k(u, 8.35, 10.25, lin) * stripShift;
        put(E.strip, 'transform', `translate3d(${x.toFixed(1)}px, ${((1 - up) * 8).toFixed(2)}dvh, 0)`);
        for (let i = 0; i < cards.length; i++) {
          const n = clamp((cardCenters[i] + x - vw / 2) / vw, -1.2, 1.2);
          put(cardImgs[i], 'transform', `translate3d(${(-n * 7).toFixed(2)}%, 0, 0)`);
          put(cards[i], 'transform', `translate3d(0, ${(n * (i % 2 ? -3 : 3)).toFixed(2)}dvh, 0)`);
        }
      }
    }

    // Agenda: el escritorio entra barriendo desde la derecha
    on(S.s5, u > 10.1 && u < 13.0);
    if (u > 10.1 && u < 13.0) {
      reveal(S.s5, k(u, 10.15, 10.85), (t) => `inset(0 0 0 ${((1 - t) * 100).toFixed(2)}%)`);
      const t = k(u, 10.15, 12.95, lin);
      T(E.s5bg, lerp(3, -2, t), 0, lerp(1.12, 1.0, k(u, 10.15, 12.6, out3)), 0, 6);
      const tn = k(u, 10.3, 12.4, out3);
      T(E.s5near, lerp(-6, 1, tn), lerp(30, -2, tn), lerp(1.06, 1, tn), lerp(4, -1, tn), 26);
      copy(E.s5copy, 10.9, 11.3, 12.15, 12.45);
    }

    // Final: la puerta se abre en círculo y la cámara retrocede hasta ver el marco
    on(S.s6, u > 12.15);
    if (u > 12.15) {
      reveal(S.s6, k(u, 12.2, 12.95), (t) => `circle(${(t * 120).toFixed(2)}% at 50% 48%)`);
      const t = k(u, 12.2, 13.9, out3);
      T(E.s6bg, 0, lerp(2, 0, t), lerp(1.22, 1.0, t), 0, 6);
      T(E.s6near, 0, 0, lerp(1.6, 1.0, t), 0, 22);
      copy(E.s6copy, 13.05, 13.5);
      put(E.foot, 'opacity', k(u, 13.3, 13.7, lin).toFixed(3));
    }

    // Encabezado y barra de progreso
    const show = u > 0.25;
    if (E.topbar._show !== show) { E.topbar._show = show; E.topbar.classList.toggle('show', show); }
    put(E.progress, 'transform', `scaleX(${clamp(u / L).toFixed(4)})`);
    loadAhead();
    ambient.wake();
  }

  // ===== Partículas ambientales =====
  // Llovizna en la calle, polvo dorado en la luz de los interiores y un poco de bruma fría al final.
  // Corren solas (sin scroll ni mouse) y se apagan cuando no hay nada que dibujar.
  const ambient = (() => {
    const cv = el('ambient');
    // Con las animaciones apagadas (RM) el canvas queda limpio y el bucle no arranca
    if (SHOT || !cv.getContext) return { wake() {}, resize() {} };
    const ctx = cv.getContext('2d');
    const rnd = (a, b) => a + Math.random() * (b - a);
    const rain = [], dust = [];
    const RAIN_LEVELS = 4, DUST_LEVELS = 6;
    const rainPaths = [], dustPaths = [];
    let W = 0, H = 0, running = false, last = 0;

    function seedRain(d, top) {
      d.x = rnd(-0.05, 1.15) * W;
      d.y = top ? rnd(-80, -10) : rnd(0, H);
      d.len = rnd(10, 24);
      d.v = rnd(900, 1400);
      d.a = rnd(0.07, 0.18);
    }
    function seedDust(p, anywhere) {
      p.x = rnd(0, W);
      p.y = anywhere ? rnd(0, H) : H + rnd(5, 40);
      p.r = rnd(0.6, 1.9);
      p.vx = rnd(-6, 6);
      p.vy = rnd(-15, -4);
      p.ph = rnd(0, 6.28);
      p.tw = rnd(0.6, 1.6);
      p.a = rnd(0.18, 0.5);
    }
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      // Si el tamaño no cambió no se rearma nada (evita que las partículas "salten")
      if (cv.clientWidth === W && cv.clientHeight === H && W) { wake(); return; }
      W = cv.clientWidth;
      H = cv.clientHeight;
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const nRain = vw < 760 ? 32 : 64;
      const nDust = vw < 760 ? 26 : 48;
      rain.length = 0; dust.length = 0;
      for (let i = 0; i < nRain; i++) { const d = {}; seedRain(d, false); rain.push(d); }
      for (let i = 0; i < nDust; i++) { const p = {}; seedDust(p, true); dust.push(p); }
      wake();
    }
    const levels = () => ({
      r: 1 - k(u, 0.9, 1.35, lin),
      d: Math.max(k(u, 2.0, 2.5, lin) * (1 - k(u, 7.45, 7.9, lin)), k(u, 10.7, 11.1, lin) * (1 - k(u, 12.3, 12.7, lin))),
      f: k(u, 12.9, 13.5, lin) * 0.7,
    });
    function tick(now) {
      if (RM) { ctx.clearRect(0, 0, W, H); running = false; return; }
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      const lv = levels();
      ctx.clearRect(0, 0, W, H);

      // Se dibuja agrupado por nivel de transparencia: unos pocos trazos por cuadro
      // en lugar de uno por gota o por mota
      if (lv.r > 0.01) {
        ctx.lineWidth = 1;
        ctx.lineCap = 'round';
        for (let b = 0; b < RAIN_LEVELS; b++) rainPaths[b] = new Path2D();
        for (const d of rain) {
          d.y += d.v * dt;
          d.x -= d.v * dt * 0.12;
          if (d.y - d.len > H) seedRain(d, true);
          const b = Math.min(RAIN_LEVELS - 1, Math.floor(((d.a - 0.07) / 0.11) * RAIN_LEVELS));
          rainPaths[b].moveTo(d.x, d.y);
          rainPaths[b].lineTo(d.x + d.len * 0.12, d.y - d.len);
        }
        for (let b = 0; b < RAIN_LEVELS; b++) {
          const a = 0.07 + ((b + 0.5) / RAIN_LEVELS) * 0.11;
          ctx.strokeStyle = `rgba(214,200,180,${(a * lv.r).toFixed(3)})`;
          ctx.stroke(rainPaths[b]);
        }
      }

      const pA = Math.max(lv.d, lv.f);
      if (pA > 0.01) {
        const col = lv.d >= lv.f ? '238,198,132' : '205,218,232';
        const maxA = 0.5 * pA;
        for (let b = 0; b < DUST_LEVELS; b++) dustPaths[b] = new Path2D();
        for (const p of dust) {
          p.ph += dt * p.tw;
          p.x += (p.vx + Math.sin(p.ph) * 5) * dt;
          p.y += p.vy * dt;
          if (p.y < -10 || p.x < -10 || p.x > W + 10) seedDust(p, false);
          const a = p.a * pA * (0.55 + 0.45 * Math.sin(p.ph * 1.7));
          const b = Math.min(DUST_LEVELS - 1, Math.floor((a / maxA) * DUST_LEVELS));
          if (b < 0) continue;
          dustPaths[b].moveTo(p.x + p.r, p.y);
          dustPaths[b].arc(p.x, p.y, p.r, 0, 6.2832);
        }
        for (let b = 0; b < DUST_LEVELS; b++) {
          ctx.fillStyle = `rgba(${col},${(((b + 0.5) / DUST_LEVELS) * maxA).toFixed(3)})`;
          ctx.fill(dustPaths[b]);
        }
      }

      if (lv.r > 0.01 || pA > 0.01) requestAnimationFrame(tick);
      else running = false;
    }
    function wake() {
      if (running || !W || RM) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(tick);
    }
    return { wake, resize };
  })();

  // ===== Bucle =====
  let raf = 0;
  const request = () => { if (!raf) raf = requestAnimationFrame(frame); };
  function frame() {
    raf = 0;
    u = vh > 0 ? clamp(scrollY / vh, 0, L) : 0;
    let moving = false;
    if (CAN_POINT && !RM) {
      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.08;
      moving = Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002;
    }
    render();
    if (moving) request();
  }

  addEventListener('scroll', request, { passive: true });

  let lastW = innerWidth;
  let resizeRaf = 0;
  addEventListener('resize', () => {
    // Muchos eventos seguidos (arrastrar la ventana, el inspector) se juntan en uno por cuadro
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      // En celulares la barra del navegador cambia el alto: solo remedimos si cambia el ancho o mucho el alto
      if (COARSE && innerWidth === lastW && Math.abs(innerHeight - vh) < 160) return;
      const p = u / L;
      if (measure() === false) return;
      lastW = innerWidth;
      scrollTo(0, p * L * vh);
      request();
    });
  });

  if (CAN_POINT) {
    addEventListener('pointermove', (e) => {
      if (RM) return;
      tx = (e.clientX / vw) * 2 - 1;
      ty = (e.clientY / vh) * 2 - 1;
      request();
    }, { passive: true });
  }

  // ===== Botón para apagar / prender las animaciones =====
  // Pensado para celulares o computadoras viejas: pasa a la versión quieta en el momento,
  // sin recargar, y lo recuerda para la próxima visita.
  const motionBtn = el('motion-toggle');
  const motionToast = el('motion-toast');
  let toastTimer = 0;
  function syncMotionBtn() {
    if (!motionBtn) return;
    motionBtn.setAttribute('aria-pressed', String(!RM));
    motionBtn.title = RM ? 'Activar animaciones' : 'Desactivar animaciones';
  }
  function setMotion(off) {
    RM = off;
    root.classList.toggle('rm', RM);
    store.set(RM ? 'off' : 'on');
    // Se borran los estilos que dejó el modo anterior: el próximo cuadro los escribe de cero
    memo.forEach((m, node) => { for (const prop in m) node.style[prop] = ''; });
    memo = new Map();
    mx = my = tx = ty = 0;
    stripShift = -1;
    syncMotionBtn();
    if (motionToast) {
      motionToast.textContent = RM ? 'Animaciones desactivadas' : 'Animaciones activadas';
      motionToast.classList.add('on');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => motionToast.classList.remove('on'), 1800);
    }
    request();
  }
  if (motionBtn) motionBtn.addEventListener('click', () => setMotion(!RM));
  syncMotionBtn();

  // ===== Navegación =====
  function go(mark, smooth = true) {
    const target = (MARKS[mark] ?? 0) * vh;
    scrollTo({ top: target, behavior: smooth && !RM ? 'smooth' : 'auto' });
  }
  document.querySelectorAll('[data-go]').forEach((b) => {
    b.addEventListener('click', (e) => { e.preventDefault(); go(b.dataset.go); });
  });

  // ===== Diálogos =====
  const reserva = el('reserva');
  const lightbox = el('lightbox');
  const openReserva = () => {
    loadGroup(GROUPS[GROUPS.length - 1]); // la foto del diálogo, por si todavía no bajó
    if (!reserva.open) reserva.showModal();
  };
  document.querySelectorAll('[data-open="reserva"]').forEach((b) => b.addEventListener('click', openReserva));
  document.querySelectorAll('dialog').forEach((d) => {
    d.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => d.close()));
    d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  });

  cards.forEach((c, i) => {
    c.querySelector('button').addEventListener('click', () => {
      el('lb-img').src = cardImgs[i].dataset.full || cardImgs[i].src; // en grande va la original
      el('lb-img').alt = cardImgs[i].alt;
      el('lb-cap').textContent = c.querySelector('figcaption').textContent;
      lightbox.showModal();
    });
  });

  const form = el('reserva-form');
  form.addEventListener('input', (e) => e.target.classList.remove('invalid'));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // Marca en rojo lo que falta y lleva el foco al primero
    const missing = [form.nombre, form.idea].filter((f) => !f.value.trim());
    missing.forEach((f) => f.classList.add('invalid'));
    if (missing.length) { missing[0].focus(); return; }
    const d = new FormData(form);
    const msg = `Hola! Soy ${d.get('nombre')}. Me quiero tatuar: ${d.get('idea')}. Zona: ${d.get('zona')}. Tamaño: ${d.get('tamano')}.`;
    if (CONTACTO.whatsapp) {
      window.open(`https://wa.me/${CONTACTO.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
    } else {
      el('reserva-note').hidden = false;
      el('reserva-msg').value = msg;
    }
  });

  // Enlaces de contacto
  document.querySelectorAll('[data-wa]').forEach((a) => {
    if (CONTACTO.whatsapp) a.href = `https://wa.me/${CONTACTO.whatsapp}`;
    else a.addEventListener('click', (e) => { e.preventDefault(); openReserva(); });
  });
  document.querySelectorAll('[data-ig]').forEach((a) => {
    if (CONTACTO.instagram) a.href = `https://instagram.com/${CONTACTO.instagram}`;
    else a.addEventListener('click', (e) => { e.preventDefault(); openReserva(); });
  });
  if (CONTACTO.direccion) document.querySelector('[data-dir]').textContent = CONTACTO.direccion;

  // ===== Arranque =====
  measure();
  const p = parseFloat(qs.get('p'));
  if (!Number.isNaN(p)) scrollTo(0, clamp(p) * L * vh);
  u = vh > 0 ? clamp(scrollY / vh, 0, L) : 0;
  render();
  // Las fuentes cambian el ancho de la tira de la galería
  if (document.fonts) document.fonts.ready.then(() => { measure(); request(); });
  addEventListener('load', () => {
    measure();
    request();
    // Con la portada lista, el resto baja en segundo plano en el orden del recorrido
    setTimeout(loadAll, 150);
  });

  // Para pruebas: window.landing.at(0.5) salta a la mitad
  window.landing = { at: (x) => { scrollTo(0, clamp(x) * L * vh); request(); }, marks: MARKS, L };
})();
