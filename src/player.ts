// The discography player: every song in music.ts as one playlist that plays straight through.
// Plays through the official YouTube embed (free, no sign-in). The video stays on screen while playing: the YouTube
// embed rules ask for a visible player, and for these tracks it just shows the cover art.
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

  root.innerHTML = `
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
      yt = new window.YT!.Player($('#pl-yt'), {
        width: '100%', height: '100%', videoId: TRACKS[Math.max(cur, 0)].yt,
        playerVars: { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 },
        events: {
          onReady: () => done(),
          onStateChange: (e: { data: number }) => {
            if (e.data === 0) step(1);                         // ended: next song
            if (e.data === 1) failed = 0;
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
