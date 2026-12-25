/* Menú de productos de la cabecera: se abre y se cierra solo con <details>; aquí se cierra al pulsar fuera, al elegir o con Escape */
const menu = document.querySelector('.sitio .menu');
document.addEventListener('click', e => { if (!menu.contains(e.target) || e.target.closest('.opciones a')) menu.open = false; });
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !menu.open) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});
