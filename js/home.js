/* ============================================================
   Happy Faces Vadodara — home page extras (vanilla JS)
   1. Hero particle smile (canvas)
   2. Sticky Popular Causes slider (scroll driven)
   3. Confetti burst on "How can you help" buttons
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, ctx) => (ctx || document).querySelector(s);
  const $$ = (s, ctx) => Array.from((ctx || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ------------------------------------------------------------
     1. HERO PARTICLES — dots gather into a smiling face
     ------------------------------------------------------------ */
  const hero = $("#hero");
  const canvas = $("#heroParticles");
  if (hero && canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const COLORS = ["#0098da", "#ed2f59", "#fb8e28", "#19c4c6", "#ff8fb1"];
    const PI = Math.PI;
    let W = 0, H = 0, DPR = 1, particles = [], facePts = [], grinPts = [];
    let cx = 0, cy = 0, scale = 0, alpha = 0.9, targetAlpha = 0.9;
    let mobile = false, mode = "face", burstStart = 0, rafId = 0, running = false, inView = true, heroAway = false;
    const pointer = { x: -9999, y: -9999 };

    /* draw a shape on a small offscreen canvas and keep its filled pixels as points */
    function sampleShape(draw) {
      const c = document.createElement("canvas");
      c.width = c.height = 200;
      const g = c.getContext("2d");
      g.fillStyle = "#000";
      g.strokeStyle = "#000";
      g.lineWidth = 13;
      g.lineCap = "round";
      draw(g);
      const data = g.getImageData(0, 0, 200, 200).data;
      const pts = [];
      for (let y = 0; y < 200; y += 3) {
        for (let x = 0; x < 200; x += 3) {
          if (data[(y * 200 + x) * 4 + 3] > 128) pts.push([x / 200 - 0.5, y / 200 - 0.5]);
        }
      }
      /* deterministic shuffle so the particle order looks organic */
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor((Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * (i + 1));
        const tmp = pts[i]; pts[i] = pts[j]; pts[j] = tmp;
      }
      return pts;
    }
    const circle = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill(); };
    const eyes = (g) => { circle(g, 70, 82, 9); circle(g, 130, 82, 9); };
    facePts = sampleShape((g) => {
      g.beginPath(); g.arc(100, 100, 86, 0, PI * 2); g.stroke();
      eyes(g);
      g.beginPath(); g.arc(100, 106, 46, 0.18 * PI, 0.82 * PI); g.stroke();
    });
    grinPts = sampleShape((g) => {
      g.beginPath(); g.arc(100, 100, 86, 0, PI * 2); g.stroke();
      /* happy closed eyes */
      g.beginPath(); g.arc(70, 86, 12, 1.15 * PI, 1.85 * PI); g.stroke();
      g.beginPath(); g.arc(130, 86, 12, 1.15 * PI, 1.85 * PI); g.stroke();
      /* big open smile */
      g.beginPath(); g.arc(100, 104, 52, 0.05 * PI, 0.95 * PI); g.stroke();
      g.beginPath(); g.arc(100, 104, 52, 0.08 * PI, 0.92 * PI); g.lineTo(100, 104); g.fill();
    });

    function buildParticles() {
      const count = mobile ? 320 : 760;
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * W,
          y: Math.random() * H,
          vx: 0,
          vy: 0,
          jx: (Math.random() - 0.5) * 8,
          jy: (Math.random() - 0.5) * 8,
          color: COLORS[i % COLORS.length],
          r: 1.5 + Math.random() * 2.1,
          seed: Math.random() * 100,
          i: i
        });
      }
    }

    function size() {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      mobile = W < 800;
      cx = W * (mobile ? 0.5 : 0.76);
      cy = H * (mobile ? 0.5 : 0.46);
      scale = Math.min(W * (mobile ? 0.92 : 0.44), H * (mobile ? 0.52 : 0.8), 560);
      targetAlpha = mobile ? 0.42 : 0.92;
      if (!particles.length) buildParticles();
      particles.forEach((p) => { p.x = Math.min(p.x, W); p.y = Math.min(p.y, H); });
    }

    function step(now) {
      alpha += (targetAlpha - alpha) * 0.05;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = alpha;
      const pts = mode === "face" ? facePts : grinPts;
      const free = mode === "burst" && now - burstStart < 700;
      for (const p of particles) {
        if (!free) {
          const q = pts[p.i % pts.length];
          const sway = mode === "burst" ? 0 : 5;
          const tx = cx + q[0] * scale + p.jx + Math.sin(now / 900 + p.seed) * sway;
          const ty = cy + q[1] * scale + p.jy + Math.cos(now / 1100 + p.seed) * sway;
          p.vx = (p.vx + (tx - p.x) * 0.017) * 0.82;
          p.vy = (p.vy + (ty - p.y) * 0.017) * 0.82;
        } else {
          p.vx *= 0.96;
          p.vy *= 0.96;
        }
        /* pointer pushes dots away */
        const dx = p.x - pointer.x, dy = p.y - pointer.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < 110 && d > 0.1) {
          const f = (1 - d / 110) * 3.4;
          p.vx += (dx / d) * f;
          p.vy += (dy / d) * f;
        }
        p.x += p.vx;
        p.y += p.vy;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, PI * 2);
        ctx.fill();
      }
      if (mode === "burst" && now - burstStart > 1500) mode = "face";
      rafId = window.requestAnimationFrame(step);
    }

    function start() {
      if (reduceMotion || running) return;
      running = true;
      rafId = window.requestAnimationFrame(step);
    }
    function stop() {
      running = false;
      window.cancelAnimationFrame(rafId);
    }
    /* burst the dots apart, then let them re-form the given face */
    function burst(next) {
      mode = "burst";
      burstStart = performance.now();
      for (const p of particles) {
        const a = Math.random() * PI * 2, f = 5 + Math.random() * 10;
        p.vx += Math.cos(a) * f;
        p.vy += Math.sin(a) * f;
      }
      window.setTimeout(function () { if (mode === "burst") mode = next || "face"; }, 650);
    }

    size();
    /* put initial dots around the face so it forms quickly */
    particles.forEach((p) => {
      p.x = cx + (Math.random() - 0.5) * scale * 1.8;
      p.y = cy + (Math.random() - 0.5) * scale * 1.8;
    });

    if (reduceMotion) {
      /* one static frame, no motion */
      const pts = facePts;
      ctx.globalAlpha = mobile ? 0.42 : 0.92;
      particles.forEach((p) => {
        const q = pts[p.i % pts.length];
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(cx + q[0] * scale, cy + q[1] * scale, p.r, 0, PI * 2);
        ctx.fill();
      });
    } else {
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            inView = entry.isIntersecting;
            if (inView) {
              /* came back to the top: blast apart, then re-form the smiley */
              if (heroAway) { heroAway = false; burst("face"); }
              if (!document.hidden) start();
            } else {
              heroAway = true;
              stop();
            }
          });
        }, { threshold: 0.3 }).observe(hero);
      }
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop(); else if (inView) start();
      });
      start();

      let resizeTimer = null;
      window.addEventListener("resize", function () {
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(size, 150);
      });
      hero.addEventListener("pointermove", function (e) {
        const r = canvas.getBoundingClientRect();
        pointer.x = e.clientX - r.left;
        pointer.y = e.clientY - r.top;
      });
      hero.addEventListener("pointerleave", function () { pointer.x = pointer.y = -9999; });
      /* tap / click the hero (not a link or button) to make the face burst into a grin */
      hero.addEventListener("click", function (e) {
        if (e.target.closest("a, button")) return;
        burst("grin");
      });
    }
  }

  /* ------------------------------------------------------------
     2. POPULAR CAUSES — sticky scroll slides on desktop
     ------------------------------------------------------------ */
  const causes = $("#causes");
  if (causes) {
    const slides = $$(".causes-slide", causes);
    const dots = $$(".causes-dots button", causes);
    const counter = $("#causeNow");
    const desktop = window.matchMedia("(min-width: 1000px)");
    let active = -1;

    function setCause(i) {
      i = clamp(i, 0, slides.length - 1);
      if (i === active) return;
      active = i;
      slides.forEach(function (s, k) {
        s.classList.toggle("is-active", k === i);
        s.classList.toggle("is-prev", k < i);
      });
      dots.forEach(function (d, k) { d.classList.toggle("is-active", k === i); });
      if (counter) counter.textContent = ("0" + (i + 1)).slice(-2);
    }

    function scrollProgress() {
      const total = causes.offsetHeight - window.innerHeight;
      if (total <= 0) return 0;
      return clamp(-causes.getBoundingClientRect().top / total, 0, 0.9999);
    }
    function update() {
      if (!causes.classList.contains("is-js") || !desktop.matches) return;
      setCause(Math.floor(scrollProgress() * slides.length));
    }

    if (!reduceMotion) causes.classList.add("is-js");
    setCause(0);
    desktop.addEventListener && desktop.addEventListener("change", update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        const i = parseInt(d.dataset.goto, 10) || 0;
        if (causes.classList.contains("is-js") && desktop.matches) {
          const total = causes.offsetHeight - window.innerHeight;
          const top = causes.offsetTop + (i + 0.5) * (total / slides.length);
          window.scrollTo({ top: top, behavior: "smooth" });
        } else {
          setCause(i);
        }
      });
    });
    update();
  }

  /* ------------------------------------------------------------
     3. CONFETTI BURST on "How can you help" buttons
     ------------------------------------------------------------ */
  if (!reduceMotion) {
    const COLORS = ["#ed2f59", "#fb8e28", "#19c4c6", "#fff7f1", "#ffc933"];
    $$(".cf-b").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        const r = btn.getBoundingClientRect();
        const x = e.clientX || (r.left + r.width / 2);
        const y = e.clientY || (r.top + r.height / 2);
        for (let i = 0; i < 26; i++) {
          const bit = document.createElement("i");
          bit.className = "confetti-bit";
          bit.setAttribute("aria-hidden", "true");
          bit.style.left = x + "px";
          bit.style.top = y + "px";
          bit.style.background = COLORS[i % COLORS.length];
          bit.style.borderRadius = i % 3 === 0 ? "50%" : "2px";
          document.body.appendChild(bit);
          const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 150;
          const tx = Math.cos(a) * d, ty = Math.sin(a) * d + 110, rot = Math.random() * 720 - 360;
          const anim = bit.animate([
            { transform: "translate(-50%, -50%) rotate(0deg) scale(1)", opacity: 1 },
            { transform: "translate(calc(-50% + " + tx + "px), calc(-50% + " + ty + "px)) rotate(" + rot + "deg) scale(.4)", opacity: 0 }
          ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" });
          anim.onfinish = function () { bit.remove(); };
          window.setTimeout(function () { if (bit.parentNode) bit.remove(); }, 2200);
        }
      });
    });
  }

  /* ------------------------------------------------------------
     4. SECTION-WISE SHAPE PARTICLES
     A fixed full-screen canvas: dots morph into a new shape for
     each section (causes, heart, sun, smile, star, book).
     ------------------------------------------------------------ */
  const shapeCanvas = $("#homeShapes");
  if (shapeCanvas && shapeCanvas.getContext && !reduceMotion) {
    const sg = shapeCanvas.getContext("2d");
    const PAL = ["#ed2f59", "#fb8e28", "#19c4c6", "#7a6bff", "#ff8fb1"];
    const PI = Math.PI;
    let sw = 0, sh = 0, sdp = 1, smob = false, SP = [], sraf = 0, srunning = false;
    let salpha = 0, starget = 0, sshape = "drift", slayout = "cause";
    const SHAPES = {};

    function sample(draw) {
      const c = document.createElement("canvas");
      c.width = c.height = 200;
      const g = c.getContext("2d");
      g.fillStyle = g.strokeStyle = "#000";
      g.lineWidth = 12; g.lineCap = "round";
      draw(g);
      const d = g.getImageData(0, 0, 200, 200).data, pts = [];
      for (let y = 0; y < 200; y += 3) for (let x = 0; x < 200; x += 3) {
        if (d[(y * 200 + x) * 4 + 3] > 128) pts.push([x / 200 - 0.5, y / 200 - 0.5]);
      }
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        const t = pts[i]; pts[i] = pts[j]; pts[j] = t;
      }
      return pts;
    }
    const arc = function (g, x, y, r, a, b, fill) {
      g.beginPath(); g.arc(x, y, r, a === undefined ? 0 : a, b === undefined ? 6.3 : b); fill ? g.fill() : g.stroke();
    };
    const faceBase = function (g) { arc(g, 100, 100, 84); arc(g, 70, 80, 9, 0, 6.3, 1); arc(g, 130, 80, 9, 0, 6.3, 1); };
    SHAPES.hero = sample(function (g) { faceBase(g); arc(g, 100, 106, 44, 0.15 * PI, 0.85 * PI); });
    SHAPES.smile = sample(function (g) { faceBase(g); arc(g, 100, 108, 48, 0.15 * PI, 0.85 * PI); });
    SHAPES.bowl = sample(function (g) {
      g.beginPath(); g.arc(100, 96, 64, 0, PI); g.closePath(); g.fill(); g.fillRect(70, 158, 60, 10);
      [72, 100, 128].forEach(function (x) { g.beginPath(); g.moveTo(x, 62); g.bezierCurveTo(x - 12, 48, x + 12, 36, x, 20); g.stroke(); });
    });
    SHAPES.milk = sample(function (g) {
      g.beginPath(); g.moveTo(55, 30); g.lineTo(145, 30); g.lineTo(130, 172); g.lineTo(70, 172); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(62, 86); g.lineTo(138, 86); g.lineTo(130, 172); g.lineTo(70, 172); g.closePath(); g.fill();
    });
    SHAPES.paw = sample(function (g) {
      g.beginPath(); g.ellipse(100, 134, 40, 32, 0, 0, 6.3); g.fill();
      [[42, 90], [76, 56], [124, 56], [158, 90]].forEach(function (q) { g.beginPath(); g.ellipse(q[0], q[1], 17, 22, 0, 0, 6.3); g.fill(); });
    });
    SHAPES.cross = sample(function (g) { g.fillRect(78, 24, 44, 152); g.fillRect(24, 78, 152, 44); });
    SHAPES.drop = sample(function (g) {
      g.beginPath(); g.moveTo(100, 18); g.bezierCurveTo(130, 58, 160, 96, 160, 128); g.arc(100, 128, 60, 0, PI);
      g.bezierCurveTo(40, 96, 70, 58, 100, 18); g.fill();
    });
    SHAPES.book = sample(function (g) {
      [1, -1].forEach(function (s) {
        g.beginPath(); g.moveTo(100, 50); g.quadraticCurveTo(100 + s * 40, 30, 100 + s * 82, 46);
        g.lineTo(100 + s * 82, 156); g.quadraticCurveTo(100 + s * 40, 140, 100, 162); g.closePath(); g.stroke();
      });
    });
    SHAPES.heart = sample(function (g) {
      g.beginPath(); g.moveTo(100, 172); g.bezierCurveTo(8, 110, 30, 28, 100, 70);
      g.bezierCurveTo(170, 28, 192, 110, 100, 172); g.fill();
    });
    SHAPES.sun = sample(function (g) {
      arc(g, 100, 100, 34, 0, 6.3, 1);
      for (let i = 0; i < 12; i++) {
        const a = i * PI / 6;
        g.beginPath(); g.moveTo(100 + Math.cos(a) * 54, 100 + Math.sin(a) * 54);
        g.lineTo(100 + Math.cos(a) * 86, 100 + Math.sin(a) * 86); g.stroke();
      }
    });
    SHAPES.star = sample(function (g) {
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 ? 40 : 88, a = -PI / 2 + i * PI / 5;
        g[i ? "lineTo" : "moveTo"](100 + Math.cos(a) * r, 100 + Math.sin(a) * r);
      }
      g.closePath(); g.fill();
    });

    function buildParticles() {
      const count = smob ? 300 : 720;
      SP = [];
      for (let i = 0; i < count; i++) {
        SP.push({
          x: Math.random() * sw, y: Math.random() * sh, vx: 0, vy: 0,
          hx: Math.random() * sw, hy: Math.random() * sh,
          jx: (Math.random() - 0.5) * 8, jy: (Math.random() - 0.5) * 8,
          c: PAL[i % PAL.length], r: 1.4 + Math.random() * 2, seed: i * 1.7, i: i
        });
      }
    }
    function sizeShapes() {
      smob = window.innerWidth < 800;
      sw = window.innerWidth; sh = window.innerHeight;
      sdp = Math.min(window.devicePixelRatio || 1, 2);
      shapeCanvas.width = Math.round(sw * sdp); shapeCanvas.height = Math.round(sh * sdp);
      sg.setTransform(sdp, 0, 0, sdp, 0, 0);
      buildParticles();
    }
    function shapeLayout(key) {
      const vw = sw, vh = sh;
      if (smob) return { s: Math.min(vw * 0.62, vh * 0.3, 280), cx: vw * 0.5, cy: vh * 0.32 };
      const right = function (frac, max, cy) {
        const s = Math.min(vw * frac, vh * frac * 1.8, max);
        return { s: s, cx: vw - 28 - s / 2, cy: vh * cy };
      };
      if (key === "star") return right(0.15, 215, 0.27);
      if (key === "book") return right(0.16, 230, 0.31);
      if (key === "smile") return right(0.29, 420, 0.52);
      if (key === "sun") return { s: Math.min(vw * 0.28, vh * 0.46, 400), cx: vw * 0.8, cy: vh * 0.52 };
      if (key === "joy") return { s: Math.min(vw * 0.25, vh * 0.42, 350), cx: vw * 0.717, cy: vh * 0.5 };
      if (key === "gallery") return { s: Math.min(vw * 0.21, vh * 0.36, 300), cx: vw - 150, cy: vh * 0.47 };
      return right(0.26, 385, 0.5);
    }
    function stepShapes(t) {
      if (!srunning) return;
      sg.clearRect(0, 0, sw, sh);
      salpha += (starget - salpha) * 0.06;
      if (salpha > 0.012) {
        sg.globalAlpha = salpha;
        const pts = SHAPES[sshape];
        const L = shapeLayout(slayout);
        for (const p of SP) {
          let tx, ty;
          if (!pts) {
            tx = p.hx; ty = p.hy;
          } else {
            const q = pts[p.i % pts.length];
            tx = L.cx + q[0] * L.s + p.jx; ty = L.cy + q[1] * L.s + p.jy;
          }
          p.vx = (p.vx + (tx - p.x) * 0.017) * 0.82;
          p.vy = (p.vy + (ty - p.y) * 0.017) * 0.82;
          p.x += p.vx; p.y += p.vy;
          sg.fillStyle = p.c;
          sg.beginPath(); sg.arc(p.x, p.y, p.r, 0, 6.3); sg.fill();
        }
      }
      sraf = window.requestAnimationFrame(stepShapes);
    }
    function startShapes() {
      if (srunning) return;
      srunning = true;
      sraf = window.requestAnimationFrame(stepShapes);
    }
    function stopShapes() {
      srunning = false;
      window.cancelAnimationFrame(sraf);
    }

    const heroSec = $("#hero");
    const causeSec = $("#causes");
    const causeSlides = $$(".causes-slide");
    const CAUSE_SHAPES = ["bowl", "milk", "paw", "cross", "drop", "book"];
    const SECTIONS = [
      { key: "joy", shape: "heart", el: $("#joy-of-giving"), over: true },
      { key: "sun", shape: "sun", el: $("#about") },
      { key: "help", shape: "smile", el: $("#help"), over: false },
      { key: "star", shape: "star", el: $("#reviews") },
      { key: "book", shape: "book", el: $("#updates"), over: true },
      { key: "gallery", shape: "heart", el: $("#gallery"), over: true }
    ];
    function shapeFor() {
      const vh = window.innerHeight, mid = vh * 0.5;
      const cover = function (el, top, bottom) {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.top <= vh * top && r.bottom >= vh * bottom;
      };
      /* hero has its own smiley canvas, keep this one clear there */
      if (heroSec) {
        const r = heroSec.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) return null;
      }
      /* popular causes: only while the pinned deck fills the screen */
      if (causeSec) {
        const r = causeSec.getBoundingClientRect();
        if (causeSec.classList.contains("is-js")) {
          if (r.top <= 1 && r.bottom >= vh - 1) {
            let idx = 0;
            const active = $(".causes-slide.is-active", causeSec);
            if (active) idx = parseInt(active.getAttribute("data-cause"), 10) || 0;
            return { shape: CAUSE_SHAPES[idx] || "bowl", layout: "cause", over: false, alpha: smob ? 0.4 : 0.5 };
          }
        } else if (cover(causeSec, 0.6, 0.4)) {
          let idx = -1, best = 1e9;
          causeSlides.forEach(function (s, k) {
            const b = s.getBoundingClientRect();
            const d = Math.abs(b.top + b.height / 2 - mid);
            if (b.bottom > 0 && b.top < vh && d < best) { best = d; idx = k; }
          });
          if (idx >= 0) return { shape: CAUSE_SHAPES[idx] || "bowl", layout: "cause", over: false, alpha: 0.4 };
        }
      }
      for (let i = 0; i < SECTIONS.length; i++) {
        const sec = SECTIONS[i];
        if (cover(sec.el, 0.6, 0.4)) {
          const a = smob ? 0.4 : (sec.key === "sun" ? 0.42 : (sec.key === "help" ? 0.55 : 0.5));
          return { shape: sec.shape, layout: sec.key, over: !!sec.over, alpha: a };
        }
      }
      return null;
    }
    let shapeTick = false;
    function queueShapeTick() {
      if (shapeTick) return;
      shapeTick = true;
      window.requestAnimationFrame(function () {
        shapeTick = false;
        const info = shapeFor();
        if (!info) {
          starget = 0;
          shapeCanvas.classList.remove("is-over");
        } else {
          sshape = info.shape;
          slayout = info.layout;
          starget = info.alpha;
          shapeCanvas.classList.toggle("is-over", !!info.over && !smob);
        }
      });
    }
    sizeShapes();
    window.addEventListener("resize", function () { sizeShapes(); queueShapeTick(); });
    window.addEventListener("scroll", queueShapeTick, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopShapes(); else startShapes();
    });
    queueShapeTick();
    startShapes();
  }

  /* ------------------------------------------------------------
     5. WORD-BY-WORD HEADING REVEAL
     ------------------------------------------------------------ */
  $$(".section-head h2").forEach(function (h) {
    let wi = 0;
    function wrapWords(node) {
      Array.from(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement("span");
            s.className = "hw";
            s.style.setProperty("--i", wi++);
            s.textContent = part;
            frag.appendChild(s);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1 && !n.classList.contains("hw")) {
          wrapWords(n);
        }
      });
    }
    wrapWords(h);
  });
})();
