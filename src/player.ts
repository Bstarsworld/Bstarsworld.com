// The discography player: every song in music.ts as one playlist that plays straight through.
// Plays through the official YouTube embed (free, no sign-in). The video stays on screen while playing: the YouTube
// embed rules ask for a visible player, and for these tracks it just shows the cover art.
// The box never covers the globe for good: drag it anywhere by its top strip (or the song bar), or close it with the ✕,
// which pauses the music and leaves a small "Music" button that brings it back.
import { TRACKS, STREAM_LINKS, type Track } from './music';

type YTPlayer = {
  loadVideoById(id: string): void; playVideo(): void; pauseVideo(): void; getPlayerState(): number;
};
declare global {
  interface Window { YT?: { Player: new (el: HTMLElement, o: object) => YTPlayer }; onYouTubeIframeAPIReady?: () => void }
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const by = (t: Track) => (t.feature ? `${t.with} feat. Bstar` : t.with ? `Bstar & ${t.with}` : 'Bstar');
const own = TRACKS.filter((t) => !t.feature).length;

export function createPlayer(root: HTMLElement) {
  let yt: YTPlayer | null = null, ready: Promise<void> | null = null;
  let cur = -1, playing = false, failed = 0;
  let closed = false, resume = false;                        // resume: it was playing when closed, so reopening carries on
  let spot: { right: number; bottom: number } | null = null; // where the visitor dragged it; null = its usual corner

  root.innerHTML = `
    <button class="pl-pill" aria-label="Show the music player">♪ Music</button>
    <div class="pl-top">
      <button class="pl-grip" aria-label="Move the music player: drag it, or use the arrow keys" title="Drag to move"></button>
      <button class="pl-x" aria-label="Close the music player" title="Close">✕</button>
    </div>
    <div class="pl-video"><div id="pl-yt"></div></div>
    <ol class="pl-list" aria-label="Bstar's discography">
      ${TRACKS.map((t, i) => `${t.feature && !TRACKS[i - 1]?.feature ? '<li class="pl-head">Features</li>' : ''}
        <li><button data-i="${i}"><span class="n">${i + 1}</span><span class="tt">${esc(t.title)}<small>${esc(by(t))}${t.year ? ` · ${t.year}` : ''}</small></span><span class="eq" aria-hidden="true"><b></b><b></b><b></b></span></button></li>`).join('')}
      <li class="pl-links">Also on ${STREAM_LINKS.map((l) => `<a href="${l.url}" target="_blank" rel="noopener">${l.name}</a>`).join(' · ')}</li>
    </ol>
    <div class="pl-bar">
      <button class="pl-main" aria-label="Play">
        <span class="pl-art"></span>
        <span class="pl-now"><b>Play my music</b><small>${own} songs + ${TRACKS.length - own} features · plays straight through</small></span>
      </button>
      <div class="pl-ctrl">
        <button class="pl-prev" aria-label="Previous song">⏮</button>
        <button class="pl-play" aria-label="Play">▶</button>
        <button class="pl-next" aria-label="Next song">⏭</button>
        <button class="pl-open" aria-label="Show the song list" aria-expanded="false">☰</button>
      </div>
    </div>`;

  const $ = <T extends HTMLElement>(s: string) => root.querySelector(s) as T;
  const list = $('.pl-list'), playBtn = $('.pl-play'), openBtn = $('.pl-open');

  const loadApi = () => ready ??= new Promise<void>((done) => {
    window.onYouTubeIframeAPIReady = () => {
      // Our own iframe rather than the one YouTube makes: its "allow" leaves out fullscreen, so the browser itself stops a
      // double-click on the video from filling the screen over the globe (fs=0 hides YouTube's fullscreen button).
      const f = document.createElement('iframe');
      f.id = 'pl-yt'; f.title = "Bstar's music"; f.allow = 'autoplay; encrypted-media'; f.referrerPolicy = 'strict-origin-when-cross-origin';
      f.src = `https://www.youtube.com/embed/${TRACKS[Math.max(cur, 0)].yt}?${new URLSearchParams({ enablejsapi: '1', origin: location.origin, autoplay: '1', playsinline: '1', rel: '0', fs: '0' })}`;
      $('#pl-yt').replaceWith(f);
      yt = new window.YT!.Player(f, {
        events: {
          onReady: () => done(),
          onStateChange: (e: { data: number }) => {
            if (e.data === 0) step(1);                         // ended: next song
            if (e.data === 1) failed = 0;
            if (e.data === 1 && closed) { resume = true; yt!.pauseVideo(); }   // closed while the song was still loading
            setPlaying(e.data === 1 || e.data === 3);
          },
          onError: () => { if (++failed < TRACKS.length) step(1); },   // a song that won't embed: skip it
        },
      });
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.append(s);
  });

  function setPlaying(on: boolean) {
    playing = on;
    root.classList.toggle('playing', on);
    playBtn.textContent = on ? '⏸' : '▶';
    playBtn.setAttribute('aria-label', on ? 'Pause' : 'Play');
  }

  async function play(i: number) {
    cur = (i + TRACKS.length) % TRACKS.length;
    const t = TRACKS[cur];
    root.classList.add('on');
    $('.pl-now').innerHTML = `<b>${esc(t.title)}</b><small>${esc(by(t))}</small>`;
    $('.pl-art').style.backgroundImage = `url(https://i.ytimg.com/vi/${t.yt}/mqdefault.jpg)`;
    list.querySelectorAll('button').forEach((b) => b.classList.toggle('cur', Number(b.dataset.i) === cur));
    list.querySelector('.cur')?.scrollIntoView({ block: 'nearest' });
    if ('mediaSession' in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: t.title, artist: by(t), artwork: [{ src: `https://i.ytimg.com/vi/${t.yt}/hqdefault.jpg`, sizes: '480x360' }] });
    const first = !yt;
    await loadApi();
    if (!first) yt!.loadVideoById(t.yt);
  }
  const step = (d: number) => play(cur + d);
  function toggle() {
    if (cur < 0) return play(0);
    if (!yt) return;
    if (playing) yt.pauseVideo(); else yt.playVideo();
  }
  function openList(on = !root.classList.contains('list')) {
    root.classList.toggle('list', on);
    openBtn.setAttribute('aria-expanded', String(on));
  }

  function setClosed(on: boolean) {
    closed = on;
    if (on) { resume = playing; if (playing) yt?.pauseVideo(); }
    else if (resume) { resume = false; yt?.playVideo(); }
    root.classList.toggle('closed', on);
    layout();
    $(on ? '.pl-pill' : '.pl-x').focus({ preventScroll: true });
  }

  // Position: distances from the right and bottom edges, so the song bar stays put while the video or list opens above it.
  // Always kept fully on screen; if it's ever taller than the screen, the top strip (with the ✕) wins.
  const GAP = 8;
  function layout() {
    root.classList.toggle('moved', !!spot && !closed);
    root.style.right = root.style.bottom = '';
    const w = root.offsetWidth, h = root.offsetHeight;
    if (spot && !closed) root.style.right = `${Math.max(GAP, Math.min(spot.right, innerWidth - w - GAP))}px`;
    const want = spot && !closed ? spot.bottom : parseFloat(getComputedStyle(root).bottom);
    const bottom = Math.min(Math.max(GAP, want), innerHeight - h - GAP);
    if (bottom !== want || (spot && !closed)) root.style.bottom = `${bottom}px`;
  }
  function moveTo(right: number, bottom: number) {
    const w = root.offsetWidth, h = root.offsetHeight;
    spot = { right: Math.max(GAP, Math.min(right, innerWidth - w - GAP)), bottom: Math.min(Math.max(GAP, bottom), innerHeight - h - GAP) };
    layout();
  }
  const place = () => { const r = root.getBoundingClientRect(); return { right: innerWidth - r.right, bottom: innerHeight - r.bottom }; };

  // Drag by the top strip or the song bar. A press that moves less than 6px is still a normal tap on whatever is under it.
  let drag: { id: number; x: number; y: number; right: number; bottom: number; on: boolean } | null = null, dragged = false;
  root.addEventListener('pointerdown', (e) => {
    dragged = false;
    const t = e.target as HTMLElement;
    if (closed || e.button !== 0 || !t.closest('.pl-top, .pl-bar') || t.closest('.pl-x')) return;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, ...place(), on: false };
    root.classList.add('pressed');                           // the video stops swallowing the pointer while we watch it
  });
  addEventListener('pointermove', (e) => {                   // on the window: a fast flick leaves the box straight away
    if (!drag || e.pointerId !== drag.id) return;
    if (!e.buttons) return drop();
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.hypot(dx, dy) < 6) return;
      drag.on = dragged = true;
      root.setPointerCapture(e.pointerId);
      root.classList.add('dragging');
    }
    moveTo(drag.right - dx, drag.bottom - dy);
  });
  const drop = () => { drag = null; root.classList.remove('dragging', 'pressed'); };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  root.addEventListener('click', (e) => { if (dragged) { dragged = false; e.stopPropagation(); e.preventDefault(); } }, true);
  $('.pl-grip').addEventListener('keydown', (e) => {
    const step = ({ ArrowLeft: [24, 0], ArrowRight: [-24, 0], ArrowUp: [0, 24], ArrowDown: [0, -24] } as Record<string, number[]>)[e.key];
    if (!step) return;
    e.preventDefault();
    const p = place(); moveTo(p.right + step[0], p.bottom + step[1]);
  });
  new ResizeObserver(layout).observe(root);
  addEventListener('resize', layout);

  $('.pl-x').addEventListener('click', () => setClosed(true));
  $('.pl-pill').addEventListener('click', () => setClosed(false));
  $('.pl-main').addEventListener('click', () => (cur < 0 ? play(0) : openList()));
  playBtn.addEventListener('click', toggle);
  $('.pl-prev').addEventListener('click', () => step(-1));
  $('.pl-next').addEventListener('click', () => step(1));
  openBtn.addEventListener('click', () => openList());
  list.querySelectorAll<HTMLButtonElement>('button[data-i]').forEach((b) => b.addEventListener('click', () => play(Number(b.dataset.i))));
  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('nexttrack', () => step(1));
    navigator.mediaSession.setActionHandler('previoustrack', () => step(-1));
  }
}
