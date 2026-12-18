// FROST's page: the download buttons find the newest installer, a few flakes fall, the bar firms up as you scroll,
// pictures open large.
(() => {
  const REPO = 'cpwestlund/frost';

  // which computer this is: a Mac gets the Mac download first and the Mac steps
  const mac = /Mac/.test(navigator.platform || '') || /Mac OS X/.test(navigator.userAgent);
  const tabs = document.querySelectorAll('.how-tabs button');
  const showHow = (os) => {
    tabs.forEach((b) => b.setAttribute('aria-selected', String(b.dataset.os === os)));
    document.querySelectorAll('.how .steps').forEach((o) => { o.hidden = o.dataset.os !== os; });
  };
  tabs.forEach((b) => b.addEventListener('click', () => showHow(b.dataset.os)));
  if (mac) showHow('mac');

  // the newest release: its files, version and size on every download button
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((rel) => {
      if (!rel) return;
      const assets = rel.assets || [];
      const exe = assets.find((a) => /^FROST-Setup-.*\.exe$/.test(a.name));
      const arm = assets.find((a) => /-mac-arm64\.zip$/.test(a.name));
      const intel = assets.find((a) => /-mac-x64\.zip$/.test(a.name));
      if (!exe) return;
      const v = String(rel.tag_name).replace(/^v/, '');
      const mb = (a) => `${Math.round(a.size / 1048576)} MB`;
      const set = (sel, a, sub) => document.querySelectorAll(sel).forEach((el) => {
        el.href = a.browser_download_url;
        const s = el.querySelector('.dl-sub');
        if (s && sub) s.textContent = sub;
      });
      set('.dl-win', exe, `Version ${v} · ${mb(exe)}`);
      if (arm) set('.dl-mac', arm, `Apple-chip · version ${v} · ${mb(arm)}`);
      if (intel) set('.dl-intel', intel);
      // the big button at the top: this computer's
      const top = mac && arm ? arm : exe;
      set('.dl-auto', top, `${top === arm ? 'Mac' : 'Windows'} · version ${v} · ${mb(top)}`);
      if (!arm) document.querySelectorAll('.dl-mac, .dl-intel').forEach((el) => { el.removeAttribute('href'); el.classList.add('off'); });
      const d = new Date(rel.published_at);
      document.getElementById('ver').textContent = `Tidig speltestversion. Senaste: ${v}, ${d.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
    })
    .catch(() => {});

  // the bar: see-through over the film, solid once you read on
  const bar = document.getElementById('bar');
  const onScroll = () => bar.classList.toggle('solid', scrollY > innerHeight * 0.6);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // snow: square flakes on whole pixels, slow, thinning out as you read on
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const c = document.getElementById('snow'), g = c.getContext('2d');
  if (!still) {
    let w = 0, h = 0;
    const flakes = [];
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    size(); addEventListener('resize', size);
    for (let i = 0; i < 70; i++) flakes.push({ x: Math.random(), y: Math.random(), s: Math.random() < 0.75 ? 2 : 4, v: 0.12 + Math.random() * 0.3, ph: Math.random() * 6 });
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      g.clearRect(0, 0, w, h);
      const fade = Math.max(0.12, 1 - scrollY / (innerHeight * 1.2));
      for (const f of flakes) {
        f.y += (f.v * dt * 60) / h * 2.2; f.ph += dt;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        const x = Math.round((f.x * w + Math.sin(f.ph * 0.7) * 16) / 2) * 2, y = Math.round(f.y * h / 2) * 2;
        g.fillStyle = `rgba(238,243,247,${(f.s === 4 ? 0.6 : 0.4) * fade})`;
        g.fillRect(x, y, f.s, f.s);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // the film only plays while it is in view
  const film = document.querySelector('.hero-film');
  if (film && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => { if (still) return; e.isIntersecting ? film.play().catch(() => {}) : film.pause(); }).observe(film);
  }

  // pictures open large, at their own shape
  const lb = document.getElementById('lb'), big = lb.querySelector('img');
  document.querySelectorAll('.thumb').forEach((b) => b.addEventListener('click', () => {
    const im = b.querySelector('img');
    big.src = b.dataset.full; big.alt = im.alt;
    lb.style.setProperty('--ar', String(im.width / im.height));
    lb.hidden = false;
  }));
  lb.addEventListener('click', () => { lb.hidden = true; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.hidden = true; });
})();
