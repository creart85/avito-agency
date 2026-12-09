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
  const controls = document.getElementById('case-controls');
  const previous = document.getElementById('cases-previous');
  const next = document.getElementById('cases-next');
  const picker = document.getElementById('case-picker');
  const arrows = document.getElementById('case-arrows');
  const viewToggle = document.getElementById('cases-view-toggle');
  const viewCollapse = document.getElementById('cases-view-collapse');
  const scrollHelp = document.getElementById('cases-scroll-help');
  const scrollbar = document.getElementById('cases-scrollbar');
  const counter = document.getElementById('case-counter');
  const announcement = document.getElementById('cases-announcement');
  const expandLabel = viewToggle?.textContent;
  let visible = 1;
  let starts = [0];
  let activeStart = 0;
  let expanded = false;

  const step = () => cards.length > 1 ? cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left : track.clientWidth;
  const position = () => track.scrollLeft / (step() || 1);
  const goTo = (index, animate = true) => {
    const card = cards[index];
    if (!card) return;
    track.scrollTo({ left: index * step(), behavior: animate && !reducedMotion.matches ? 'smooth' : 'instant' });
  };

  function updateControls() {
    if (expanded) return;
    activeStart = Math.max(0, Math.min(cards.length - visible, Math.round(position())));
    const end = Math.min(cards.length, activeStart + visible);
    previous.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft >= track.scrollWidth - track.clientWidth - 2;
    const first = activeStart + 1;
    const range = first === end ? `${first}` : `${first}–${end}`;
    counter.textContent = `${range} из ${cards.length}`;
    const message = first === end ? `Кейс ${first} из ${cards.length}.` : `Кейсы ${range} из ${cards.length}.`;
    if (scrollbar) {
      scrollbar.value = activeStart;
      scrollbar.setAttribute('aria-valuetext', message);
    }
    if (announcement.textContent !== message) announcement.textContent = message;
  }

  function refreshLayout() {
    if (expanded) return;
    visible = Math.min(cards.length, parseInt(getComputedStyle(track).getPropertyValue('--visible-cases'), 10) || 1);
    starts = getCasePageStarts(cards.length, visible);
    controls.hidden = starts.length <= 1;
    if (scrollbar) {
      scrollbar.max = Math.max(0, cards.length - visible);
      // Overlay scrollbars do not reserve height and may disappear when idle.
      scrollbar.hidden = starts.length <= 1 || track.offsetHeight - track.clientHeight > 1;
    }
    goTo(Math.min(activeStart, Math.max(0, cards.length - visible)), false);
    updateControls();
  }

  function setExpanded(showAll) {
    expanded = showAll;
    track.classList.toggle('cases-track--expanded', expanded);
    track.tabIndex = expanded ? -1 : 0;
    viewToggle.setAttribute('aria-expanded', String(expanded));
    viewToggle.textContent = expanded ? 'Свернуть список кейсов' : expandLabel;
    arrows.hidden = expanded;
    scrollHelp.hidden = expanded;
    viewCollapse.hidden = !expanded;

    if (expanded) {
      scrollbar.hidden = true;
      track.removeAttribute('aria-roledescription');
      track.removeAttribute('aria-describedby');
      announcement.textContent = `Показаны все ${cards.length} кейсов.`;
    } else {
      track.setAttribute('aria-roledescription', 'карусель');
      track.setAttribute('aria-describedby', scrollHelp.id);
      refreshLayout();
    }
  }

  if (viewToggle && viewCollapse && arrows && scrollHelp && scrollbar) {
    viewToggle.addEventListener('click', () => setExpanded(!expanded));
    viewCollapse.addEventListener('click', () => {
      setExpanded(false);
      viewToggle.focus();
    });
  }
  scrollbar?.addEventListener('input', () => goTo(Number(scrollbar.value), false));
  previous.addEventListener('click', () => goTo(getAdjacentCaseStart(starts, position(), -1)));
  next.addEventListener('click', () => goTo(getAdjacentCaseStart(starts, position(), 1)));
  picker.addEventListener('change', () => {
    if (picker.value === '') return;
    const index = Number(picker.value);
    if (expanded) {
      const card = cards[index];
      card.tabIndex = -1;
      card.focus();
    } else {
      goTo(Math.min(index, Math.max(0, cards.length - visible)), false);
    }
    picker.value = '';
  });
  track.addEventListener('keydown', event => {
    if (expanded || event.target !== track) return;
    const directions = { ArrowLeft: -1, ArrowRight: 1 };
    if (directions[event.key]) {
      event.preventDefault();
      goTo(getAdjacentCaseStart(starts, position(), directions[event.key]));
    } else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      goTo(event.key === 'Home' ? 0 : starts.at(-1));
    }
  });
  track.addEventListener('scroll', updateControls, { passive: true });
  window.addEventListener('resize', refreshLayout, { passive: true });
  refreshLayout();
}
