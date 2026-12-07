(function () {
  'use strict';

  const CONFIG = window.INVITE_CONFIG || {};
  const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function showToast(msg) {
    const el = qs('#toast');
    if (!el || !msg) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(el._timer);
    el._timer = setTimeout(() => {
      el.hidden = true;
    }, 3200);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str == null ? '' : String(str);
    return div.innerHTML;
  }

  /**
   * Reusable lightweight horizontal touch swipe detector for mobile carousels & cards.
   */
  function addHorizontalSwipe(target, onNext, onPrev) {
    if (!target) return;
    let startX = 0;
    let startY = 0;

    target.addEventListener('touchstart', (e) => {
      if (e.changedTouches.length !== 1) return;
      startX = e.changedTouches[0].clientX;
      startY = e.changedTouches[0].clientY;
    }, { passive: true });

    target.addEventListener('touchend', (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) < 38 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      if (dx < 0) onNext();
      else onPrev();
    }, { passive: true });
  }

  /* --------------------------------------------------------------------------
     1. CONFIG BINDINGS & URL PERSONALIZATION (?to=GuestName)
     -------------------------------------------------------------------------- */
  function initConfigBindings() {
    const couple = CONFIG.couple || {};
    const portraits = CONFIG.portraits || {};

    const brideImg = qs('#portrait-bride');
    const groomImg = qs('#portrait-groom');
    if (brideImg && portraits.bride) brideImg.src = portraits.bride;
    if (groomImg && portraits.groom) groomImg.src = portraits.groom;

    qsa('[data-field="bride"]').forEach((el) => {
      if (couple.bride) el.textContent = couple.bride;
    });
    qsa('[data-field="groom"]').forEach((el) => {
      if (couple.groom) el.textContent = couple.groom;
    });
    qsa('[data-field="sacredHeader"]').forEach((el) => {
      if (couple.sacredHeader) el.textContent = couple.sacredHeader;
    });
    qsa('[data-field="hashtag"]').forEach((el) => {
      if (couple.hashtag) el.textContent = couple.hashtag;
    });

    const params = new URLSearchParams(window.location.search);
    const guestName = (params.get('to') || params.get('guest') || '').trim();
    if (guestName) {
      const cleanName = guestName.slice(0, 48);
      const coverGuest = qs('#cover-guest-greeting');
      const heroBanner = qs('#hero-personal-banner');
      const heroName = qs('#hero-personal-name');

      if (coverGuest) {
        coverGuest.textContent = `For ${cleanName}`;
        coverGuest.hidden = false;
      }
      if (heroBanner && heroName) {
        heroName.textContent = cleanName;
        heroBanner.hidden = false;
      }
    }
  }

  /* --------------------------------------------------------------------------
     2. AMBIENT FLOATING ROSE PETAL FIELD
     -------------------------------------------------------------------------- */
  function initPetalField() {
    const field = qs('#petal-field');
    if (!field || REDUCED_MOTION) return;

    const colors = ['#e88d9f', '#f4b5be', '#cf6479', '#dfb56b'];
    const count = window.innerWidth < 640 ? 7 : 15;
    const slotWidth = 100 / count;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const size = 14 + ((i * 5) % 12);
      const jitter = ((i % 3) - 1) * (count < 10 ? 2.4 : 1.6);
      const left = Math.min(96, Math.max(1, (i + 0.5) * slotWidth + jitter));
      svg.setAttribute('viewBox', '0 0 26 34');
      svg.setAttribute('class', 'im-petal-field__petal');
      svg.style.width = `${size}px`;
      svg.style.height = `${Math.round(size * 1.25)}px`;
      svg.style.left = `${left}%`;
      svg.style.animationDuration = `${10 + (i % 6) * 2.1}s`;
      svg.style.animationDelay = `${-((i * 1.7) % 14)}s`;
      svg.style.setProperty('--im-petal-drift', `${(i % 2 === 0 ? 1 : -1) * (28 + (i % 5) * 16)}px`);
      svg.style.setProperty('--im-petal-rotate', `${(i % 2 === 0 ? 1 : -1) * (320 + i * 32)}deg`);

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M14,2 C22,5 26,15 21,25 C16,33 5,32 2,22 C0,14 5,5 14,2 Z');
      path.setAttribute('fill', colors[i % colors.length]);
      path.setAttribute('opacity', '0.72');
      svg.appendChild(path);
      frag.appendChild(svg);
    }

    field.appendChild(frag);
  }

  /* --------------------------------------------------------------------------
     3. EMBOSSED ENVELOPE OPENER & REPLAY LOGIC
     -------------------------------------------------------------------------- */
  function initCoverEnvelope(musicController) {
    const cover = qs('#cover-stage');
    const hero = qs('#hero');
    const revealBtn = qs('#cover-reveal-btn');
    const silentBtn = qs('#cover-silent-btn');
    const skipBtn = qs('#cover-skip-btn');
    const sparksWrap = qs('#cover-sparks');
    const replayBtn = qs('#footer-replay-cover');

    if (!cover || !hero) return;

    let openTimers = [];
    let scrollHintTimer = null;
    let userScrolledEarly = false;

    function clearOpenTimers() {
      openTimers.forEach((id) => window.clearTimeout(id));
      openTimers = [];
    }

    function cancelScrollHint() {
      userScrolledEarly = true;
      if (scrollHintTimer) {
        window.clearTimeout(scrollHintTimer);
        scrollHintTimer = null;
      }
    }

    ['wheel', 'touchmove', 'keydown'].forEach((evt) => {
      window.addEventListener(evt, cancelScrollHint, { passive: true, once: true });
    });

    function scheduleScrollHint() {
      if (REDUCED_MOTION || userScrolledEarly) return;
      if (scrollHintTimer) window.clearTimeout(scrollHintTimer);
      scrollHintTimer = window.setTimeout(() => {
        if (document.body.classList.contains('is-locked') || window.scrollY > 30 || userScrolledEarly) return;
        window.scrollTo({ top: 56, behavior: 'smooth' });
        window.setTimeout(() => {
          if (window.scrollY <= 84 && !userScrolledEarly) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 720);
      }, 4200);
    }

    function spawnWaxSparks() {
      if (!sparksWrap || REDUCED_MOTION) return;
      sparksWrap.innerHTML = '';
      const count = window.innerWidth < 640 ? 14 : 20;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i += 1) {
        const spark = document.createElement('span');
        spark.className = 'im-cover-spark';
        const angleSpread = ((i / Math.max(1, count - 1)) - 0.5) * 190;
        const size = 4 + (i % 4) * 2.5;
        spark.style.width = `${size}px`;
        spark.style.height = `${size}px`;
        spark.style.setProperty('--dx', `${Math.round(angleSpread)}px`);
        spark.style.setProperty('--dy', `${-Math.round(75 + (i % 5) * 28)}px`);
        spark.style.setProperty('--dur', `${(1.85 + (i % 5) * 0.32).toFixed(2)}s`);
        spark.style.setProperty('--delay', `${(0.08 + (i % 7) * 0.22).toFixed(2)}s`);
        frag.appendChild(spark);
      }
      sparksWrap.appendChild(frag);
    }

    function hideSkipBtn() {
      if (!skipBtn) return;
      skipBtn.classList.remove('is-visible');
      skipBtn.hidden = true;
    }

    function revealHeroAndDissolve() {
      document.body.classList.remove('is-locked');
      hero.classList.add('is-opened');
      cover.classList.add('is-closing');
      hideSkipBtn();
      scheduleScrollHint();
    }

    function openInvitation(withMusic) {
      if (cover.classList.contains('is-opening') || cover.classList.contains('is-closing')) return;
      cover.classList.add('is-opening');

      if (withMusic && musicController) {
        musicController.play();
      }

      if (REDUCED_MOTION) {
        revealHeroAndDissolve();
        cover.hidden = true;
        return;
      }

      spawnWaxSparks();

      // Show discreet Skip pill mid-ceremony
      if (skipBtn) {
        openTimers.push(window.setTimeout(() => {
          skipBtn.hidden = false;
          window.requestAnimationFrame(() => skipBtn.classList.add('is-visible'));
        }, 850));
      }

      // Unhurried ~4.65s 4-flap lotus unsealing + inner sanctuary reveal + 1.25s sunlit dissolve (~5.95s total)
      openTimers.push(window.setTimeout(() => {
        revealHeroAndDissolve();
      }, 4650));

      openTimers.push(window.setTimeout(() => {
        cover.hidden = true;
        if (sparksWrap) sparksWrap.innerHTML = '';
      }, 5950));
    }

    function finishViaSkip() {
      if (!cover.classList.contains('is-opening') || cover.classList.contains('is-closing')) return;
      clearOpenTimers();
      revealHeroAndDissolve();
      openTimers.push(window.setTimeout(() => {
        cover.hidden = true;
        if (sparksWrap) sparksWrap.innerHTML = '';
      }, 1250));
    }

    if (revealBtn) {
      revealBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openInvitation(true);
      });
    }

    if (skipBtn) {
      skipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        finishViaSkip();
      });
    }

    cover.addEventListener('click', (e) => {
      if (e.target.closest('#cover-skip-btn')) return;
      openInvitation(true);
    });

    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        clearOpenTimers();
        if (scrollHintTimer) window.clearTimeout(scrollHintTimer);
        userScrolledEarly = false;
        hideSkipBtn();
        if (sparksWrap) sparksWrap.innerHTML = '';
        window.scrollTo({ top: 0, behavior: 'auto' });
        cover.hidden = false;
        cover.classList.remove('is-closing', 'is-opening');
        document.body.classList.add('is-locked');
        hero.classList.remove('is-opened');
        hero.style.setProperty('--im-palace-cover', '0');
      });
    }
  }

  /* --------------------------------------------------------------------------
     4. STICKY PALACE HERO PARALLAX, BOTANICAL LEAVES & SCROLL CURTAIN EFFECT
     -------------------------------------------------------------------------- */
  function initHeroFallingLeaves() {
    const wrap = qs('#hero-leaves');
    if (!wrap || REDUCED_MOTION) return;

    const colors = ['#c9a55d', '#e4b7c0', '#b58d46', '#d88c9a'];
    const count = window.innerWidth < 640 ? 6 : 10;
    const frag = document.createDocumentFragment();

    for (let i = 0; i < count; i += 1) {
      const leaf = document.createElement('div');
      leaf.className = 'im-hero-leaf';
      leaf.style.left = `${(6 + i * 9.5 + (i % 3) * 2.5) % 92}%`;
      leaf.style.setProperty('--fall-dur', `${11 + (i % 5) * 2.1}s`);
      leaf.style.setProperty('--fall-delay', `${-((i * 1.9) % 12)}s`);
      leaf.style.setProperty('--fall-drift', `${(i % 2 === 0 ? 1 : -1) * (24 + (i % 4) * 14)}px`);

      const sway = document.createElement('span');
      sway.className = 'im-hero-leaf__sway';
      sway.style.setProperty('--sway-dur', `${3.4 + (i % 4) * 0.7}s`);

      const spin = document.createElement('span');
      spin.className = 'im-hero-leaf__spin';
      spin.style.setProperty('--spin-dur', `${4.1 + (i % 3) * 1.1}s`);

      const sz = 14 + (i % 4) * 4;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 28 28');
      svg.setAttribute('width', String(sz));
      svg.setAttribute('height', String(sz));

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M14 2 C21 6 25 14 20 22 C16 27 8 26 5 19 C3 12 7 6 14 2 Z');
      path.setAttribute('fill', colors[i % colors.length]);
      path.setAttribute('opacity', '0.78');

      svg.appendChild(path);
      spin.appendChild(svg);
      sway.appendChild(spin);
      leaf.appendChild(sway);
      frag.appendChild(leaf);
    }

    wrap.appendChild(frag);
  }

  function initHeroPalaceParallax() {
    const hero = qs('#hero');
    if (!hero) return;

    const layers = qsa('[data-depth]', hero);
    const scrollNextBtn = qs('[data-scroll-next-section]', hero);
    const quickNav = qs('#quick-nav');
    const coverStage = qs('#cover-stage');

    if (scrollNextBtn) {
      scrollNextBtn.addEventListener('click', () => {
        const next = qs('#invitation');
        if (next) next.scrollIntoView({ behavior: 'smooth' });
      });
    }

    function updateStickyCover() {
      const h = hero.offsetHeight || window.innerHeight;
      const ratio = Math.min(1, Math.max(0, window.scrollY / h));
      hero.style.setProperty('--im-palace-cover', ratio.toFixed(3));
      hero.classList.toggle('is-covered', ratio >= 0.99);
      if (quickNav) {
        const isCoverHidden = coverStage ? coverStage.hidden : true;
        quickNav.classList.toggle('is-visible', isCoverHidden && window.scrollY > h * 0.68);
      }
    }

    window.addEventListener('scroll', updateStickyCover, { passive: true });
    updateStickyCover();

    initHeroFallingLeaves();

    if (REDUCED_MOTION) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = null;
    let heroVisible = true;
    let touchOriginX = null;
    let touchOriginY = null;

    if ('IntersectionObserver' in window) {
      const heroVisObs = new IntersectionObserver(
        (entries) => {
          heroVisible = Boolean(entries[0]?.isIntersecting);
          if (heroVisible && (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002)) {
            if (!rafId) rafId = window.requestAnimationFrame(tickParallax);
          }
        },
        { threshold: 0.05 }
      );
      heroVisObs.observe(hero);
    }

    function tickParallax() {
      if (!heroVisible && window.scrollY > (hero.offsetHeight || window.innerHeight)) {
        rafId = null;
        return;
      }

      currentX += (targetX - currentX) * 0.11;
      currentY += (targetY - currentY) * 0.11;

      layers.forEach((layer) => {
        const depth = parseFloat(layer.dataset.depth) || 1;
        const x = Math.round(currentX * depth * 12 * 2) / 2;
        const y = Math.round(currentY * depth * 9 * 2) / 2;
        layer.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      });

      if (Math.abs(targetX - currentX) > 0.002 || Math.abs(targetY - currentY) > 0.002) {
        rafId = window.requestAnimationFrame(tickParallax);
      } else {
        rafId = null;
      }
    }

    function requestParallaxTick() {
      if (!rafId) rafId = window.requestAnimationFrame(tickParallax);
    }

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      targetX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * -2;
      targetY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * -2;
      requestParallaxTick();
    }, { passive: true });

    hero.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      requestParallaxTick();
    }, { passive: true });

    hero.addEventListener('touchstart', (e) => {
      const touch = e.touches[0];
      if (!touch) return;
      touchOriginX = touch.clientX;
      touchOriginY = touch.clientY;
    }, { passive: true });

    hero.addEventListener('touchmove', (e) => {
      const touch = e.touches[0];
      if (!touch || touchOriginX === null) return;
      targetX = Math.max(-0.85, Math.min(0.85, (touch.clientX - touchOriginX) / 140));
      targetY = Math.max(-0.85, Math.min(0.85, (touch.clientY - touchOriginY) / 140));
      requestParallaxTick();
    }, { passive: true });

    hero.addEventListener('touchend', () => {
      touchOriginX = null;
      touchOriginY = null;
      targetX = 0;
      targetY = 0;
      requestParallaxTick();
    }, { passive: true });

    if (typeof window.DeviceOrientationEvent !== 'undefined') {
      window.addEventListener('deviceorientation', (e) => {
        if (!heroVisible || e.gamma === null || e.beta === null) return;
        targetX = Math.max(-0.85, Math.min(0.85, (e.gamma || 0) / 30));
        targetY = Math.max(-0.85, Math.min(0.85, ((e.beta || 45) - 45) / 30));
        requestParallaxTick();
      }, { passive: true });
    }
  }

  /* --------------------------------------------------------------------------
     5. SCROLL REVEAL, CLIP-CIRCLE PORTRAITS, COUPLE SPARKLES & UNROLLING SCROLL
     -------------------------------------------------------------------------- */
  function initCoupleSparkles() {
    const sparkleWraps = qsa('.im-couple-profile__sparkles');
    if (!sparkleWraps.length || REDUCED_MOTION) return;

    const coords = [
      [10, 14], [86, 12], [95, 48], [88, 86], [12, 84], [4, 48], [50, 4]
    ];

    sparkleWraps.forEach((wrap, cardIdx) => {
      const frag = document.createDocumentFragment();
      coords.forEach(([xPct, yPct], idx) => {
        const star = document.createElement('span');
        star.className = 'im-couple-sparkle';
        star.style.left = `${xPct}%`;
        star.style.top = `${yPct}%`;
        star.style.setProperty('--tw-dur', `${(2.6 + ((idx + cardIdx) % 4) * 0.55).toFixed(2)}s`);
        star.style.setProperty('--tw-delay', `${(((idx * 0.52) + cardIdx * 0.35) % 2.8).toFixed(2)}s`);

        const sz = 9 + (idx % 3) * 3;
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('width', String(sz));
        svg.setAttribute('height', String(sz));
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', 'M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z');
        p.setAttribute('fill', 'currentColor');
        svg.appendChild(p);
        star.appendChild(svg);
        frag.appendChild(star);
      });
      wrap.appendChild(frag);
    });
  }

  function initScrollRevealAndUnroll() {
    const reveals = qsa('[data-reveal]');
    const clipCircles = qsa('[data-animate="clip-circle"]');
    const scrollWrap = qs('[data-animate="unroll"]');

    initCoupleSparkles();

    if (REDUCED_MOTION || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
      clipCircles.forEach((el) => el.classList.add('is-clipped-open'));
      if (scrollWrap) scrollWrap.classList.add('is-open', 'is-settled');
      return;
    }

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          entry.target.querySelectorAll('[data-animate="clip-circle"]').forEach((c) => {
            c.classList.add('is-clipped-open');
          });
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.14 }
    );
    reveals.forEach((el) => revealObserver.observe(el));

    if (clipCircles.length) {
      const clipObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-clipped-open');
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.14 }
      );
      clipCircles.forEach((el) => clipObserver.observe(el));
    }

    if (scrollWrap) {
      scrollWrap.classList.add('is-armed');
      const unrollObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            scrollWrap.classList.add('is-open');
            window.setTimeout(() => {
              scrollWrap.classList.add('is-settled');
            }, 1900);
            observer.unobserve(entry.target);
          });
        },
        { threshold: 0.18 }
      );
      unrollObserver.observe(scrollWrap);
    }
  }

  /* --------------------------------------------------------------------------
     6. SAVE THE DATE PULL-TASSEL DOORS & CONFETTI COUNTDOWN
     -------------------------------------------------------------------------- */
  function fireFallbackConfettiBurst() {
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:100010';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);

    const colors = ['#721022', '#c9a55d', '#f5e6b8', '#e88d9f', '#8c1d3a'];
    const particles = Array.from({ length: 84 }, (_, idx) => {
      const originX = idx % 3 === 0 ? window.innerWidth * 0.2 : idx % 3 === 1 ? window.innerWidth * 0.5 : window.innerWidth * 0.8;
      const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.15;
      const speed = 7 + Math.random() * 9;
      return {
        x: originX,
        y: window.innerHeight * 0.65,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        w: 7 + Math.random() * 5,
        h: 4 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        color: colors[idx % colors.length],
        life: 1
      };
    });

    function frame() {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = false;
      particles.forEach((p) => {
        if (p.life <= 0.02) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vRot;
        p.life -= 0.011;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      });
      if (alive) {
        window.requestAnimationFrame(frame);
      } else {
        canvas.remove();
      }
    }

    window.requestAnimationFrame(frame);
  }

  function celebrateDoorsOpen() {
    if (REDUCED_MOTION) return;
    if (typeof window.confetti === 'function') {
      const palette = ['#721022', '#c9a55d', '#f5e6b8', '#f3c5cc', '#8c1d3a'];
      window.confetti({ particleCount: 45, spread: 70, origin: { x: 0.5, y: 0.62 }, colors: palette });
      window.setTimeout(() => {
        window.confetti({ particleCount: 32, angle: 60, spread: 58, origin: { x: 0.12, y: 0.68 }, colors: palette });
        window.confetti({ particleCount: 32, angle: 120, spread: 58, origin: { x: 0.88, y: 0.68 }, colors: palette });
      }, 150);
    } else {
      fireFallbackConfettiBurst();
    }
  }

  function initDoorCountdownAndConfetti() {
    const sparkleWrap = qs('.im-door-countdown__sparkles');
    if (sparkleWrap) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 24; i += 1) {
        const dot = document.createElement('span');
        dot.className = 'im-sparkle-dot';
        const sz = 2 + (i % 3);
        dot.style.width = `${sz}px`;
        dot.style.height = `${sz}px`;
        dot.style.left = `${(i * 19 + 7) % 96}%`;
        dot.style.top = `${(i * 23 + 9) % 94}%`;
        dot.style.animationDelay = `${((i * 0.4) % 3).toFixed(2)}s`;
        frag.appendChild(dot);
      }
      sparkleWrap.appendChild(frag);
    }

    // Countdown Ticker
    const grid = qs('[data-countdown]');
    if (grid) {
      const targetTime = new Date(CONFIG.weddingDateISO || grid.dataset.countdown).getTime();
      const daysEl = qs('[data-countdown-days]', grid);
      const hoursEl = qs('[data-countdown-hours]', grid);
      const minsEl = qs('[data-countdown-mins]', grid);
      const secsEl = qs('[data-countdown-secs]', grid);
      const statusNote = qs('#countdown-status-note');

      const setUnit = (el, val) => {
        if (!el) return;
        const formatted = String(val).padStart(2, '0');
        if (el.textContent !== formatted) {
          el.textContent = formatted;
          const ring = el.closest('[data-countdown-pulse]');
          if (ring) {
            ring.classList.remove('im-countdown-tick');
            void ring.offsetWidth;
            ring.classList.add('im-countdown-tick');
          }
        }
      };

      const updateTimer = () => {
        const diff = targetTime - Date.now();
        if (diff <= 0) {
          setUnit(daysEl, 0);
          setUnit(hoursEl, 0);
          setUnit(minsEl, 0);
          setUnit(secsEl, 0);
          if (statusNote) {
            statusNote.textContent = 'The auspicious wedding celebration is here!';
            statusNote.hidden = false;
          }
          return false;
        }
        setUnit(daysEl, Math.floor(diff / 86400000));
        setUnit(hoursEl, Math.floor((diff % 86400000) / 3600000));
        setUnit(minsEl, Math.floor((diff % 3600000) / 60000));
        setUnit(secsEl, Math.floor((diff % 60000) / 1000));
        return true;
      };

      if (updateTimer()) {
        window.setInterval(updateTimer, 1000);
      }
    }

    // Interactive Pull-Down Tassel & Split Doors
    const doorCard = qs('#door-card');
    const pullHandle = qs('[data-door-pull-handle]', doorCard);
    if (!doorCard) return;

    function openDoors() {
      if (doorCard.classList.contains('is-open')) return;
      doorCard.classList.remove('is-dragging');
      doorCard.classList.add('is-open');
      doorCard.setAttribute('aria-expanded', 'true');
      doorCard.style.setProperty('--im-pull-offset', '0px');
      celebrateDoorsOpen();
    }

    doorCard.addEventListener('click', () => openDoors());
    doorCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openDoors();
      }
    });

    if (pullHandle) {
      let dragging = false;
      let startY = 0;

      pullHandle.addEventListener('pointerdown', (e) => {
        if (doorCard.classList.contains('is-open')) return;
        e.stopPropagation();
        dragging = true;
        doorCard.classList.add('is-dragging');
        startY = e.clientY;
        pullHandle.setPointerCapture(e.pointerId);
      });

      pullHandle.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const delta = Math.max(0, Math.min(72, e.clientY - startY));
        doorCard.style.setProperty('--im-pull-offset', `${delta}px`);
        if (delta >= 42) {
          dragging = false;
          openDoors();
        }
      });

      const cancelDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        doorCard.classList.remove('is-dragging');
        if (Math.abs(e.clientY - startY) < 10) {
          openDoors();
        } else {
          doorCard.style.setProperty('--im-pull-offset', '0px');
        }
      };

      pullHandle.addEventListener('pointerup', cancelDrag);
      pullHandle.addEventListener('pointercancel', cancelDrag);
    }
  }

  /* --------------------------------------------------------------------------
     7. FAIRY-LIT SCROLL-DRIVEN POLAROID STACK & LIGHTBOX
     -------------------------------------------------------------------------- */
  function initGalleryStackAndLightbox() {
    const photos = Array.isArray(CONFIG.galleryPhotos) ? CONFIG.galleryPhotos : [];
    const track = qs('#gallery-stack-track');
    const stage = qs('#gallery-stage');
    const counterEl = qs('#stack-counter');
    const prevBtn = qs('#stack-prev-btn');
    const nextBtn = qs('#stack-next-btn');
    const lampsRow = qs('#fairy-lamps-row');

    if (!photos.length || !track || !stage) return;

    track.style.setProperty('--im-stack-count', String(photos.length));

    // Draped Warm Amber Fairy Lights positioned along the SVG quadratic curves
    if (lampsRow) {
      const lampCount = 13;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < lampCount; i += 1) {
        const u = (i + 0.5) / lampCount;
        const svgX = -20 + u * 1480;
        let svgY = 18;
        if (svgX <= 720) {
          const t = (svgX + 20) / 740;
          svgY = (1 - t) * (1 - t) * 6 + 2 * (1 - t) * t * 118 + t * t * 24;
        } else {
          const t = (svgX - 720) / 740;
          svgY = (1 - t) * (1 - t) * 24 + 2 * (1 - t) * t * 118 + t * t * 6;
        }

        const lamp = document.createElement('span');
        lamp.className = 'im-gallery-stack__lamp';
        lamp.style.left = `${(u * 100).toFixed(2)}%`;
        lamp.style.top = `${((svgY / 160) * 102).toFixed(1)}px`;
        lamp.style.animationDelay = `${((i % 3) * 0.45).toFixed(2)}s`;
        lamp.innerHTML = '<span class="im-gallery-stack__lamp-cap"></span><span class="im-gallery-stack__lamp-glass"><span class="im-gallery-stack__lamp-filament"></span></span>';
        frag.appendChild(lamp);
      }
      lampsRow.appendChild(frag);
    }

    const tilts = [-3.4, 2.8, -2.2, 3.2, -2.6, 2.1];
    const cards = photos.map((item, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'im-gallery-stack__card';
      btn.dataset.stackCard = String(index);
      btn.style.setProperty('--im-stack-tilt', `${tilts[index % tilts.length]}deg`);
      btn.innerHTML = `
        <span class="im-gallery-stack__photo-wrap">
          <img class="im-gallery-stack__photo" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt || item.caption)}" decoding="async">
        </span>
        <span class="im-gallery-stack__caption">${escapeHtml(item.caption)}</span>
      `;
      stage.appendChild(btn);
      return btn;
    });

    function getTrackProgress() {
      const rect = track.getBoundingClientRect();
      const maxTravel = Math.max(1, track.offsetHeight - window.innerHeight);
      return Math.min(1, Math.max(0, -rect.top / maxTravel));
    }

    function updateCards() {
      const n = cards.length;
      const p = getTrackProgress();
      const floatIdx = p * (n - 1);
      const activeIdx = Math.min(n - 1, Math.max(0, Math.round(floatIdx)));

      cards.forEach((card, i) => {
        const delta = i - floatIdx;
        if (delta < -1.15 || delta > 3.2) {
          card.classList.add('is-hidden-card');
          return;
        }
        card.classList.remove('is-hidden-card');

        if (delta < 0) {
          // Card dealt upward smoothly out of view
          const t = Math.min(1, Math.abs(delta));
          card.style.setProperty('--im-stack-y', `${(-t * 140).toFixed(1)}px`);
          card.style.setProperty('--im-stack-turn', `${((i % 2 === 0 ? -1 : 1) * t * 14).toFixed(2)}deg`);
          card.style.setProperty('--im-stack-s', `${(1 + t * 0.04).toFixed(3)}`);
          card.style.opacity = String(Math.max(0, 1 - t * 1.15));
          card.style.zIndex = String(30 + n);
        } else {
          // Cards stacked neatly beneath
          const depth = delta;
          card.style.setProperty('--im-stack-y', `${(depth * 14).toFixed(1)}px`);
          card.style.setProperty('--im-stack-turn', '0deg');
          card.style.setProperty('--im-stack-s', `${Math.max(0.82, 1 - depth * 0.055).toFixed(3)}`);
          card.style.opacity = String(Math.max(0.35, 1 - depth * 0.22));
          card.style.zIndex = String(20 + n - Math.round(depth));
        }
      });

      if (counterEl) {
        counterEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
      }
    }

    function jumpToCardIndex(targetIndex) {
      const clamped = Math.min(cards.length - 1, Math.max(0, targetIndex));
      const trackTop = track.getBoundingClientRect().top + window.scrollY;
      const maxTravel = Math.max(1, track.offsetHeight - window.innerHeight);
      const targetY = trackTop + (clamped / Math.max(1, cards.length - 1)) * maxTravel;
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        const cur = Math.round(getTrackProgress() * (cards.length - 1));
        jumpToCardIndex(cur - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        const cur = Math.round(getTrackProgress() * (cards.length - 1));
        jumpToCardIndex(cur + 1);
      });
    }

    window.addEventListener('scroll', updateCards, { passive: true });
    window.addEventListener('resize', updateCards, { passive: true });
    updateCards();

    addHorizontalSwipe(
      stage,
      () => jumpToCardIndex(Math.round(getTrackProgress() * (cards.length - 1)) + 1),
      () => jumpToCardIndex(Math.round(getTrackProgress() * (cards.length - 1)) - 1)
    );

    // Fullscreen Lightbox
    const lightbox = qs('#gallery-lightbox');
    const lbTrack = qs('#lightbox-track');
    const lbClose = qs('#lightbox-close');
    const lbPrev = qs('#lightbox-prev');
    const lbNext = qs('#lightbox-next');
    const lbCounter = qs('#lightbox-counter');
    let lbIndex = 0;

    if (!lightbox || !lbTrack) return;

    photos.forEach((item) => {
      const slide = document.createElement('div');
      slide.className = 'im-gallery-coverflow__lightbox-slide';
      slide.innerHTML = `
        <img class="im-gallery-coverflow__lightbox-img" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.alt || item.caption)}">
        <p class="im-gallery-coverflow__lightbox-caption">${escapeHtml(item.caption)}</p>
      `;
      lbTrack.appendChild(slide);
    });

    const slides = qsa('.im-gallery-coverflow__lightbox-slide', lbTrack);

    function renderLightbox(idx) {
      lbIndex = (idx + slides.length) % slides.length;
      slides.forEach((s, i) => {
        s.style.setProperty('--im-lb-offset', String(i - lbIndex));
      });
      if (lbCounter) lbCounter.textContent = `${lbIndex + 1} / ${slides.length}`;
    }

    function openLightbox(idx) {
      renderLightbox(idx);
      lightbox.classList.add('is-open');
      document.body.classList.add('im-gallery-coverflow-lock-scroll');
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.classList.remove('im-gallery-coverflow-lock-scroll');
    }

    cards.forEach((card, idx) => {
      card.addEventListener('click', () => openLightbox(idx));
    });

    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => renderLightbox(lbIndex - 1));
    if (lbNext) lbNext.addEventListener('click', () => renderLightbox(lbIndex + 1));

    addHorizontalSwipe(
      qs('#lightbox-viewport'),
      () => renderLightbox(lbIndex + 1),
      () => renderLightbox(lbIndex - 1)
    );

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target === qs('#lightbox-viewport')) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') renderLightbox(lbIndex - 1);
      if (e.key === 'ArrowRight') renderLightbox(lbIndex + 1);
    });
  }

  /* --------------------------------------------------------------------------
     8. INTERACTIVE 3D PAGE-FLIP WEDDING FUNCTIONS BOOK
     -------------------------------------------------------------------------- */
  function buildGoogleCalendarUrl(ev) {
    const couple = `${CONFIG.couple?.bride || 'Madhuri'} & ${CONFIG.couple?.groom || 'Sachin'}`;
    const cal = ev.calendar || {};
    const dtStart = cal.start || '20261219T170000';
    const dtEnd = cal.end || '20261219T220000';
    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: `${cal.title || ev.title} — ${couple}`,
      dates: `${dtStart}/${dtEnd}`,
      ctz: 'Asia/Kolkata',
      location: ev.address || ev.venueName || '',
      details: ev.note || ''
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  function createFlipbookPagesHtml(events) {
    const ganeshaMini = '<svg class="im-flipcal__cover-icon" viewBox="0 0 120 110" width="52" height="48"><use href="#sym-ganesha"/></svg>';
    const pinIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>';
    const clockIcon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>';

    const tocRows = events.map((ev) => `
      <li>
        <span class="im-flipcal__contents-name">${escapeHtml(ev.title)}</span>
        <span class="im-flipcal__contents-dots"></span>
        <span class="im-flipcal__contents-date">${escapeHtml(ev.shortDate)}</span>
      </li>
    `).join('');

    const pages = [];

    // Page 0: Burgundy Hard Cover
    pages.push(`
      <div class="im-flipcal__page im-flipcal__page--cover" data-density="hard" data-flipcal-page>
        <div class="im-flipcal__face">
          <div class="im-flipcal__spine"></div>
          <div class="im-flipcal__cover">
            ${ganeshaMini}
            <p class="im-flipcal__eyebrow">Sacred Celebrations</p>
            <h2 class="im-flipcal__title">Wedding Functions</h2>
            <span class="im-flipcal__ornament">✦ ❦ ✦</span>
            <p class="im-flipcal__subtitle">Madhuri &amp; Sachin · December 2026</p>
            <ul class="im-flipcal__contents">${tocRows}</ul>
            <p class="im-flipcal__tap-hint">
              <span class="im-flipcal__tap-dot"></span>
              <span>Tap Cover to Open</span>
            </p>
          </div>
        </div>
      </div>
    `);

    // Inner Event Spreads (2 pages per event on Desktop, combined cleanly per card on Mobile)
    events.forEach((ev, i) => {
      pages.push(`
        <div class="im-flipcal__page im-flipcal__page--left" data-flipcal-page data-event-index="${i}">
          <div class="im-flipcal__face">
            <div class="im-flipcal__content">
              <p class="im-flipcal__card-eyebrow">${escapeHtml(ev.chapter)}</p>
              <div class="im-flipcal__flourish">❦</div>
              <div class="im-flipcal__media">
                <img class="im-flipcal__image" src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" decoding="async">
              </div>
              <p class="im-flipcal__note">“${escapeHtml(ev.note)}”</p>
            </div>
            <button type="button" class="im-flipcal__corner im-flipcal__corner--prev" data-flipcal-go="-1">‹ Prev</button>
          </div>
        </div>
      `);

      pages.push(`
        <div class="im-flipcal__page im-flipcal__page--right" data-flipcal-page data-event-index="${i}">
          <div class="im-flipcal__face">
            <div class="im-flipcal__content">
              <h3 class="im-flipcal__name">${escapeHtml(ev.title)}</h3>
              <p class="im-flipcal__date">${escapeHtml(ev.dateLabel)}</p>
              <div class="im-flipcal__flourish">❖</div>
              <ul class="im-flipcal__meta">
                <li class="im-flipcal__meta-row">
                  ${clockIcon}
                  <span><strong>${escapeHtml(ev.timeLabel)}</strong></span>
                </li>
                <li class="im-flipcal__meta-row">
                  ${pinIcon}
                  <div class="im-flipcal__venue">
                    <span class="im-flipcal__venue-name">${escapeHtml(ev.venueName)}</span>
                    <span>${escapeHtml(ev.address)}</span>
                  </div>
                </li>
              </ul>
              <div class="im-flipcal__actions">
                <a class="im-flipcal__btn im-flipcal__btn--directions" href="${escapeHtml(ev.directionsUrl)}" target="_blank" rel="noopener noreferrer">
                  Get Directions ›
                </a>
                <a class="im-flipcal__btn im-flipcal__btn--calendar" href="${escapeHtml(buildGoogleCalendarUrl(ev))}" target="_blank" rel="noopener noreferrer">
                  Add to Calendar ›
                </a>
              </div>
            </div>
            <button type="button" class="im-flipcal__corner im-flipcal__corner--next" data-flipcal-go="1">Next <span class="im-flipcal__nudge" aria-hidden="true">›</span></button>
          </div>
        </div>
      `);
    });

    // Final Back Cover
    pages.push(`
      <div class="im-flipcal__page im-flipcal__page--cover im-flipcal__page--back" data-density="hard" data-flipcal-page>
        <div class="im-flipcal__face">
          <div class="im-flipcal__spine"></div>
          <div class="im-flipcal__cover">
            ${ganeshaMini}
            <p class="im-flipcal__eyebrow">With Blessings</p>
            <h2 class="im-flipcal__title">Together Forever</h2>
            <span class="im-flipcal__ornament">✦ ❦ ✦</span>
            <p class="im-flipcal__subtitle">We look forward to celebrating each sacred ritual with your warm presence.</p>
            <p class="im-flipcal__tap-hint">
              <span class="im-flipcal__tap-dot"></span>
              <span>Tap to Flip Back</span>
            </p>
          </div>
        </div>
      </div>
    `);

    return pages;
  }

  function initEventFlipCalendar() {
    const root = qs('[data-flipcal]');
    const stage = qs('.im-flipcal__stage', root);
    const bookEl = qs('#flipcal-book', root);
    const prevBtn = qs('[data-flipcal-prev]', root);
    const nextBtn = qs('[data-flipcal-next]', root);
    const counter = qs('[data-flipcal-counter]', root);

    const events = Array.isArray(CONFIG.events) ? CONFIG.events : [];
    if (!root || !stage || !bookEl || !events.length) return;

    const totalEvents = events.length;
    let mode = null; // 'desktop-stf' | 'mobile-single'
    let stfInstance = null;
    let mobileSlideIdx = 0;
    let mobileSlides = [];

    function updateCounterLabel(spreadStep) {
      if (spreadStep <= 0) {
        if (counter) counter.textContent = 'Cover';
      } else if (spreadStep > totalEvents) {
        if (counter) counter.textContent = 'End';
      } else if (counter) {
        counter.textContent = `${String(spreadStep).padStart(2, '0')} / ${String(totalEvents).padStart(2, '0')}`;
      }
      if (prevBtn) prevBtn.disabled = spreadStep <= 0;
      if (nextBtn) nextBtn.disabled = spreadStep >= totalEvents + 1;
    }

    function mountFlipbook() {
      const isDesktop = stage.clientWidth >= 680 && window.St && typeof window.St.PageFlip === 'function';
      const targetMode = isDesktop ? 'desktop-stf' : 'mobile-single';
      if (targetMode === mode) return;

      if (stfInstance) {
        try { stfInstance.destroy(); } catch (_) { /* ignore */ }
        stfInstance = null;
      }

      mode = targetMode;
      root.classList.remove('is-spread', 'is-single', 'is-front', 'is-back', 'is-open');
      bookEl.className = 'im-flipcal__pages';
      bookEl.removeAttribute('style');
      bookEl.innerHTML = '';

      if (mode === 'desktop-stf') {
        root.classList.add('is-spread', 'is-front');
        bookEl.innerHTML = createFlipbookPagesHtml(events).join('');
        const pageEls = qsa('[data-flipcal-page]', bookEl);
        const calRect = bookEl.getBoundingClientRect();
        const w = Math.max(300, Math.round((calRect.width || 760) / 2));
        const h = Math.max(420, Math.round(calRect.height || 520));

        stfInstance = new window.St.PageFlip(bookEl, {
          width: w,
          height: h,
          size: 'stretch',
          minWidth: 1,
          maxWidth: 4000,
          minHeight: 50,
          maxHeight: 4000,
          usePortrait: true,
          showCover: true,
          autoSize: false,
          drawShadow: true,
          maxShadowOpacity: 0.48,
          flippingTime: REDUCED_MOTION ? 200 : 850,
          mobileScrollSupport: false,
          useMouseEvents: false
        });

        stfInstance.loadFromHTML(pageEls);

        const syncDesktopState = () => {
          const idx = stfInstance.getCurrentPageIndex();
          const last = pageEls.length - 1;
          root.classList.toggle('is-front', idx === 0);
          root.classList.toggle('is-back', idx >= last);
          root.classList.toggle('is-open', idx > 0 && idx < last);
          const step = idx === 0 ? 0 : idx >= last ? totalEvents + 1 : Math.floor((idx - 1) / 2) + 1;
          updateCounterLabel(step);
        };

        stfInstance.on('flip', syncDesktopState);
        stfInstance.on('changeState', (e) => {
          if (e.data === 'read') syncDesktopState();
        });

        bookEl.onclick = (e) => {
          if (e.target.closest('a')) return;
          const go = e.target.closest('[data-flipcal-go]');
          if (go) {
            e.preventDefault();
            if (go.dataset.flipcalGo === '1') stfInstance.flipNext('bottom');
            else stfInstance.flipPrev('bottom');
            return;
          }
          const cover = e.target.closest('.im-flipcal__page--cover');
          if (cover && root.classList.contains('is-front')) stfInstance.flipNext('bottom');
          else if (cover && root.classList.contains('is-back')) stfInstance.flipPrev('bottom');
        };

        if (prevBtn) prevBtn.onclick = () => stfInstance?.flipPrev('bottom');
        if (nextBtn) nextBtn.onclick = () => stfInstance?.flipNext('bottom');
        syncDesktopState();
      } else {
        // Mobile / Crisp Single-Card Perspective Flipper
        root.classList.add('is-single', 'is-open');
        const ganeshaMini = '<svg class="im-flipcal__cover-icon" viewBox="0 0 120 110" width="46" height="42"><use href="#sym-ganesha"/></svg>';
        const tocRows = events.map((ev) => `
          <li>
            <span class="im-flipcal__contents-name">${escapeHtml(ev.title)}</span>
            <span class="im-flipcal__contents-dots"></span>
            <span class="im-flipcal__contents-date">${escapeHtml(ev.shortDate)}</span>
          </li>
        `).join('');

        const slideHtml = [
          `<div class="im-flipcal__page im-flipcal__page--cover im-flipcal__mobile-slide is-active" data-mobile-slide="0">
            <div class="im-flipcal__face">
              <div class="im-flipcal__cover">
                ${ganeshaMini}
                <p class="im-flipcal__eyebrow">Sacred Celebrations</p>
                <h2 class="im-flipcal__title">Wedding Functions</h2>
                <span class="im-flipcal__ornament">✦ ❦ ✦</span>
                <ul class="im-flipcal__contents">${tocRows}</ul>
                <button type="button" class="im-flipcal__tap-hint" data-mobile-go="1">
                  <span class="im-flipcal__tap-dot"></span>
                  <span>Open Booklet</span>
                </button>
              </div>
            </div>
          </div>`,
          ...events.map((ev, i) => `
            <div class="im-flipcal__page im-flipcal__mobile-slide" data-mobile-slide="${i + 1}">
              <div class="im-flipcal__face">
                <div class="im-flipcal__content">
                  <p class="im-flipcal__card-eyebrow">${escapeHtml(ev.chapter)}</p>
                  <div class="im-flipcal__media">
                    <img class="im-flipcal__image" src="${escapeHtml(ev.image)}" alt="${escapeHtml(ev.title)}" decoding="async">
                  </div>
                  <h3 class="im-flipcal__name">${escapeHtml(ev.title)}</h3>
                  <p class="im-flipcal__date">${escapeHtml(ev.dateLabel)} • ${escapeHtml(ev.timeLabel)}</p>
                  <p class="im-flipcal__note">${escapeHtml(ev.address)}</p>
                  <div class="im-flipcal__actions">
                    <a class="im-flipcal__btn im-flipcal__btn--directions" href="${escapeHtml(ev.directionsUrl)}" target="_blank" rel="noopener noreferrer">Directions ›</a>
                    <a class="im-flipcal__btn im-flipcal__btn--calendar" href="${escapeHtml(buildGoogleCalendarUrl(ev))}" target="_blank" rel="noopener noreferrer">Add Calendar ›</a>
                  </div>
                </div>
                <button type="button" class="im-flipcal__corner im-flipcal__corner--prev" data-mobile-go="-1">‹ Prev</button>
                <button type="button" class="im-flipcal__corner im-flipcal__corner--next" data-mobile-go="1">Next <span class="im-flipcal__nudge" aria-hidden="true">›</span></button>
              </div>
            </div>
          `),
          `<div class="im-flipcal__page im-flipcal__page--cover im-flipcal__page--back im-flipcal__mobile-slide" data-mobile-slide="${events.length + 1}">
            <div class="im-flipcal__face">
              <div class="im-flipcal__cover">
                ${ganeshaMini}
                <p class="im-flipcal__eyebrow">With Blessings</p>
                <h2 class="im-flipcal__title">Together Forever</h2>
                <span class="im-flipcal__ornament">✦ ❦ ✦</span>
                <p class="im-flipcal__subtitle">We look forward to celebrating with you on 18 &amp; 19 December 2026.</p>
                <button type="button" class="im-flipcal__tap-hint" data-mobile-go="-1">
                  <span>‹ Back to Functions</span>
                </button>
              </div>
            </div>
          </div>`
        ];

        bookEl.innerHTML = `<div class="im-flipcal__mobile-deck">${slideHtml.join('')}</div>`;
        mobileSlides = qsa('.im-flipcal__mobile-slide', bookEl);
        mobileSlideIdx = 0;

        const showMobileSlide = (nextIdx) => {
          mobileSlideIdx = Math.min(mobileSlides.length - 1, Math.max(0, nextIdx));
          mobileSlides.forEach((s, i) => s.classList.toggle('is-active', i === mobileSlideIdx));
          updateCounterLabel(mobileSlideIdx);
        };

        bookEl.onclick = (e) => {
          if (e.target.closest('a')) return;
          const go = e.target.closest('[data-mobile-go]');
          if (go) {
            e.preventDefault();
            showMobileSlide(mobileSlideIdx + parseInt(go.dataset.mobileGo, 10));
            return;
          }
          const activeCover = e.target.closest('.im-flipcal__mobile-slide.is-active.im-flipcal__page--cover');
          if (activeCover) showMobileSlide(mobileSlideIdx + (activeCover.classList.contains('im-flipcal__page--back') ? -1 : 1));
        };

        addHorizontalSwipe(
          bookEl.querySelector('.im-flipcal__mobile-deck'),
          () => showMobileSlide(mobileSlideIdx + 1),
          () => showMobileSlide(mobileSlideIdx - 1)
        );

        if (prevBtn) prevBtn.onclick = () => showMobileSlide(mobileSlideIdx - 1);
        if (nextBtn) nextBtn.onclick = () => showMobileSlide(mobileSlideIdx + 1);
        showMobileSlide(0);
      }
    }

    mountFlipbook();
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(mountFlipbook, 180);
    });
  }

  /* --------------------------------------------------------------------------
     9. LIVE BADLAPUR EAST LEAFLET MAP
     -------------------------------------------------------------------------- */
  function initLeafletMap() {
    const mapContainer = qs('#venue-map');
    const focusBtns = qsa('[data-focus-venue]');
    const events = Array.isArray(CONFIG.events) ? CONFIG.events : [];
    const haldiEv = events.find((e) => e.id === 'haldi');
    const weddingEv = events.find((e) => e.id === 'wedding');

    if (!mapContainer || !haldiEv || !weddingEv) return;

    const markersData = [
      {
        key: 'wedding',
        shortLabel: 'S.L. Lawns',
        lat: weddingEv.lat,
        lng: weddingEv.lng,
        venue: weddingEv.venueName,
        address: weddingEv.address,
        subtitle: 'Wedding Ceremony (Goraj Muhurat) & Dinner Reception (7:00 PM)',
        url: weddingEv.mapSearchUrl
      },
      {
        key: 'haldi',
        shortLabel: 'Shreeji Landmark',
        lat: haldiEv.lat,
        lng: haldiEv.lng,
        venue: haldiEv.venueName,
        address: haldiEv.address,
        subtitle: 'Haldi Ceremony · Fri 18 Dec, 4:00 PM onwards',
        url: haldiEv.mapSearchUrl
      }
    ];

    if (typeof window.L !== 'undefined') {
      const map = window.L.map(mapContainer, { scrollWheelZoom: false, zoomControl: false });
      window.L.control.zoom({ position: 'bottomright' }).addTo(map);
      window.L.tileLayer('https://tile.openstreetmap.de/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
      }).addTo(map);

      const bounds = [];
      const markerByKey = {};

      markersData.forEach((m) => {
        const icon = window.L.divIcon({
          className: 'im-map-pin-icon',
          html: '<div class="im-map-pin-wrap"><span class="im-map-pin-pulse"></span><span class="im-map-pin-drop"></span></div>',
          iconSize: [34, 44],
          iconAnchor: [17, 42],
          popupAnchor: [0, -38],
          tooltipAnchor: [0, -40]
        });

        const popupHtml = `
          <div class="im-map-popup">
            <strong>${escapeHtml(m.venue)}</strong>
            <p>${escapeHtml(m.subtitle)}<br>${escapeHtml(m.address)}</p>
            <a href="${escapeHtml(m.url)}" target="_blank" rel="noopener noreferrer">Open in Google Maps ›</a>
          </div>
        `;

        const marker = window.L.marker([m.lat, m.lng], { icon })
          .addTo(map)
          .bindTooltip(escapeHtml(m.shortLabel), {
            permanent: true,
            direction: 'top',
            className: 'im-map-tip'
          })
          .bindPopup(popupHtml);

        markerByKey[m.key] = marker;
        bounds.push([m.lat, m.lng]);
      });

      map.fitBounds(bounds, { paddingTopLeft: [52, 52], paddingBottomRight: [56, 42], maxZoom: 13 });
      if ('ResizeObserver' in window) {
        new ResizeObserver(() => map.invalidateSize()).observe(mapContainer);
      }

      focusBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = markerByKey[btn.dataset.focusVenue];
          focusBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
          if (target) {
            map.flyTo(target.getLatLng(), 15, { duration: 0.7 });
            target.openPopup();
          }
        });
      });
    } else {
      mapContainer.innerHTML = `
        <div style="display:flex;flex-direction:column;justify-content:center;align-items:center;height:100%;padding:20px;text-align:center;color:#721022">
          <strong style="font-family:'Cormorant Garamond',serif;font-size:20px">Badlapur East Venues</strong>
          <p style="font-size:13px;margin:6px 0 12px">Tap the buttons below to launch turn-by-turn directions in Google Maps.</p>
        </div>
      `;
    }
  }

  /* --------------------------------------------------------------------------
     10. CELEBRATORY FIREWORKS CANVAS & FLOATING FOOTER HEARTS
     -------------------------------------------------------------------------- */
  function initFinaleFireworksAndHearts() {
    const heartsWrap = qs('.im-love-footer__floating-hearts');
    if (heartsWrap && !REDUCED_MOTION) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 14; i += 1) {
        const span = document.createElement('span');
        span.className = 'im-love-footer__heart';
        span.textContent = i % 2 === 0 ? '♥' : '❦';
        span.style.left = `${(i * 7.3 + 4) % 94}%`;
        span.style.fontSize = `${12 + (i % 4) * 4}px`;
        span.style.animationDuration = `${6.5 + (i % 4) * 1.8}s`;
        span.style.animationDelay = `${-((i * 1.1) % 6)}s`;
        frag.appendChild(span);
      }
      heartsWrap.appendChild(frag);
    }

    const canvas = qs('#fireworks-canvas');
    const finale = qs('#blessings');
    if (!canvas || !finale || REDUCED_MOTION) return;

    const ctx = canvas.getContext('2d');
    const sparks = [];
    const colors = ['#cf9f4a', '#f3d58c', '#c96b80', '#8c1d3a', '#f7e6bf'];
    let isVisible = false;
    let rafId = null;
    let lastLaunch = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = finale.clientWidth * dpr;
      canvas.height = finale.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize, { passive: true });

    function spawnBurst() {
      const x = (0.14 + Math.random() * 0.72) * finale.clientWidth;
      const y = (0.12 + Math.random() * 0.34) * finale.clientHeight;
      const count = 26;
      const col = colors[Math.floor(Math.random() * colors.length)];
      for (let i = 0; i < count; i += 1) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.12;
        const spd = 1.2 + Math.random() * 2.2;
        sparks.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, alpha: 0.9, color: col });
      }
    }

    function loop(ts) {
      if (!isVisible) {
        rafId = null;
        return;
      }
      ctx.clearRect(0, 0, finale.clientWidth, finale.clientHeight);
      if (ts - lastLaunch > 1400) {
        spawnBurst();
        lastLaunch = ts;
      }
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.032;
        s.alpha -= 0.014;
        if (s.alpha <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = s.alpha;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = window.requestAnimationFrame(loop);
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting || false;
          if (isVisible && !rafId) {
            rafId = window.requestAnimationFrame(loop);
          }
        },
        { threshold: 0.05 }
      ).observe(finale);
    }
  }

  /* --------------------------------------------------------------------------
     11. SMOOTH MORPHING MUSIC TOGGLE ENGINE + SWAP DRAWER
     -------------------------------------------------------------------------- */
  function initMusicEngine() {
    const root = qs('#music-toggle');
    const audio = qs('#bg-audio');
    const toggleBtn = qs('#music-toggle-btn');
    const optionsBtn = qs('#music-options-btn');
    const drawer = qs('#music-drawer');
    const drawerClose = qs('#music-drawer-close');
    const trackTitle = qs('#music-track-title');
    const trackSub = qs('#music-track-sub');
    const modeNote = qs('#music-mode-note');
    const fileInput = qs('#custom-song-input');

    const musicCfg = CONFIG.music || {};
    const targetVol = typeof musicCfg.defaultVolume === 'number' ? musicCfg.defaultVolume : 0.72;
    const fadeInMs = musicCfg.fadeInMs || 1400;

    if (trackTitle && musicCfg.title) trackTitle.textContent = musicCfg.title;
    if (trackSub && musicCfg.subtitle) trackSub.textContent = musicCfg.subtitle;
    if (audio && musicCfg.src && audio.getAttribute('src') !== musicCfg.src) {
      audio.src = musicCfg.src;
    }

    let playing = false;
    let audioReady = Boolean(musicCfg.src);
    let retryTimer = null;
    let fadeTimer = null;
    let fadeRaf = null;
    let ambientCtx = null;
    let ambientNodes = [];
    let objectUrl = null;
    let playAttempts = 0;

    if (audio) {
      audio.preload = 'auto';
      audio.addEventListener('error', () => {
        // Keep trying up to 2 times if CDN hiccuped; only fall back after retries fail
        if (playAttempts >= 2) {
          audioReady = false;
          if (modeNote) {
            modeNote.textContent = 'Add "assets/wedding-music.mp3" to play your custom song, or preview a local file below. Playing soft ambient pad now.';
          }
        }
      });
      audio.addEventListener('canplay', () => {
        audioReady = true;
        if (modeNote) {
          modeNote.textContent = 'Playing configured soundtrack. Swap anytime in config.js or preview another audio file below.';
        }
        if (playing && audio.paused) {
          attemptAudioPlay();
        }
      });
    }

    if (modeNote) {
      modeNote.textContent = 'Configured via config.js ("assets/wedding-music.mp3"). Drop your .mp3 file there or preview a file below.';
    }

    function clearFadeTimers() {
      if (fadeRaf) {
        window.cancelAnimationFrame(fadeRaf);
        fadeRaf = null;
      }
      if (fadeTimer) {
        window.clearTimeout(fadeTimer);
        fadeTimer = null;
      }
    }

    function fadeVolume(from, to, ms, onDone) {
      clearFadeTimers();
      if (!audio) return;
      const start = performance.now();
      const step = (now) => {
        if ((to > 0 && !playing) || (to === 0 && playing)) return;
        const p = Math.min(1, (now - start) / ms);
        audio.volume = from + (to - from) * p;
        if (p < 1) {
          fadeRaf = window.requestAnimationFrame(step);
        } else {
          fadeRaf = null;
          if (onDone) onDone();
        }
      };
      fadeRaf = window.requestAnimationFrame(step);
      // Safety floor in case backgrounded/throttled compositor drops rAF frames during heavy animation
      fadeTimer = window.setTimeout(() => {
        fadeTimer = null;
        if ((to > 0 && !playing) || (to === 0 && playing)) return;
        audio.volume = to;
        if (onDone) onDone();
      }, ms + 120);
    }

    function bindNextInteractionUnlock() {
      const unlock = () => {
        if (playing && audio && audio.paused && audioReady) {
          attemptAudioPlay();
        }
      };
      document.addEventListener('pointerdown', unlock, { once: true, capture: true });
      document.addEventListener('keydown', unlock, { once: true, capture: true });
    }

    function attemptAudioPlay() {
      if (!audio || !audioReady || !playing) return;
      audio.muted = false;
      const startVol = Math.min(0.22, targetVol);
      if (audio.paused) {
        audio.volume = startVol;
      }
      const p = audio.play();
      if (p && typeof p.then === 'function') {
        p.then(() => {
          playAttempts = 0;
          stopAmbientPad();
          if (playing) {
            fadeVolume(audio.volume || startVol, targetVol, fadeInMs);
          } else {
            audio.pause();
          }
        }).catch((err) => {
          if (!playing) return;
          if (err && err.name === 'NotAllowedError') {
            bindNextInteractionUnlock();
            return;
          }
          if (playAttempts < 2) {
            playAttempts += 1;
            if (retryTimer) window.clearTimeout(retryTimer);
            retryTimer = window.setTimeout(() => {
              if (!playing || !audio.paused) return;
              if (audio.error) {
                audio.load();
              }
              attemptAudioPlay();
            }, 350);
          } else {
            audioReady = false;
            startAmbientPad();
          }
        });
      }
    }

    function startAmbientPad() {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        if (!ambientCtx) ambientCtx = new Ctx();
        if (ambientCtx.state === 'suspended') ambientCtx.resume();
        stopAmbientPad();
        const master = ambientCtx.createGain();
        master.gain.setValueAtTime(0.001, ambientCtx.currentTime);
        master.gain.exponentialRampToValueAtTime(0.055, ambientCtx.currentTime + 1.2);
        master.connect(ambientCtx.destination);
        [261.63, 329.63, 392.0, 523.25].forEach((freq, i) => {
          const osc = ambientCtx.createOscillator();
          const filter = ambientCtx.createBiquadFilter();
          osc.type = i % 2 === 0 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          filter.type = 'lowpass';
          filter.frequency.value = 640;
          osc.connect(filter);
          filter.connect(master);
          osc.start();
          ambientNodes.push({ osc, master });
        });
      } catch (_) { /* ignore WebAudio restrictions */ }
    }

    function stopAmbientPad() {
      ambientNodes.forEach(({ osc }) => {
        try { osc.stop(); } catch (_) { /* ignore */ }
      });
      ambientNodes = [];
    }

    function syncUI() {
      if (root) root.classList.toggle('im-music-toggle--playing', playing);
      if (toggleBtn) toggleBtn.setAttribute('aria-pressed', String(playing));
    }

    const controller = {
      play() {
        if (playing && (!audio || !audio.paused)) return;
        playing = true;
        playAttempts = 0;
        if (retryTimer) {
          window.clearTimeout(retryTimer);
          retryTimer = null;
        }
        syncUI();
        if (audio && musicCfg.src) {
          if (audio.error) {
            audioReady = true;
            audio.load();
          }
          attemptAudioPlay();
        } else {
          startAmbientPad();
        }
      },
      pause() {
        if (!playing) return;
        playing = false;
        if (retryTimer) {
          window.clearTimeout(retryTimer);
          retryTimer = null;
        }
        syncUI();
        stopAmbientPad();
        if (audio && !audio.paused) {
          fadeVolume(audio.volume, 0, musicCfg.fadeOutMs || 800, () => {
            if (!playing) audio.pause();
          });
        }
      },
      toggle() {
        if (playing) this.pause();
        else this.play();
      }
    };

    if (toggleBtn) toggleBtn.addEventListener('click', () => controller.toggle());

    if (optionsBtn && drawer) {
      optionsBtn.addEventListener('click', () => {
        const nextHidden = !drawer.hidden;
        drawer.hidden = nextHidden;
        optionsBtn.setAttribute('aria-expanded', String(!nextHidden));
      });
    }
    if (drawerClose && drawer && optionsBtn) {
      drawerClose.addEventListener('click', () => {
        drawer.hidden = true;
        optionsBtn.setAttribute('aria-expanded', 'false');
      });
    }

    if (fileInput && audio) {
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        if (objectUrl) URL.revokeObjectURL(objectUrl);
        objectUrl = URL.createObjectURL(file);
        audioReady = true;
        audio.src = objectUrl;
        if (trackTitle) trackTitle.textContent = file.name.replace(/\.[^.]+$/, '');
        if (trackSub) trackSub.textContent = 'Custom Preview Track';
        controller.pause();
        controller.play();
        showToast('Previewing selected song!');
      });
    }

    return controller;
  }

  /* --------------------------------------------------------------------------
     BOOTSTRAP (Initialize cover & audio immediately; wait for deferred libs for map/flipbook)
     -------------------------------------------------------------------------- */
  function bootstrapInvite() {
    initConfigBindings();
    const musicController = initMusicEngine();
    initPetalField();
    initCoverEnvelope(musicController);
    initHeroPalaceParallax();
    initScrollRevealAndUnroll();
    initDoorCountdownAndConfetti();
    initGalleryStackAndLightbox();
    initFinaleFireworksAndHearts();

    const initDeferredFeatures = () => {
      initEventFlipCalendar();
      initLeafletMap();
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initDeferredFeatures, { once: true });
    } else {
      initDeferredFeatures();
    }
  }

  bootstrapInvite();
})();
