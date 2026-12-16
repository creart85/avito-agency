export function getCasePageStarts(count, visible) {
  if (count === 0) return [];
  const last = Math.max(0, count - visible);
  const starts = [];
  for (let index = 0; index < last; index += visible) starts.push(index);
  starts.push(last);
  return starts;
}

export function getAdjacentCaseStart(starts, current, direction) {
  if (direction > 0) return starts.find(start => start > current + 0.05) ?? starts.at(-1) ?? 0;
  return starts.filter(start => start < current - 0.05).at(-1) ?? starts[0] ?? 0;
}

export function initializePageNavigation() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const topButton = document.getElementById('back-to-top');
  if (topButton) {
    const updateTopButton = () => { topButton.hidden = window.scrollY <= 400; };
    window.addEventListener('scroll', updateTopButton, { passive: true });
    updateTopButton();
    topButton.addEventListener('click', () => {
      document.getElementById('hero-title')?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: reducedMotion.matches ? 'auto' : 'smooth' });
    });
  }

  const track = document.getElementById('cases-track');
  if (!track) return;
  const cards = [...track.querySelectorAll('.case')];
  const featuredCount = Number(track.dataset.featuredCount);
  const controls = document.getElementById('case-controls');
  const picker = document.getElementById('case-picker');
  const viewToggle = document.getElementById('cases-view-toggle');
  const viewCollapse = document.getElementById('cases-view-collapse');
  const end = document.getElementById('cases-end');
  const expandLabel = viewToggle.textContent;

  function setExpanded(expanded) {
    viewToggle.setAttribute('aria-expanded', String(expanded));
    viewToggle.textContent = expanded ? 'Свернуть список' : expandLabel;
    controls.hidden = !expanded;
    end.hidden = !expanded;
    for (const card of cards.slice(featuredCount)) {
      card.hidden = !expanded;
    }
  }

  function showCase(card) {
    if (!card) return;
    if (card.hidden) setExpanded(true);
    card.querySelector('.case-story').open = true;
    card.querySelector('summary').focus({ preventScroll: true });
    card.scrollIntoView({ block: 'start', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  }

  viewToggle.hidden = cards.length <= featuredCount;
  viewToggle.addEventListener('click', () => setExpanded(controls.hidden));
  viewCollapse.addEventListener('click', () => {
    setExpanded(false);
    viewToggle.focus({ preventScroll: true });
    viewToggle.scrollIntoView({ block: 'center', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  });
  picker.addEventListener('change', () => {
    if (picker.value !== '') showCase(cards[Number(picker.value)]);
    picker.value = '';
  });

  function openLinkedCase() {
    const linked = cards.find(card => '#' + card.id === location.hash);
    if (linked) showCase(linked);
  }

  setExpanded(false);
  openLinkedCase();
  window.addEventListener('hashchange', openLinkedCase);
}
