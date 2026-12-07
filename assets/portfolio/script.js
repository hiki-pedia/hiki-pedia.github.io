(() => {
  const header = document.querySelector('.site-header');
  const mobileBar = document.querySelector('.portfolio-mobile-bar');
  const updateOffsets = () => {
    document.body.style.setProperty('--portfolio-header-height', `${header?.offsetHeight || 76}px`);
    document.body.style.setProperty('--portfolio-mobile-bar-height', `${mobileBar?.offsetHeight || 50}px`);
  };
  if ('ResizeObserver' in window && header && mobileBar) {
    const resize = new ResizeObserver(updateOffsets);
    resize.observe(header);
    resize.observe(mobileBar);
  }
  updateOffsets();
  const menu = document.getElementById('portfolio-menu');
  const toggle = document.getElementById('portfolio-menu-toggle');
  const closeMenu = () => {
    menu?.classList.remove('is-open');
    toggle?.setAttribute('aria-expanded', 'false');
  };
  toggle?.addEventListener('click', () => {
    const opened = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(opened));
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.classList.contains('is-open')) {
      closeMenu();
      toggle?.focus();
    }
  });
  document.addEventListener('click', event => {
    if (menu?.classList.contains('is-open') && !menu.contains(event.target) && !toggle?.contains(event.target)) closeMenu();
  });
  const article = document.querySelector('.portfolio-article');
  const outline = document.getElementById('portfolio-outline-links');
  const headings = Array.from(article?.querySelectorAll('h2,h3') || []);
  const links = new Map();
  headings.forEach((heading, index) => {
    if (!heading.id) heading.id = `section-${index + 1}`;
    const link = document.createElement('a');
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent;
    if (heading.tagName === 'H3') link.className = 'outline-sub';
    outline?.append(link);
    links.set(heading, link);
  });
  if (headings.length && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        links.forEach(link => link.classList.remove('active'));
        links.get(entry.target)?.classList.add('active');
      }
    }, { rootMargin: '-15% 0px -70% 0px' });
    headings.forEach(heading => observer.observe(heading));
  }
  // Preserve bookmarks to sections of the former single-page portfolio.
  const legacy = { about: 'profile/', homelab: 'homelab/', usage: 'homelab/#usage', calmland: 'game-server/', chartmaster: 'stock-analysis/', sketchflow: 'sketch-flow/', other: 'other/' };
  const followLegacyLink = () => {
  const key = location.hash.slice(1);
  if (legacy[key] && document.querySelector('.portfolio-hero')) {
    const base = document.querySelector('.portfolio-nav-group a[aria-current="page"]')?.getAttribute('href') || '/';
    location.replace(`${base.replace(/\/$/, '')}/portfolio/${legacy[key]}`);
  }
  };
  window.addEventListener('hashchange', followLegacyLink);
  followLegacyLink();
})();
