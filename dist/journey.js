export function initializeJourney() {
  const section = document.getElementById('approach');
  if (!section) return;

  const background = section.querySelector('.journey-back');
  const line = section.querySelector('.journey-route');
  const desktop = matchMedia('(width > 55rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  let frame = 0;

  function draw() {
    frame = 0;
    const bounds = section.getBoundingClientRect();
    const progress = (innerHeight - bounds.top) / (innerHeight + bounds.height);
    const offset = Math.min(1, Math.max(0, progress)) - .5;
    background.style.transform = `translateY(${offset * 36}px)`;
    line.style.transform = `translateY(${offset * -14}px)`;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function updateMotion() {
    if (desktop.matches) {
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', schedule);
      schedule();
    } else {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      cancelAnimationFrame(frame);
      frame = 0;
      background.style.removeProperty('transform');
      line.style.removeProperty('transform');
    }
  }

  desktop.addEventListener('change', updateMotion);
  updateMotion();
}
