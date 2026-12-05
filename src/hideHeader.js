let lastY = window.scrollY;

window.addEventListener('scroll', () => {
  const nav = document.querySelector('.landing-nav');
  const y = window.scrollY;
  if (!nav || Math.abs(y - lastY) < 6) return;

  // hide when scrolling down, show when scrolling up or near the top
  nav.classList.toggle('nav-hidden', y > lastY && y > 80);
  lastY = y;
}, { passive: true });
