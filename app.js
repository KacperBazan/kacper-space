// External websites open in a new tab; local pages and email keep their native behavior.
document.querySelectorAll('a[href]').forEach(link => {
  if (link.origin !== location.origin && /^https?:$/.test(link.protocol)) {
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
  }
});
// Preserve old bookmarks to the Icarus project.
if (location.hash === '#icarus') location.replace('icarus.html');

// Remember the most recent mouse direction without running an animation loop.
// Quick re-entry continues from the current animated position instead of snapping.
const revealCard = document.querySelector('.tile-icarus');
const revealLayer = revealCard?.querySelector('.project-reveal');
if (revealCard && revealLayer) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let previousPointer = null;
  let direction = { x: 0, y: 1 };
  let animation = null;
  let inside = false;
  function rememberPointer(event) {
    if (event.pointerType !== 'mouse') return;
    if (previousPointer) {
      const dx = event.clientX - previousPointer.x;
      const dy = event.clientY - previousPointer.y;
      const magnitude = Math.max(Math.abs(dx), Math.abs(dy));
      if (magnitude > 0) direction = { x: dx / magnitude, y: dy / magnitude };
    }
    previousPointer = { x: event.clientX, y: event.clientY };
  }
  document.addEventListener('pointermove', rememberPointer, { passive: true });
  window.addEventListener('scroll', () => { previousPointer = null; }, { passive: true });
  function reveal(show, vector = direction) {
    const computed = getComputedStyle(revealLayer);
    let from = { opacity: computed.opacity, transform: computed.transform };
    if (show && Number(computed.opacity) < 0.01) {
      from = { opacity: '0', transform: 'translate3d(' + (-15 * vector.x) + 'px,' + (-15 * vector.y) + 'px,0)' };
    }
    animation?.cancel();
    const to = {
      opacity: show ? '1' : '0',
      transform: show ? 'translate3d(0,0,0)' : 'translate3d(' + (15 * vector.x) + 'px,' + (15 * vector.y) + 'px,0)'
    };
    revealLayer.style.opacity = to.opacity;
    revealLayer.style.transform = to.transform;
    revealCard.dataset.revealed = String(show);
    if (!reduceMotion.matches) {
      animation = revealLayer.animate([from, to], { duration: 320, easing: 'cubic-bezier(.23,1,.32,1)' });
    }
  }
  revealCard.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    rememberPointer(event);
    inside = true;
    reveal(true);
  });
  revealCard.addEventListener('pointerleave', event => {
    if (event.pointerType !== 'mouse') return;
    rememberPointer(event);
    inside = false;
    if (!revealCard.matches(':focus-visible')) reveal(false);
  });
  revealCard.addEventListener('focus', () => {
    if (revealCard.matches(':focus-visible')) reveal(true, { x: 0, y: 0 });
  });
  revealCard.addEventListener('blur', () => { if (!inside) reveal(false, { x: 0, y: 0 }); });
  revealCard.addEventListener('pointercancel', () => { inside = false; reveal(false, { x: 0, y: 0 }); });
}
