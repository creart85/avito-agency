const materials = document.getElementById('nav-materials');

if (materials) {
  const summary = materials.querySelector('summary');

  materials.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !materials.open) return;
    event.preventDefault();
    materials.open = false;
    summary.focus();
  });

  materials.addEventListener('focusout', event => {
    if (event.relatedTarget && !materials.contains(event.relatedTarget)) materials.open = false;
  });

  document.addEventListener('click', event => {
    if (!materials.contains(event.target)) materials.open = false;
  });
}
