/** Position of a scene in the scroll, 0 to 1. The same two ranges that CSS calls contain and cover. */
export function progress(top: number, height: number, viewport: number, mode: 'contain' | 'cover'): number {
  const travel = mode === 'cover' ? height + viewport : height - viewport;
  const passed = mode === 'cover' ? viewport - top : -top;
  if (travel <= 0) return passed >= 0 ? 1 : 0;
  return Math.min(1, Math.max(0, passed / travel));
}

/** For browsers without scroll timelines: one frame per scroll, and only for scenes on screen. */
export function startScrub(): void {
  if (document.documentElement.dataset['timeline'] !== 'js') return;
  const visible = new Set<HTMLElement>();
  let frame = 0;
  const update = (scene: HTMLElement): void => {
    const box = scene.getBoundingClientRect();
    const mode = scene.dataset['scene'] === 'cover' ? 'cover' : 'contain';
    scene.style.setProperty('--p', progress(box.top, box.height, innerHeight, mode).toFixed(4));
  };
  const schedule = (): void => {
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      visible.forEach(update);
    });
  };
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      const scene = target as HTMLElement;
      // The last update on the way out leaves the scene exactly at its start or end.
      update(scene);
      if (isIntersecting) visible.add(scene);
      else visible.delete(scene);
    }
  });
  document.querySelectorAll<HTMLElement>('[data-scene]').forEach((scene) => observer.observe(scene));
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
}
