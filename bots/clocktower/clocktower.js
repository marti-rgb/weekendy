const menu = document.querySelector('.mobile-menu');
menu?.addEventListener('click', event => {
  if (event.target.closest('a')) menu.open = false;
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.open) {
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

const themeSwitch = document.querySelector('.theme-switch');
const themeKey = 'clocktower-theme';
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyTheme(isDay) {
  document.body.classList.toggle('theme-day', isDay);
  document.body.classList.toggle('theme-night', !isDay);
  themeSwitch.setAttribute('aria-pressed', String(isDay));
  const color = getComputedStyle(document.body).getPropertyValue('--bg-1').trim();
  themeColor?.setAttribute('content', color);
}

if (themeSwitch) {
  let isDay = false;
  try {
    isDay = localStorage.getItem(themeKey) === 'day';
  } catch {
    // The switch still works when storage is disabled.
  }
  applyTheme(isDay);
  themeSwitch.hidden = false;

  themeSwitch.addEventListener('click', () => {
    isDay = !document.body.classList.contains('theme-day');
    applyTheme(isDay);
    try {
      localStorage.setItem(themeKey, isDay ? 'day' : 'night');
    } catch {
      // A storage restriction should not undo the visible theme change.
    }
  });
}

const town = document.querySelector('.poster-town');
if (town) {
  const stage = town.closest('.poster-stage');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let framePending = false;

  function updateParallax() {
    framePending = false;
    if (reducedMotion.matches) {
      town.style.removeProperty('--town-parallax');
      return;
    }
    const bounds = stage.getBoundingClientRect();
    if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
    const progress = Math.min(1, Math.max(0, -bounds.top / bounds.height));
    town.style.setProperty('--town-parallax', `-${(progress * 12).toFixed(2)}%`);
  }

  function scheduleParallax() {
    if (framePending || reducedMotion.matches) return;
    framePending = true;
    window.requestAnimationFrame(updateParallax);
  }

  window.addEventListener('scroll', scheduleParallax, { passive: true });
  window.addEventListener('resize', scheduleParallax);
  window.addEventListener('pageshow', scheduleParallax);
  reducedMotion.addEventListener('change', updateParallax);
  scheduleParallax();
}
