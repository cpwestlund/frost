// FROST's page: the download button finds the newest installer, a few flakes fall, pictures open large.
(() => {
  const REPO = 'cpwestlund/frost';

  // the newest release: its installer, version and size on the button
  fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } })
    .then((r) => (r.ok ? r.json() : null))
    .then((rel) => {
      if (!rel) return;
      const exe = (rel.assets || []).find((a) => /^FROST-Setup-.*\.exe$/.test(a.name));
      if (!exe) return;
      const v = String(rel.tag_name).replace(/^v/, '');
      document.getElementById('dl').href = exe.browser_download_url;
      document.getElementById('dl-sub').textContent = `Version ${v} · ${Math.round(exe.size / 1048576)} MB · Gratis`;
      const d = new Date(rel.published_at);
      document.getElementById('ver').textContent = `Senaste version: ${v}, ${d.toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' })}.`;
    })
    .catch(() => {});

  // snow: slow, few, small; it thins out as you read on
  const c = document.getElementById('snow'), g = c.getContext('2d');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let w = 0, h = 0;
    const flakes = [];
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
    size(); addEventListener('resize', size);
    for (let i = 0; i < 90; i++) flakes.push({ x: Math.random(), y: Math.random(), s: Math.random() < 0.8 ? 2 : 3, v: 0.15 + Math.random() * 0.35, ph: Math.random() * 6 });
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      g.clearRect(0, 0, w, h);
      const fade = Math.max(0.18, 1 - scrollY / (innerHeight * 1.5));
      for (const f of flakes) {
        f.y += (f.v * dt * 60) / h * 2.2; f.ph += dt;
        if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
        const x = Math.round(f.x * w + Math.sin(f.ph * 0.8) * 14), y = Math.round(f.y * h);
        g.fillStyle = `rgba(238,243,247,${(f.s === 3 ? 0.7 : 0.45) * fade})`;
        g.fillRect(x, y, f.s, f.s);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  // pictures open large
  const lb = document.getElementById('lb'), big = lb.querySelector('img');
  document.querySelectorAll('.thumb').forEach((b) => b.addEventListener('click', () => {
    big.src = b.dataset.full; big.alt = b.querySelector('img').alt; lb.hidden = false;
  }));
  lb.addEventListener('click', () => { lb.hidden = true; });
  addEventListener('keydown', (e) => { if (e.key === 'Escape') lb.hidden = true; });
})();
