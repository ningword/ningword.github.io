(() => {
  if (!('IntersectionObserver' in window) || !('animate' in Element.prototype)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const elements = document.querySelectorAll(
    '[data-story-reveal], body[data-reading-palette="model-minority"] .prose > p:is(:first-child, figure + p, figure + h2 + p)'
  );
  const animations = new Set();
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;

      observer.unobserve(entry.target);
      if (reducedMotion.matches) continue;

      // Keep content visible by default. The browser owns the temporary keyframes.
      const animation = entry.target.animate(
        [{ opacity: 0, transform: 'translateY(20px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 620, easing: 'cubic-bezier(.22,.61,.36,1)' }
      );
      animations.add(animation);
      animation.finished.then(
        () => animations.delete(animation),
        () => animations.delete(animation)
      );
    }
  }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });

  for (const element of elements) {
    if (element.getBoundingClientRect().top >= window.innerHeight) observer.observe(element);
  }

  reducedMotion.addEventListener?.('change', (event) => {
    if (!event.matches) return;
    observer.disconnect();
    for (const animation of animations) animation.cancel();
  });
})();
