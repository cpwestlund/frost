// FROST's page: the download buttons find the newest installer, a few flakes fall, the bar firms up as you scroll,
// pictures open large.
(() => {
  const REPO = 'cpwestlund/frost';

  // the newest release: its installer, version and size on every download button
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((rel) => {
      if (!rel) return;
      const exe = (rel.assets || []).find((a) => /^FROST-Setup-.*\.exe$/.test(a.name));
      if (!exe) return;
      const v = String(rel.tag_name).replace(/^v/, '');
      const mb = Math.round(exe.size / 1048576);
      document.querySelectorAll('.dl').forEach((a) => { a.href = exe.browser_download_url; });
      document.querySelectorAll('.dl-sub').forEach((s) => { s.textContent = `Windows · version ${v} · ${mb} MB`; });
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
