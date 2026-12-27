// A scalloped iris with each spoke centred on the theme button. Matching
// vertices let the compositor interpolate between both polygons.
function iris(x, y, radius) {
  const points = Array.from({ length: 72 }, (_, i) => {
    const a = Math.PI * (i / 36 + 0.03);
    const r = radius * [1.38, 1.15, 1.07, 1.04, 1.07, 1.15][i % 6];
    return (x + Math.cos(a) * r).toFixed(1) + 'px ' + (y + Math.sin(a) * r).toFixed(1) + 'px';
  });
  return 'polygon(' + points.join(',') + ')';
}
export function changeInk(button, change) {
  const root = document.documentElement;
  const rect = button.getBoundingClientRect();
  const x = rect.left + rect.width / 2,
    y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const start = iris(x, y, 3),
    end = iris(x, y, radius);
  root.style.setProperty('--web-start', start);
  root.style.setProperty('--web-end', end);
  // A short two-ink registration streak follows the new palette even on
  // browsers without snapshot transitions.
  function print() {
    change();
    const wave = document.createElement('div');
    wave.className = 'web-wave';
    wave.setAttribute('aria-hidden', 'true');
    wave.style.setProperty('--origin', x + 'px ' + y + 'px');
    document.body.append(wave);
    const animation = wave.animate(
      [
        { clipPath: start, opacity: 0.8 },
        { opacity: 0.6, offset: 0.38 },
        { clipPath: end, opacity: 0 },
      ],
      { duration: 660, easing: 'cubic-bezier(.32,.04,.28,1)', fill: 'both' },
    );
    animation.onfinish = animation.oncancel = () => wave.remove();
  }
  if (!document.startViewTransition) return print();
  const turn = document.startViewTransition(print);
  turn.finished.then(() => {
    if (root.dataset.fx !== 'full' || scrollY > 100) return;
    document.querySelector('.intro h1')?.animate(
      [
        { filter: 'drop-shadow(-4px 0 #ff2f53) drop-shadow(4px 1px #15d6db)', translate: '2px 0' },
        { filter: 'drop-shadow(2px 1px #ff2f53) drop-shadow(-2px 0 #15d6db)', translate: '-2px 0' },
        { filter: 'none', translate: '0 0' },
      ],
      { duration: 185, easing: 'steps(5)' },
    );
  });
}
