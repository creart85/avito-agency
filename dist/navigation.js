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
  const more = document.getElementById('cases-view-more');
  const label = toggle.textContent;
  const modal = document.getElementById('case-detail');
  const inner = modal.querySelector('.detail-inner');
  const previous = document.getElementById('cases-prev');
  const next = document.getElementById('cases-next');
  const starts = getCasePageStarts(cards.length, 1);
  let active;
  let visible = count;

  function display(limit, filter = '') {
    visible = limit;
    picker.value = filter;
    const filtered = filter !== '';
    const all = limit === cards.length && !filtered;
    cards.forEach((card, i) => { card.hidden = filtered ? i !== Number(filter) : i >= limit; });
    track.classList.toggle('filtered-project', filtered);
    toggle.setAttribute('aria-expanded', String(all));
    toggle.textContent = all ? 'Свернуть список' : label;
    more.hidden = all || filtered;
    collapse.hidden = limit === count && !filtered;
  }
  function showCase(card, opener, switching = false) {
    if (!card || (modal.open && !switching)) return;
    if (active) restoreCase(switching);
    const story = card.querySelector('.case-story');
    if (!modal.showModal) {
      if (card.hidden) display(cards.length);
      story.open = true;
      story.scrollIntoView({block: 'center'});
      return;
    }
    const position = cards.indexOf(card);
    previous.disabled = position === 0;
    next.disabled = position === cards.length - 1;
    const report = story.querySelector('.project-report');
    active = {story, report, position, opener: opener || story.querySelector('summary')};
    document.getElementById('case-detail-title').textContent = card.querySelector('h3').textContent;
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
    overview.append(card.querySelector('.cv-visual').cloneNode(true));
    report.querySelector('.project-copy').prepend(overview);
    inner.append(report);
    document.documentElement.classList.add('story-open');
    if (!switching) modal.showModal();
    else {
      if (location.hash.startsWith('#case-')) history.replaceState(null, '', '#' + card.id);
      if (document.activeElement.disabled) document.getElementById('detail-close').focus();
    }
    modal.scrollTop = 0;
  }
  function turn(direction) {
    if (!active) return;
    const index = getAdjacentCaseStart(starts, active.position, direction);
    if (index !== active.position) showCase(cards[index], active.opener, true);
  }
  previous.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  modal.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      turn(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  if (modal.showModal) cards.forEach(card => {
    const summary = card.querySelector('summary');
    summary.setAttribute('aria-haspopup','dialog');
    summary.setAttribute('aria-label','Кейс и статистика «' + card.getAttribute('aria-label') + '»');
    summary.addEventListener('click', event => { event.preventDefault(); showCase(card, summary); });
  });
  document.getElementById('detail-close').addEventListener('click', () => modal.close());
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const box = modal.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
  });
  function restoreCase(switching = false) {
    if (!active || (modal.open && !switching)) return;
    const {report, story, opener} = active;
    report.querySelector('.detail-intro').remove();
    story.append(report);
    active = null;
    if (switching) return;
    document.documentElement.classList.remove('story-open');
    if (location.hash.startsWith('#case-')) history.replaceState(null, '', '#cases');
    opener.focus({preventScroll:true});
  }
  modal.addEventListener('close', () => restoreCase());
  function openLinkedCase() {
    const card = cards.find(card => '#' + card.id === location.hash);
    if (!card) return;
    if (card.hidden) display(cards.length);
    card.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
    showCase(card);
  }
  document.querySelectorAll('.hero-proof a').forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    showCase(document.getElementById(link.hash.slice(1)), link);
  }));
  controls.hidden = false;
  toggle.addEventListener('click', () => display(!picker.value && visible === cards.length ? count : cards.length));
  more.addEventListener('click', () => {
    display(cards.length);
    cards[count].querySelector('summary').focus({preventScroll:true});
    cards[count].scrollIntoView({block:'start'});
  });
  collapse.addEventListener('click', () => {
    display(count);
    toggle.focus({preventScroll:true});
    document.getElementById('cases').scrollIntoView({block:'start'});
  });
  picker.addEventListener('change', () => display(visible, picker.value));
  display(count);
  openLinkedCase();
  window.addEventListener('hashchange', openLinkedCase);
}
