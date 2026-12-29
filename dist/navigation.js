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
  const cards = [...track.querySelectorAll('.project')];
  const count = Number(track.dataset.featuredCount);
  const controls = document.getElementById('case-controls');
  const picker = document.getElementById('case-picker');
  const toggle = document.getElementById('cases-view-toggle');
  const collapse = document.getElementById('cases-view-collapse');
  const scroll = document.getElementById('cases-scroll');
  const slider = scroll.querySelector('input');
  const prev = document.getElementById('cases-prev');
  const next = document.getElementById('cases-next');
  const counter = document.getElementById('cases-position');
  const label = toggle.textContent;
  const modal = document.getElementById('case-detail');
  const inner = modal.querySelector('.detail-inner');
  let active;
  let expanded = false;
  let remembered = 0;

  const perView = () => Math.min(count, Number.parseInt(getComputedStyle(track).getPropertyValue('--per-view'), 10) || 1);
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft || track.clientWidth;
  const current = () => Math.max(0, Math.min(count - perView(), track.scrollLeft / step()));
  function sync() {
    if (expanded) return;
    const position = current(), index = Math.round(position);
    slider.max = count - perView();
    slider.value = index;
    prev.disabled = position < .05;
    next.disabled = position > Number(slider.max) - .05;
    counter.textContent = perView() === 1 ? `${index + 1} из ${count}` : `${index + 1}–${index + perView()} из ${count}`;
    slider.setAttribute('aria-valuetext', counter.textContent);
  }
  function go(index, animate = true) {
    track.scrollTo({ left: Math.max(0, index) * step(), behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant' });
    sync();
  }
  function move(direction) {
    go(getAdjacentCaseStart(getCasePageStarts(count, perView()), current(), direction));
  }
  function setExpanded(value) {
    if (value) remembered = Math.round(current());
    expanded = value;
    toggle.setAttribute('aria-expanded', String(value));
    toggle.textContent = value ? 'Свернуть список' : label;
    track.classList.toggle('all-projects', value);
    cards.slice(count).forEach(card => { card.hidden = !value; });
    collapse.hidden = !value;
    scroll.hidden = value;
    if (!value) go(remembered, false);
  }
  function showCase(card, opener) {
    if (!card || modal.open) return;
    if (active) restoreCase();
    const story = card.querySelector('.case-story');
    if (!modal.showModal) {
      if (card.hidden) setExpanded(true);
      story.open = true;
      story.scrollIntoView({block: 'center'});
      return;
    }
    const report = story.querySelector('.project-report');
    active = {story, report, opener: opener || story.querySelector('summary')};
    document.getElementById('case-detail-title').textContent = card.querySelector('h3').textContent;
    const context = [...card.children].filter(child => !child.matches('.case-story, .project-heading, .project-kind'));
    const overview = document.createElement('div');
    overview.className = 'detail-intro';
    const evidence = document.createElement('button');
    evidence.className = 'go-to-shots';
    evidence.type = 'button';
    evidence.textContent = 'К снимкам из Авито';
    evidence.addEventListener('click', () => {
      const firstLink = report.querySelector('.project-shots a');
      firstLink.scrollIntoView({block:'center',behavior:'instant'});
      firstLink.focus({preventScroll:true});
    });
    overview.append(evidence);
    for (const child of context) overview.append(child.cloneNode(true));
    report.querySelector('.project-copy').prepend(overview);
    inner.append(report);
    document.documentElement.classList.add('story-open');
    modal.showModal();
    modal.scrollTop = 0;
  }
  if (modal.showModal) cards.forEach(card => {
    const summary = card.querySelector('summary');
    summary.setAttribute('aria-haspopup','dialog');
    summary.setAttribute('aria-label','Посмотреть кейс «' + card.getAttribute('aria-label') + '»');
    summary.addEventListener('click', event => { event.preventDefault(); showCase(card, summary); });
  });
  document.getElementById('detail-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
  });
  function restoreCase() {
    if (!active || modal.open) return;
    const {report, story, opener} = active;
    report.querySelector('.detail-intro').remove();
    story.append(report);
    document.documentElement.classList.remove('story-open');
    active = null;
    if (location.hash.startsWith('#case-')) history.replaceState(null, '', '#cases');
    opener.focus({preventScroll: true});
  }
  modal.addEventListener('close', restoreCase);
  function openLinkedCase() {
    const card = cards.find(card => '#' + card.id === location.hash);
    if (!card) return;
    if (card.hidden) setExpanded(true);
    if (!expanded) go(cards.indexOf(card), false);
    card.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    showCase(card);
  }
  document.querySelectorAll('.hero-proof a').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    showCase(document.getElementById(link.hash.slice(1)), link);
  }));
  controls.hidden = false;
  prev.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  slider.addEventListener('input', () => go(Number(slider.value), false));
  track.addEventListener('scroll', sync, {passive: true});
  window.addEventListener('resize', sync);
  toggle.addEventListener('click', () => setExpanded(!expanded));
  collapse.addEventListener('click', () => {
    setExpanded(false);
    toggle.focus({preventScroll: true});
    document.getElementById('cases').scrollIntoView({block: 'start'});
  });
  picker.addEventListener('change', () => {
    if (picker.value !== '') showCase(cards[Number(picker.value)], picker);
    picker.value = '';
  });
  setExpanded(false);
  openLinkedCase();
  window.addEventListener('hashchange', openLinkedCase);
}
