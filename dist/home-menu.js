const menuButton = document.querySelector('.menu-switch');
const navigation = document.getElementById('primary-nav');
const compact = window.matchMedia('(max-width: 68rem)');

function showMenu(open) {
  if (!open) document.getElementById('nav-materials')?.removeAttribute('open');
  navigation.hidden = compact.matches && !open;
  menuButton.hidden = !compact.matches;
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}

menuButton.addEventListener('click', () => showMenu(navigation.hidden));
compact.addEventListener('change', () => showMenu(false));
navigation.addEventListener('click', event => {
  if (compact.matches && event.target.closest('a')) showMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && compact.matches && !navigation.hidden && !event.defaultPrevented) {
    showMenu(false);
    menuButton.focus();
  }
});
function closeOutside(event) {
  if (compact.matches && !navigation.hidden && !event.target.closest('.masthead-inner')) {
    showMenu(false);
  }
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
showMenu(false);
