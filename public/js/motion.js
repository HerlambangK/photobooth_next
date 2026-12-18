const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const active = new Map();

// Reveal the next screen like a print sliding out of a photobooth.
export function reveal(element, { direction = 1, compact = false } = {}) {
  active.get(element)?.revert();
  const { gsap } = window;
  if (!gsap || reducedMotion.matches) return;
  const ease = compact ? 'power2.out' : 'power3.out';
  const tween = gsap.fromTo(element, {
    opacity: compact ? .45 : .7,
    y: (compact ? 8 : 24) * direction,
    clipPath: compact ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 12% 0% round 14px)',
  }, {
    opacity: 1,
    y: 0,
    clipPath: 'inset(0% 0% 0% 0% round 0px)',
    duration: compact ? .26 : .54,
    ease,
    clearProps: 'opacity,transform,clipPath',
    onComplete: () => active.delete(element),
  });
  active.set(element, tween);
}

reducedMotion.addEventListener('change', ({ matches }) => {
  if (matches) {
    for (const tween of active.values()) tween.revert();
    active.clear();
  }
});
