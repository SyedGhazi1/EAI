/* ============================================================
   ECHELON GADGETS THEME - MAIN SCRIPT
   ============================================================ */

(function () {
  'use strict';

  // ============== NAV SCROLL BLUR ==============
  const nav = document.getElementById('site-nav');
  if (nav) {
    const onScroll = function () {
      if (window.scrollY > 50) nav.classList.add('scrolled');
      else nav.classList.remove('scrolled');
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // ============== MOBILE NAV DRAWER ==============
  function initNavDrawer() {
    const toggle = document.getElementById('nav-drawer-toggle');
    const drawer = document.getElementById('nav-drawer');
    const backdrop = document.getElementById('nav-drawer-backdrop');
    if (!toggle || !drawer || !backdrop) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lastFocused = null;

    function focusable() {
      return Array.prototype.slice.call(
        drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
    }

    function isOpen() {
      return drawer.classList.contains('is-open');
    }

    function open() {
      if (isOpen()) return;
      lastFocused = document.activeElement;
      drawer.classList.add('is-open');
      backdrop.classList.add('is-open');
      drawer.removeAttribute('inert');
      drawer.setAttribute('aria-hidden', 'false');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
      document.documentElement.classList.add('drawer-open');
      document.body.classList.add('drawer-open');

      const first = focusable()[0];
      if (first) first.focus();

      if (typeof gsap !== 'undefined' && !reduceMotion) {
        gsap.fromTo('#nav-drawer .nav-drawer__reveal',
          { x: 26, opacity: 0 },
          {
            x: 0, opacity: 1,
            duration: 0.4, ease: 'power3.out',
            stagger: 0.05, delay: 0.12,
            clearProps: 'transform,opacity'
          }
        );
      }

      document.addEventListener('keydown', onKeydown);
    }

    function close() {
      if (!isOpen()) return;
      drawer.classList.remove('is-open');
      backdrop.classList.remove('is-open');
      drawer.setAttribute('inert', '');
      drawer.setAttribute('aria-hidden', 'true');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
      document.documentElement.classList.remove('drawer-open');
      document.body.classList.remove('drawer-open');
      document.removeEventListener('keydown', onKeydown);
      if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    function onKeydown(e) {
      if (e.key === 'Escape' || e.key === 'Esc') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== 'Tab') return;
      const els = focusable();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (!drawer.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    toggle.addEventListener('click', function () {
      if (isOpen()) close();
      else open();
    });

    drawer.querySelectorAll('[data-drawer-close]').forEach(function (el) {
      el.addEventListener('click', close);
    });
    backdrop.addEventListener('click', close);

    const desktopQuery = window.matchMedia('(min-width: 1024px)');
    const onBreakpoint = function (e) {
      if (e.matches) close();
    };
    if (typeof desktopQuery.addEventListener === 'function') {
      desktopQuery.addEventListener('change', onBreakpoint);
    } else if (typeof desktopQuery.addListener === 'function') {
      desktopQuery.addListener(onBreakpoint);
    }
  }

  // ============== THREE.JS HERO ==============
  function initHeroScene() {
    const container = document.getElementById('hero-canvas');
    if (!container || typeof THREE === 'undefined') return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1, 100
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // Main wireframe icosahedron
    const geo = new THREE.IcosahedronGeometry(1.6, 1);
    const edges = new THREE.EdgesGeometry(geo);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xb8b8b8, transparent: true, opacity: 0.7
    });
    const wire = new THREE.LineSegments(edges, lineMat);
    scene.add(wire);

    // Inner solid + wireframe for depth
    const innerGeo = new THREE.IcosahedronGeometry(0.6, 0);
    const innerSolid = new THREE.Mesh(innerGeo, new THREE.MeshBasicMaterial({
      color: 0x1a1a1a, transparent: true, opacity: 0.8
    }));
    scene.add(innerSolid);
    const innerWire = new THREE.LineSegments(
      new THREE.EdgesGeometry(innerGeo),
      new THREE.LineBasicMaterial({ color: 0xf5f5f5, transparent: true, opacity: 0.5 })
    );
    scene.add(innerWire);

    // Particle field
    const count = 250;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 4 + Math.random() * 6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi) - 2;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particles = new THREE.Points(particleGeo, new THREE.PointsMaterial({
      color: 0x8a8a8a, size: 0.025, transparent: true, opacity: 0.6
    }));
    scene.add(particles);

    // Position the rig to the right on desktop
    function reposition() {
      const offset = window.innerWidth >= 1024 ? 2.3 : 0;
      wire.position.x = offset;
      innerSolid.position.x = offset;
      innerWire.position.x = offset;
      particles.position.x = offset;
    }
    reposition();

    // Mouse parallax
    let mx = 0, my = 0, rx = 0, ry = 0;
    window.addEventListener('mousemove', function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.4;
      my = (e.clientY / window.innerHeight - 0.5) * 0.4;
    });

    let t = 0;
    function animate() {
      requestAnimationFrame(animate);
      t += 0.003;
      wire.rotation.x += 0.0015;
      wire.rotation.y += 0.002;
      innerSolid.rotation.x -= 0.001;
      innerSolid.rotation.y -= 0.0015;
      innerWire.rotation.x = innerSolid.rotation.x;
      innerWire.rotation.y = innerSolid.rotation.y;
      rx += (my - rx) * 0.04;
      ry += (mx - ry) * 0.04;
      wire.rotation.x += rx * 0.01;
      wire.rotation.y += ry * 0.01;
      particles.rotation.y = t * 0.1;
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', function () {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
      reposition();
    });
  }

  // ============== GSAP REVEALS ==============
  function initReveals() {
    if (typeof gsap === 'undefined') return;
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    // Hero reveals on load
    gsap.to('.reveal', {
      opacity: 1, y: 0,
      duration: 1.2,
      ease: 'power3.out',
      stagger: 0.12,
      delay: 0.2
    });

    // Product header
    gsap.to('.reveal-prod', {
      scrollTrigger: { trigger: '.reveal-prod', start: 'top 80%' },
      opacity: 1, y: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.1
    });

    // Product cards stagger
    gsap.to('.product-card', {
      scrollTrigger: { trigger: '.product-grid', start: 'top 85%' },
      opacity: 1, y: 0,
      duration: 0.7,
      ease: 'power3.out',
      stagger: 0.08
    });

    // Editorial
    gsap.to('.reveal-ed', {
      scrollTrigger: { trigger: '.reveal-ed', start: 'top 80%' },
      opacity: 1, y: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.1
    });

    // Stats
    gsap.to('.reveal-stat', {
      scrollTrigger: { trigger: '.reveal-stat', start: 'top 85%' },
      opacity: 1, y: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.1
    });

    // Newsletter
    gsap.to('.reveal-news', {
      scrollTrigger: { trigger: '.reveal-news', start: 'top 80%' },
      opacity: 1, y: 0,
      duration: 1,
      ease: 'power3.out',
      stagger: 0.1
    });
  }

  // Init on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initNavDrawer();
      initHeroScene();
      initReveals();
    });
  } else {
    initNavDrawer();
    initHeroScene();
    initReveals();
  }
})();
