// The silent highlight reel left of the globe. No sound on purpose: the music box is the only thing on the page you hear.
export function createHero(el: HTMLElement) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  const v = document.createElement('video');
  v.muted = v.loop = v.playsInline = true;
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');   // iPhones look for the attributes
  v.tabIndex = -1; v.disablePictureInPicture = true;
  v.poster = '/hero/moments-poster.jpg';
  v.preload = 'none';
  if (!saveData) v.src = `/hero/moments-${innerWidth <= 700 ? 640 : 1080}.mp4`;
  el.append(v);
  el.classList.add('on');

  // Play only while it can be seen: not under an open place card, not in a hidden tab, not if the visitor asked for less motion.
  const sync = () => {
    if (!saveData && !still.matches && !document.hidden && !document.body.classList.contains('panel-open')) v.play().catch(() => {});
    else v.pause();
  };
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', sync);
  still.addEventListener('change', sync);
  // Battery savers can refuse to start a video on their own; the first touch is allowed to.
  addEventListener('pointerdown', () => { if (v.paused) sync(); });
  sync();
}
