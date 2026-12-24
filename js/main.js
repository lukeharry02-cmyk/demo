/* ============================================================
   Happy Faces Vadodara — interactions (vanilla JS)
   ============================================================ */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, ctx) => (ctx || document).querySelector(s);
  const $$ = (s, ctx) => Array.from((ctx || document).querySelectorAll(s));

  /* ---------- year ---------- */
  function initFooter() {
    const yearEl = $("#year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- header scroll state ---------- */
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const header = $("#siteHeader");
    if (header) header.classList.toggle("is-scrolled", y > 30);
    applyParallax(y);
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  window.addEventListener("load", onScroll);
  window.addEventListener("resize", onScroll);

  /* ---------- mobile nav + dropdowns ---------- */
  function initHeader() {
    const burger = $("#burger");
    const nav = $("#primaryNav");
    const curPath = window.location.pathname;
    if (nav) {
      $$("a[href]", nav).forEach(function (a) {
        if (a.getAttribute("href") === curPath) a.setAttribute("aria-current", "page");
      });
    }
    if (burger && nav) {
      burger.addEventListener("click", function () {
        const open = nav.classList.toggle("is-open");
        burger.classList.toggle("is-open", open);
        burger.setAttribute("aria-expanded", String(open));
      });
      $$("a", nav).forEach(function (a) {
        a.addEventListener("click", function () {
          nav.classList.remove("is-open");
          burger.classList.remove("is-open");
          burger.setAttribute("aria-expanded", "false");
          $$(".nav-group", nav).forEach(function (g) {
            g.classList.remove("is-open");
            const b = $(".nav-toggle", g);
            if (b) b.setAttribute("aria-expanded", "false");
          });
        });
      });
    }

    const navGroups = $$(".nav-group");
    function closeNavGroups(except) {
      navGroups.forEach(function (g) {
        if (g === except) return;
        g.classList.remove("is-open");
        const b = $(".nav-toggle", g);
        if (b) b.setAttribute("aria-expanded", "false");
      });
    }
    navGroups.forEach(function (group) {
      const btn = $(".nav-toggle", group);
      if (!btn) return;
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        const open = group.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(open));
        closeNavGroups(group);
      });
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".nav-group")) closeNavGroups(null);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        closeNavGroups(null);
        if (nav) nav.classList.remove("is-open");
        if (burger) {
          burger.classList.remove("is-open");
          burger.setAttribute("aria-expanded", "false");
        }
      }
    });
    requestAnimationFrame(onScroll);
  }

  /* ---------- load global header & footer partials ---------- */
  const headerMount = $("#site-header-placeholder");
  if (headerMount) {
    fetch("/includes/header.html?v=20261224b", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (html) {
        if (html) {
          headerMount.outerHTML = html;
          initHeader();
        }
      })
      .catch(function () {});
  } else {
    initHeader();
  }

  const footerMount = $("#site-footer-placeholder");
  if (footerMount) {
    fetch("/includes/footer.html?v=20261224b", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.text() : ""; })
      .then(function (html) {
        if (html) {
          footerMount.outerHTML = html;
          initFooter();
        }
      })
      .catch(function () {});
  } else {
    initFooter();
  }

  /* ---------- inner-page reading progress + scroll parallax + auto-reveal ---------- */
  if (document.body.classList.contains("inner-page") && !reduceMotion) {
    const bar = document.createElement("div");
    bar.className = "read-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    const pageHero = $(".page-hero");
    let rafScroll = false;
    function updateInnerScroll() {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = "scaleX(" + (h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0) + ")";
      if (pageHero) {
        const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, pageHero.offsetHeight)));
        pageHero.style.setProperty("--hero-p", p.toFixed(4));
      }
      rafScroll = false;
    }
    window.addEventListener("scroll", function () {
      if (!rafScroll) {
        rafScroll = true;
        requestAnimationFrame(updateInnerScroll);
      }
    }, { passive: true });
    updateInnerScroll();
  }
  $$(".prose > p, .prose > h2, .prose > h3, .prose > ul, .prose > details, .prose > .faq-list, .info-card, .hub-card, .testi-card, .ss-loc-card, .ss-stat-card, .arch-card").forEach(function (el) {
    el.classList.add("reveal");
  });

  /* ---------- reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  const revealed = new WeakSet();
  function showReveal(el) {
    if (revealed.has(el)) return;
    revealed.add(el);
    const siblings = el.parentElement ? $$(".reveal", el.parentElement) : [];
    const idx = Math.max(0, siblings.indexOf(el));
    el.style.transitionDelay = Math.min(idx * 70, 420) + "ms";
    el.classList.add("is-in");
  }
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          showReveal(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
    /* anything already on screen reveals at once, even before the observer fires */
    revealEls.forEach(function (el) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.95 && r.bottom > 0) {
        showReveal(el);
        io.unobserve(el);
      }
    });
  } else {
    revealEls.forEach(function (el) { showReveal(el); });
  }

  /* ---------- animated counters ---------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.target || "0");
    if (reduceMotion) { el.textContent = target.toLocaleString("en-IN"); return; }
    const duration = 1800;
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased).toLocaleString("en-IN");
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  const counters = $$(".count");
  if ("IntersectionObserver" in window) {
    const co = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          co.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- hero glow follows the pointer ---------- */
  const hero = $("#hero");
  const glow = $("#heroGlow");
  if (hero && glow && !reduceMotion && window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", function (e) {
      const r = hero.getBoundingClientRect();
      glow.style.left = e.clientX - r.left + "px";
      glow.style.top = e.clientY - r.top + "px";
      glow.style.opacity = "1";
    });
    hero.addEventListener("pointerleave", function () { glow.style.opacity = "0"; });
  }

  /* ---------- custom cursor + magnetic buttons ---------- */
  const hoverCapable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (hoverCapable && !reduceMotion) {
    const dot = $("#cursorDot");
    const ring = $("#cursorRing");
    let mx = window.innerWidth / 2, my = window.innerHeight / 2;
    let rx = mx, ry = my;
    window.addEventListener("pointermove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (dot) { dot.style.opacity = "1"; dot.style.transform = "translate(" + mx + "px," + my + "px)"; }
      if (ring) ring.style.opacity = "1";
    });
    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      if (ring) ring.style.left = rx + "px";
      if (ring) ring.style.top = ry + "px";
      requestAnimationFrame(loop);
    })();

    const interactive = "a, button, .causes-slide, .review-card, .press-item, .press-card, .mission-card, .mv-card, .video-tile, .split-media, .g-item, .impact-item, .cf-ak, .jn-card, .in-fc, .ab-do-c";
    $$(interactive).forEach(function (el) {
      el.addEventListener("pointerenter", function () { if (ring) ring.classList.add("is-hover"); });
      el.addEventListener("pointerleave", function () { if (ring) ring.classList.remove("is-hover"); });
    });

    /* magnetic buttons */
    $$(".magnetic").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        btn.style.transform = "translate(" + x * 0.22 + "px," + y * 0.3 + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });

    /* 3D tilt on stat cards */
    $$(".tilt").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          "perspective(700px) rotateX(" + (-py * 8) + "deg) rotateY(" + (px * 10) + "deg) translateY(-4px)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }

  /* ---------- mission tabs (click + auto rotate with progress) ---------- */
  const tabs = $$(".m-tab");
  const panels = $$(".m-panel");
  const mProgress = $("#mProgress");
  const mission = $("#mission");
  const ROTATE_MS = 6000;
  let activeTab = 0;
  let rotateTimer = null;
  let progressStart = 0;
  let progressRaf = null;

  function selectTab(i) {
    activeTab = i;
    tabs.forEach(function (t, idx) {
      t.classList.toggle("is-active", idx === i);
      t.setAttribute("aria-selected", String(idx === i));
    });
    panels.forEach(function (p, idx) { p.classList.toggle("is-active", idx === i); });
    restartRotation();
  }

  function tickProgress(now) {
    if (!mProgress) return;
    const pct = Math.min((now - progressStart) / ROTATE_MS, 1);
    mProgress.style.transition = "none";
    mProgress.style.width = pct * 100 + "%";
    if (pct < 1) {
      progressRaf = requestAnimationFrame(tickProgress);
    } else if (!reduceMotion) {
      selectTab((activeTab + 1) % tabs.length);
    }
  }

  function restartRotation() {
    if (progressRaf) cancelAnimationFrame(progressRaf);
    progressStart = performance.now();
    if (mProgress) mProgress.style.width = "0%";
    if (!reduceMotion && missionInView) progressRaf = requestAnimationFrame(tickProgress);
  }

  let missionInView = false;
  tabs.forEach(function (tab, idx) {
    tab.addEventListener("click", function () { selectTab(idx); });
  });

  if (mission && tabs.length && "IntersectionObserver" in window) {
    const mo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        missionInView = entry.isIntersecting;
        if (missionInView) {
          restartRotation();
        } else {
          if (progressRaf) cancelAnimationFrame(progressRaf);
          progressRaf = null;
        }
      });
    }, { threshold: 0.25 });
    mo.observe(mission);
  }

  /* ---------- parallax blobs + spot art ---------- */
  const parallaxEls = $$("[data-parallax]");
  function applyParallax(y) {
    if (reduceMotion || document.documentElement.classList.contains("motion-off")) return;
    parallaxEls.forEach(function (el) {
      const r = el.getBoundingClientRect();
      const offset = (r.top + r.height / 2 - window.innerHeight / 2) * parseFloat(el.dataset.parallax);
      el.style.setProperty("--py", offset + "px");
      if (el.classList.contains("spot-art")) {
        el.style.transform = "translateY(" + Math.max(-30, Math.min(30, -offset)) + "px)";
      }
    });
  }

  /* ---------- gallery drag-to-scroll ---------- */
  const strip = $(".gallery-strip");
  if (strip && strip.id !== "homeGallery") {
    let down = false, startX = 0, startLeft = 0, captured = false;
    strip.addEventListener("pointerdown", function (e) {
      down = true; startX = e.clientX; startLeft = strip.scrollLeft; captured = false;
      delete strip.dataset.justDragged;
    });
    strip.addEventListener("pointermove", function (e) {
      if (!down) return;
      if (Math.abs(e.clientX - startX) > 8) {
        strip.dataset.justDragged = "1";
        strip.classList.add("is-dragging");
        /* capture only once a real drag starts, so a plain click still targets the photo */
        if (!captured && strip.setPointerCapture && e.pointerId !== undefined) {
          try { strip.setPointerCapture(e.pointerId); captured = true; } catch (err) { /* ignore */ }
        }
      }
      strip.scrollLeft = startLeft - (e.clientX - startX);
    });
    function release() {
      if (!down) return;
      down = false;
      strip.classList.remove("is-dragging");
      window.setTimeout(function () { delete strip.dataset.justDragged; }, 90);
    }
    strip.addEventListener("pointerup", release);
    strip.addEventListener("pointercancel", release);
    strip.addEventListener("pointerleave", release);
  }

  /* ---------- click-to-play video ---------- */
  const facade = $("#videoFacade");
  if (facade) {
    facade.addEventListener("click", function () {
      const iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube.com/embed/WoX9EXpFVcE?autoplay=1&rel=0";
      iframe.title = "Happy Faces Vadodara video";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      facade.innerHTML = "";
      facade.appendChild(iframe);
    });
  }

  /* ---------- footer big wordmark popup (tap / click toggle) ---------- */
  const footerBig = $(".footer-big");
  if (footerBig) {
    footerBig.addEventListener("click", function (e) {
      e.stopPropagation();
      footerBig.classList.toggle("is-open");
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest(".footer-big")) footerBig.classList.remove("is-open");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") footerBig.classList.remove("is-open");
    });
  }

  /* ---------- animated lightbox (gallery + newspaper clippings) ---------- */
  const lb = $("#lightbox");
  if (lb) {
    const lbShell = $(".lb-shell", lb);
    const lbFigure = $(".lb-figure", lb);
    const lbImg = $("#lbImg");
    const lbWrap = lbImg.parentElement;
    const lbCap = $("#lbCaption");
    const lbCount = $("#lbCount");
    const lbThumbs = $("#lbThumbs");
    let lbGroup = [];
    let lbIndex = 0;
    let lbLastFocus = null;
    let lbCloseTimer = null;
    let lbTouchX = null;

    function lbItemData(el) {
      const img = el.querySelector("img");
      let src = el.dataset.full || "";
      if (!src && el.tagName === "A") {
        const href = el.getAttribute("href") || "";
        if (/\.(jpe?g|png|webp|gif)$/i.test(href)) src = href;
      }
      if (!src && img) src = img.getAttribute("src") || "";
      const cap = el.dataset.caption || (img ? img.alt : "") || "";
      return { src: src, cap: cap };
    }

    function lbShow() {
      const data = lbItemData(lbGroup[lbIndex]);
      lbFigure.classList.remove("is-switching");
      lbWrap.classList.remove("is-ready");
      lbCap.textContent = data.cap;
      lbCount.textContent = lbGroup.length > 1 ? (lbIndex + 1) + " / " + lbGroup.length : "";
      /* filmstrip thumbnails */
      lbThumbs.innerHTML = "";
      if (lbGroup.length > 1) {
        lbGroup.forEach(function (item, i) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "lb-thumb" + (i === lbIndex ? " is-active" : "");
          btn.setAttribute("aria-label", "View image " + (i + 1) + " of " + lbGroup.length);
          const t = document.createElement("img");
          t.src = lbItemData(item).src;
          t.alt = "";
          btn.appendChild(t);
          btn.addEventListener("click", function () { lbIndex = i; lbShow(); });
          lbThumbs.appendChild(btn);
        });
        lbThumbs.hidden = false;
        const active = $(".lb-thumb.is-active", lbThumbs);
        if (active && active.scrollIntoView) {
          active.scrollIntoView({ block: "nearest", inline: "center", behavior: reduceMotion ? "auto" : "smooth" });
        }
      } else {
        lbThumbs.hidden = true;
      }
      /* load the large image, then animate it in */
      lbImg.alt = data.cap;
      const reveal = function () {
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { lbWrap.classList.add("is-ready"); });
        });
      };
      lbImg.onload = reveal;
      lbImg.onerror = reveal;
      lbImg.src = data.src;
      if (lbImg.complete && lbImg.naturalWidth) reveal();
      /* preload neighbours for instant next/prev */
      if (lbGroup.length > 1) {
        [1, -1].forEach(function (d) {
          const nextItem = lbGroup[(lbIndex + d + lbGroup.length) % lbGroup.length];
          const pre = new Image();
          pre.src = lbItemData(nextItem).src;
        });
      }
    }

    function lbStep(dir) {
      if (lbGroup.length < 2) return;
      lbIndex = (lbIndex + dir + lbGroup.length) % lbGroup.length;
      lbFigure.classList.remove("is-switching");
      void lbFigure.offsetWidth;
      if (!reduceMotion) lbFigure.classList.add("is-switching");
      window.setTimeout(function () { lbShow(); }, reduceMotion ? 0 : 160);
    }

    function lbOpen(el) {
      window.clearTimeout(lbCloseTimer);
      lbLastFocus = el;
      const scope = el.closest(".gallery-grid, .press-grid, .press-marquee, .gallery-strip");
      const all = scope ? $$("[data-lightbox]", scope) : [el];
      /* the home marquee repeats its clippings as aria-hidden mirrors; the group is the real six */
      const real = all.filter(function (x) { return !x.hasAttribute("data-lb-mirror"); });
      lbGroup = real.length ? real : all;
      let start = lbGroup.indexOf(el);
      if (start < 0 && el.dataset.lbMirror !== undefined) start = parseInt(el.dataset.lbMirror, 10) || 0;
      lbIndex = Math.max(0, Math.min(lbGroup.length - 1, start));
      lb.hidden = false;
      document.body.classList.add("lb-lock");
      lbShow();
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { lb.classList.add("is-open"); });
      });
      const closeBtn = $(".lb-close", lb);
      if (closeBtn) window.setTimeout(function () { closeBtn.focus(); }, 80);
    }

    function lbClose() {
      if (lb.hidden) return;
      lb.classList.remove("is-open");
      document.body.classList.remove("lb-lock");
      window.clearTimeout(lbCloseTimer);
      lbCloseTimer = window.setTimeout(function () {
        lb.hidden = true;
        lbImg.removeAttribute("src");
        lbWrap.classList.remove("is-ready");
        lbThumbs.innerHTML = "";
      }, 380);
      if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
    }

    /* make gallery cards and the home memories strip open the lightbox */
    $$(".gallery-grid .event-card").forEach(function (card) {
      card.setAttribute("data-lightbox", "memories");
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
      const title = $("h2", card);
      const img = $("img", card);
      if (!card.dataset.caption) card.dataset.caption = img ? img.alt : "";
      card.setAttribute("aria-label", "View larger image: " + (title ? title.textContent : (img ? img.alt : "")));
    });
    $$(".gallery-strip .g-item").forEach(function (fig) {
      fig.setAttribute("data-lightbox", "memories-home");
      fig.setAttribute("tabindex", "0");
      fig.setAttribute("role", "button");
      const img = $("img", fig);
      if (!fig.dataset.caption) fig.dataset.caption = img ? img.alt : "";
      fig.setAttribute("aria-label", "View larger photo: " + (img ? img.alt : ""));
    });

    document.addEventListener("click", function (e) {
      const trigger = e.target.closest("[data-lightbox]");
      if (!trigger || lb.contains(trigger)) return;
      if (strip && strip.dataset.justDragged) return;
      e.preventDefault();
      lbOpen(trigger);
    });
    lb.addEventListener("click", function (e) {
      if (e.target.closest("[data-lb-close]")) lbClose();
      else if (e.target.closest("[data-lb-prev]")) lbStep(-1);
      else if (e.target.closest("[data-lb-next]")) lbStep(1);
    });
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) {
        if ((e.key === "Enter" || e.key === " ") && document.activeElement && document.activeElement.matches && document.activeElement.matches("[data-lightbox]")) {
          e.preventDefault();
          lbOpen(document.activeElement);
        }
        return;
      }
      if (e.key === "Escape") { e.preventDefault(); lbClose(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); lbStep(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); lbStep(-1); }
      else if (e.key === "Tab") {
        const focusables = $$("button, [href]", lbShell).filter(function (el) { return el.offsetParent !== null; });
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    /* swipe left / right on touch screens */
    lbShell.addEventListener("pointerdown", function (e) { lbTouchX = e.clientX; });
    lbShell.addEventListener("pointerup", function (e) {
      if (lbTouchX === null) return;
      const dx = e.clientX - lbTouchX;
      lbTouchX = null;
      if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1);
    });
  }

  /* ---------- drifting dots (contact + journal heroes) ---------- */
  function initDots(canvas) {
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;
    const COLORS = ["#1694cb", "#b23153", "#7dc9d0", "#087c7e", "#efacc0"];
    const animate = !reduceMotion;
    let W = 0, H = 0, mx = -999, my = -999, P = [], raf = 0, visible = true;
    function size() {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = W * d; canvas.height = H * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      const n = W < 800 ? 38 : 76;
      P = Array.from({ length: n }, function (_, i) {
        return { x: Math.random() * W, y: Math.random() * H, r: 2 + Math.random() * 3.5, c: COLORS[i % COLORS.length], s: 0.18 + Math.random() * 0.45, a: Math.random() * 6 };
      });
    }
    function draw() {
      if (document.documentElement.classList.contains("motion-off")) { raf = 0; return; }
      g.clearRect(0, 0, W, H);
      g.globalAlpha = 0.55;
      for (const p of P) {
        p.a += 0.004; p.y -= p.s;
        if (p.y < -12) p.y = H + 12;
        let x = p.x + Math.sin(p.a) * 28, y = p.y;
        const dx = x - mx, dy = y - my, dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 110) { x += (dx / dist) * (110 - dist) * 0.5; y += (dy / dist) * (110 - dist) * 0.5; }
        g.fillStyle = p.c;
        g.beginPath(); g.arc(x, y, p.r, 0, 6.3); g.fill();
      }
      if (animate && visible) raf = requestAnimationFrame(draw);
    }
    function start() { if (animate && visible && !raf && !document.documentElement.classList.contains("motion-off")) raf = requestAnimationFrame(draw); }
    function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }
    size();
    if (!animate) { draw(); return; }
    window.addEventListener("resize", size);
    window.addEventListener("pointermove", function (e) {
      const r = canvas.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
    }, { passive: true });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) start(); else stop(); }, { threshold: 0 }).observe(canvas);
    }
    document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); else start(); });
    document.addEventListener("hfv-motion-change", function () { if (document.documentElement.classList.contains("motion-off")) stop(); else start(); });
    start();
  }
  /* ---------- service-matched hero dots + badge for all inner pages ---------- */
  const pageHeroEl = $(".page-hero");
  if (pageHeroEl) {
    if (!pageHeroEl.querySelector(".cf-dots")) {
      const dotsCanvas = document.createElement("canvas");
      dotsCanvas.className = "cf-dots";
      dotsCanvas.id = "pageDots";
      dotsCanvas.setAttribute("aria-hidden", "true");
      pageHeroEl.insertBefore(dotsCanvas, pageHeroEl.firstChild);
    }
    const copyEl = pageHeroEl.querySelector(".page-hero-copy");
    if (copyEl && !copyEl.querySelector(".sv-badge") && !/\barch-/.test(pageHeroEl.className)) {
      const key = (window.location.pathname + " " + document.title).toLowerCase();
      let bg = "linear-gradient(135deg, #287c9a, #b23153)";
      let svg = '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>';
      if (/school|education|child|youth|ngo-for-under/.test(key)) {
        bg = "linear-gradient(135deg, #287c9a, #b23153)";
        svg = '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>';
      } else if (/cup-of-happiness|meena|food/.test(key)) {
        bg = "linear-gradient(135deg, #1694cb, #087c7e)";
        svg = '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" x2="6" y1="2" y2="4"/><line x1="10" x2="10" y1="2" y2="4"/><line x1="14" x2="14" y1="2" y2="4"/>';
      } else if (/clinic|blood|life/.test(key)) {
        bg = "linear-gradient(135deg, #ed2f59, #c91842)";
        svg = '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>';
      } else if (/paws|dog/.test(key)) {
        bg = "linear-gradient(135deg, #0f9aa0, #1fb4d6)";
        svg = '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.045Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>';
      } else if (/awards/.test(key)) {
        bg = "linear-gradient(135deg, #287c9a, #b23153)";
        svg = '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>';
      } else if (/gallery|news|print/.test(key)) {
        bg = "linear-gradient(135deg, #0f9aa0, #ed2f59)";
        svg = '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>';
      } else if (/corporate|csr|spartans|join|volunteer/.test(key)) {
        bg = "linear-gradient(135deg, #14142b, #0f9aa0)";
        svg = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>';
      }
      const badge = document.createElement("div");
      badge.className = "sv-badge";
      badge.style.background = bg;
      badge.setAttribute("aria-hidden", "true");
      badge.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + svg + '</svg>';
      const h1 = copyEl.querySelector("h1");
      const target = copyEl.querySelector(".eyebrow") || h1;
      if (target) copyEl.insertBefore(badge, target);
    }
  }

  initDots($("#contactDots"));
  initDots($("#pageDots"));
  initDots($("#spartanDots"));
  initDots($("#journalDots"));
  initDots($("#postDots"));
  initDots($("#aboutDots"));
  initDots($("#insightsDots"));
  initDots($("#insightDots"));

  /* ---------- contact page ---------- */
  const contactForm = $("#contactForm");
  if (contactForm) {
    const EMAIL = "info@happyfacesvadodara.com";
    const face = $("#contactFace");
    const pupils = [$("#cfP1"), $("#cfP2")].filter(Boolean);
    if (face && pupils.length) {
      window.addEventListener("pointermove", function (e) {
        const r = face.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height * 0.41;
        const a = Math.atan2(e.clientY - cy, e.clientX - cx);
        const d = Math.min(8, Math.hypot(e.clientX - cx, e.clientY - cy) / 40);
        const tx = (Math.cos(a) * d).toFixed(2), ty = (Math.sin(a) * d).toFixed(2);
        pupils.forEach(function (p) { p.setAttribute("transform", "translate(" + tx + " " + ty + ")"); });
      }, { passive: true });
    }
    const F = { name: $("#cfName"), phone: $("#cfPhone"), mail: $("#cfMail"), msg: $("#cfMsg"), why: $("#cfWhy") };
    const mouthEl = $("#cfMouth");
    function cval() {
      return {
        n: F.name ? F.name.value.trim() : "", p: F.phone ? F.phone.value.trim() : "",
        m: F.mail ? F.mail.value.trim() : "", g: F.msg ? F.msg.value.trim() : "",
        w: F.why ? F.why.value : ""
      };
    }
    function mouth() {
      if (!mouthEl) return;
      const v = cval();
      const k = [v.n, (v.p || v.m), v.g].filter(Boolean).length / 3;
      const y = 128 - k * 6;
      mouthEl.setAttribute("d", "M55 " + y + " Q100 " + (130 + k * 48) + " 145 " + y);
    }
    [F.name, F.phone, F.mail, F.msg].forEach(function (el) { if (el) el.addEventListener("input", mouth); });
    mouth();
    const toast = $("#contactToast");
    let toastT = 0;
    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add("is-on");
      clearTimeout(toastT);
      toastT = setTimeout(function () { toast.classList.remove("is-on"); }, 1900);
    }
    function fallbackCopy(text) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch (err) {}
      ta.remove();
    }
    $$(".cf-cp").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        const v = btn.getAttribute("data-copy") || "";
        function done() { showToast("Copied: " + v); }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(v).then(done, function () { fallbackCopy(v); done(); });
        } else { fallbackCopy(v); done(); }
      });
    });
    function setErr(el, msg) {
      const fd = el ? el.closest(".cf-fd") : null;
      if (!fd) return;
      fd.classList.add("is-err");
      let s = fd.querySelector(".cf-err");
      if (!s) { s = document.createElement("small"); s.className = "cf-err"; fd.appendChild(s); }
      s.textContent = msg;
    }
    function clearErrs() {
      $$(".cf-fd.is-err", contactForm).forEach(function (fd) {
        fd.classList.remove("is-err");
        const s = fd.querySelector(".cf-err"); if (s) s.remove();
      });
    }
    function check() {
      clearErrs();
      const v = cval();
      let ok = true;
      if (v.n.length < 2) { setErr(F.name, "Please tell us your name"); ok = false; }
      if (!v.p && !v.m) { setErr(F.phone, "Add a phone or an email"); ok = false; }
      else {
        if (v.p && v.p.replace(/\D/g, "").length < 8) { setErr(F.phone, "Enter a valid phone number"); ok = false; }
        if (v.m && !/^\S+@\S+\.\S+$/.test(v.m)) { setErr(F.mail, "Enter a valid email"); ok = false; }
      }
      if (v.g.length < 5) { setErr(F.msg, "Write a short message"); ok = false; }
      if (!ok) {
        const first = contactForm.querySelector(".cf-fd.is-err input, .cf-fd.is-err textarea");
        if (first) first.focus();
      }
      return ok;
    }
    function waText() {
      const v = cval();
      return "Hi Happy Faces, I am " + v.n + ". " + v.w + ".\n" + v.g + "\nContact: " + [v.p, v.m].filter(Boolean).join(" / ");
    }
    function mailHref() {
      return "mailto:" + EMAIL + "?subject=" + encodeURIComponent("Message from " + (cval().n || "the website")) + "&body=" + encodeURIComponent(waText());
    }
    function burst(x, y) {
      const colors = ["#ed2f59", "#fb8e28", "#19c4c6", "#14142b", "#ff8fb1"];
      for (let i = 0; i < 26; i++) {
        const s = document.createElement("i");
        const size = 7 + Math.random() * 4;
        s.style.cssText = "position:fixed;width:" + size + "px;height:" + (size + 5) + "px;z-index:99;pointer-events:none;border-radius:2px;left:" + x + "px;top:" + y + "px;background:" + colors[i % colors.length];
        document.body.appendChild(s);
        const a = Math.random() * Math.PI * 2, d = 70 + Math.random() * 150;
        let anim = null;
        if (s.animate) {
          anim = s.animate([
            { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
            { transform: "translate(" + (Math.cos(a) * d) + "px," + (Math.sin(a) * d + 90) + "px) rotate(" + (Math.random() * 720) + "deg) scale(.4)", opacity: 0 }
          ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.3,1)" });
          anim.onfinish = function () { s.remove(); };
        }
        setTimeout(function () { s.remove(); }, 1600);
      }
    }
    const thanks = $("#contactThanks");
    const again = $("#contactAgain");
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!check()) return;
      window.open("https://wa.me/919925540744?text=" + encodeURIComponent(waText()), "_blank", "noopener");
      contactForm.hidden = true;
      if (thanks) {
        thanks.hidden = false;
        thanks.classList.remove("is-on"); void thanks.offsetWidth; thanks.classList.add("is-on");
        if (!reduceMotion) { const r = thanks.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + 70); }
        thanks.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      }
    });
    const emailLink = $("#cfEmail");
    if (emailLink) {
      emailLink.addEventListener("click", function (e) {
        if (!check()) { e.preventDefault(); return; }
        emailLink.setAttribute("href", mailHref());
      });
    }
    if (again) {
      again.addEventListener("click", function () {
        if (thanks) { thanks.hidden = true; thanks.classList.remove("is-on"); }
        contactForm.hidden = false;
        contactForm.reset();
        clearErrs(); mouth();
        if (F.name) F.name.focus();
      });
    }
  }

  /* ---------- journal / blog hub ---------- */
  const jnGrid = $("#journalGrid");
  if (jnGrid) {
    const cards = $$(".jn-card", jnGrid);
    const jnCount = $("#journalCount");
    const jnEmpty = $("#journalEmpty");
    const jnSearch = $("#journalSearch");
    const jnBtns = $$(".jn-filters button");
    const total = cards.length;
    let curCat = "all", term = "";
    function jnApply(animate) {
      let n = 0, first = null;
      cards.forEach(function (c) {
        const ok = (curCat === "all" || c.getAttribute("data-c") === curCat) && (c.getAttribute("data-s") || "").indexOf(term) !== -1;
        const was = !c.hidden;
        c.hidden = !ok;
        if (ok) {
          n++;
          if (!first) first = c;
          if (animate && !was) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }
        }
      });
      cards.forEach(function (c) { c.classList.toggle("jn-ft", c === first); });
      if (jnCount) {
        let txt = n + (n === 1 ? " story" : " stories");
        if (n !== total) txt += " of " + total + " on this page";
        jnCount.textContent = txt;
      }
      if (jnEmpty) jnEmpty.hidden = n !== 0;
    }
    jnBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        curCat = b.getAttribute("data-f") || "all";
        jnBtns.forEach(function (x) { const on = x === b; x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
        jnApply(true);
      });
    });
    if (jnSearch) jnSearch.addEventListener("input", function () { term = jnSearch.value.trim().toLowerCase(); jnApply(true); });
    cards.forEach(function (c) { c.addEventListener("animationend", function () { c.classList.remove("pop"); }); });
    if (!reduceMotion && window.matchMedia("(hover: hover)").matches) {
      cards.forEach(function (c) {
        c.addEventListener("pointermove", function (e) {
          if (e.pointerType === "touch") return;
          const r = c.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
          c.style.transition = "box-shadow .3s";
          c.style.transform = "rotateY(" + (x * 7).toFixed(2) + "deg) rotateX(" + (-y * 7).toFixed(2) + "deg) translateY(-6px)";
        });
        c.addEventListener("pointerleave", function () { c.style.transition = "transform .5s, box-shadow .3s"; c.style.transform = ""; });
      });
    }
  }

  /* ---------- blog post page (TOC, smile progress, share) ---------- */
  const postAr = $("#postArticle");
  if (postAr) {
    const toc = $("#postToc");
    const heads = $$("h2", postAr).filter(function (h) { return !h.closest(".bp-cta"); });
    const links = [];
    if (toc && heads.length) {
      heads.forEach(function (h, i) {
        if (!h.id) h.id = "bp-h" + i;
        const a = document.createElement("a");
        a.href = "#" + h.id;
        a.textContent = h.textContent;
        toc.appendChild(a);
        links.push(a);
      });
    }
    const pcEl = $("#postPc");
    const mouthEl = $("#postMouth");
    let postTick = false;
    function postProg() {
      postTick = false;
      const r = postAr.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (-r.top + window.innerHeight * 0.3) / Math.max(1, r.height)));
      if (pcEl) pcEl.textContent = Math.round(k * 100) + "%";
      if (mouthEl) {
        const y = (64 - k * 4).toFixed(1), mid = (64 + k * 36).toFixed(1);
        mouthEl.setAttribute("d", "M30 " + y + " Q50 " + mid + " 70 " + y);
      }
      let cur = 0;
      heads.forEach(function (h, i) { if (h.getBoundingClientRect().top < window.innerHeight * 0.4) cur = i; });
      links.forEach(function (a, i) { a.classList.toggle("is-on", i === cur); });
    }
    window.addEventListener("scroll", function () {
      if (!postTick) { postTick = true; window.requestAnimationFrame(postProg); }
    }, { passive: true });
    window.addEventListener("resize", postProg);
    postProg();

    const postToastEl = $("#postToast");
    let postToastT = 0;
    function showPostToast(msg) {
      if (!postToastEl) return;
      postToastEl.textContent = msg;
      postToastEl.classList.add("is-on");
      clearTimeout(postToastT);
      postToastT = setTimeout(function () { postToastEl.classList.remove("is-on"); }, 1800);
    }
    const copyBtn = $("#postCopy");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        const done = function () { showPostToast("Link copied"); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).then(done, function () {
            const ta = document.createElement("textarea");
            ta.value = window.location.href; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta); ta.select();
            try { document.execCommand("copy"); } catch (err) {}
            ta.remove(); done();
          });
        } else {
          done();
        }
      });
    }
    const waBtn = $("#postWa");
    if (waBtn) {
      const titleEl = $(".bp-title");
      waBtn.href = "https://wa.me/?text=" + encodeURIComponent((titleEl ? titleEl.textContent : document.title) + " " + window.location.href);
    }
  }

  /* ---------- about page: photo parallax ---------- */
  const spEls = $$("[data-sp]");
  if (spEls.length && !reduceMotion) {
    let spTick = false;
    function spUpdate() {
      spTick = false;
      const vh = window.innerHeight;
      spEls.forEach(function (el) {
        const r = el.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          const k = parseFloat(el.getAttribute("data-sp")) || 0;
          el.style.transform = "translateY(" + ((r.top + r.height / 2 - vh / 2) * k).toFixed(1) + "px)";
        }
      });
    }
    window.addEventListener("scroll", function () {
      if (!spTick) { spTick = true; window.requestAnimationFrame(spUpdate); }
    }, { passive: true });
    window.addEventListener("resize", spUpdate);
    spUpdate();
  }

  /* ---------- insights hub: featured rotator, topic filter, flip cards ---------- */
  const inGrid = $("#inGrid");
  if (inGrid) {
    const inCards = $$(".in-fc", inGrid);
    const inBtns = $$("#inFilters button");
    const featBox = $("#inFeatIn");
    const featCat = $("#inFeatCat");
    const featTitle = $("#inFeatTitle");
    const featText = $("#inFeatText");
    const featBar = $("#inFeatBar");
    let inIdx = 0;
    function inShow(i) {
      if (!inCards.length) return;
      inIdx = ((i % inCards.length) + inCards.length) % inCards.length;
      const c = inCards[inIdx];
      if (featCat) featCat.textContent = (c.getAttribute("data-cat") || "").toUpperCase() + " \u00b7 INSIGHT " + (inIdx + 1) + "/" + inCards.length;
      if (featTitle) {
        featTitle.textContent = "";
        const a = document.createElement("a");
        a.href = c.getAttribute("data-href") || "#";
        a.textContent = c.getAttribute("data-title") || "";
        featTitle.appendChild(a);
      }
      if (featText) featText.textContent = c.getAttribute("data-excerpt") || "";
      if (featBox) { featBox.classList.remove("is-anim"); void featBox.offsetWidth; featBox.classList.add("is-anim"); }
      if (featBar) { featBar.classList.remove("is-run"); void featBar.offsetWidth; featBar.classList.add("is-run"); }
    }
    if (featBox && !reduceMotion) {
      window.setInterval(function () { inShow(inIdx + 1); }, 5000);
    }
    inBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        const cur = b.getAttribute("data-f") || "all";
        inBtns.forEach(function (x) {
          const on = x === b;
          x.classList.toggle("is-on", on);
          x.setAttribute("aria-pressed", on ? "true" : "false");
        });
        inCards.forEach(function (c) {
          const ok = cur === "all" || c.getAttribute("data-c") === cur;
          c.classList.toggle("is-hide", !ok);
          c.classList.remove("is-flip", "is-pop");
          c.setAttribute("aria-pressed", "false");
          if (ok) {
            c.classList.add("is-in");
            void c.offsetWidth;
            c.classList.add("is-pop");
          }
        });
      });
    });
    inCards.forEach(function (c) {
      function flip() {
        const on = c.classList.toggle("is-flip");
        c.setAttribute("aria-pressed", on ? "true" : "false");
      }
      c.addEventListener("click", function (e) { if (e.target.closest("a")) return; flip(); });
      c.addEventListener("keydown", function (e) {
        if (e.target !== c) return;
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
      });
    });
  }

  /* ---------- insight article page: stat counter, highlights, carousel, share ---------- */
  const inArt = $("#insightArticle");
  if (inArt) {
    const big = $("#inBig");
    if (big && big.getAttribute("data-n")) {
      const v = parseInt(big.getAttribute("data-n"), 10) || 0;
      if (reduceMotion) {
        big.textContent = v.toLocaleString("en-IN") + "+";
      } else if ("IntersectionObserver" in window) {
        const bo = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (!e.isIntersecting) return;
            bo.disconnect();
            const t0 = performance.now();
            (function f(now) {
              const k = Math.min((now - t0) / 1800, 1);
              big.textContent = Math.round(v * (1 - Math.pow(1 - k, 4))).toLocaleString("en-IN") + "+";
              if (k < 1) window.requestAnimationFrame(f);
            })(t0);
          });
        }, { threshold: 0.4 });
        bo.observe(big);
      }
    }
    const strongs = $$("strong", inArt);
    if (strongs.length) {
      if (reduceMotion || !("IntersectionObserver" in window)) {
        strongs.forEach(function (s) { s.classList.add("is-on"); });
      } else {
        const so = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            if (e.isIntersecting) { e.target.classList.add("is-on"); so.unobserve(e.target); }
          });
        }, { threshold: 0.9 });
        strongs.forEach(function (s) { so.observe(s); });
      }
    }
    const inSc = $("#inSc");
    if (inSc) {
      const pv = $("#inPrev");
      const nxb = $("#inNext");
      if (pv) pv.addEventListener("click", function () { inSc.scrollBy({ left: -inSc.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" }); });
      if (nxb) nxb.addEventListener("click", function () { inSc.scrollBy({ left: inSc.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" }); });
      $$(".in-fc", inSc).forEach(function (c) {
        function flip() {
          const on = c.classList.toggle("is-flip");
          c.setAttribute("aria-pressed", on ? "true" : "false");
        }
        c.addEventListener("click", function (e) { if (e.target.closest("a")) return; flip(); });
        c.addEventListener("keydown", function (e) {
          if (e.target !== c) return;
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); }
        });
      });
    }
    const ipToast = $("#ipToast");
    let ipToastT = 0;
    function showIpToast(msg) {
      if (!ipToast) return;
      ipToast.textContent = msg;
      ipToast.classList.add("is-on");
      clearTimeout(ipToastT);
      ipToastT = setTimeout(function () { ipToast.classList.remove("is-on"); }, 1700);
    }
    const ipCopy = $("#ipCopy");
    if (ipCopy) {
      ipCopy.addEventListener("click", function () {
        const done = function () { showIpToast("Link copied"); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(window.location.href).then(done, function () {
            const ta = document.createElement("textarea");
            ta.value = window.location.href; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
            document.body.appendChild(ta); ta.select();
            try { document.execCommand("copy"); } catch (err) {}
            ta.remove(); done();
          });
        } else { done(); }
      });
    }
    const ipWa = $("#ipWa");
    if (ipWa) {
      const tEl = $(".ip-title");
      ipWa.href = "https://wa.me/?text=" + encodeURIComponent((tEl ? tEl.textContent : document.title) + " " + window.location.href);
    }
  }

  /* ---------- initial paint ---------- */
  onScroll();
})();
