import './style.css';
import { createGlobe } from './globe';
import { PLACES, KIND_LABEL, KIND_COLOR, WORK_COLOR, type Place, type Kind } from './places';
import { createPlayer } from './player';
import { createHero } from './hero';

const $ = <T extends HTMLElement>(s: string) => document.querySelector(s) as T;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const tip = $('#tip'), panel = $('#panel'), list = $('#list');
const countries = new Set(PLACES.map((p) => p.country.split(",").pop()!.trim()));   // "Florida, United States" counts as United States
$('#stats').innerHTML = `<b>${PLACES.length}</b> places <span>·</span> <b>${countries.size}</b> ${countries.size === 1 ? 'country' : 'countries'}`;

const globe = createGlobe($('#globe'), PLACES, {
  hover: (p, x, y) => {
    if (!p) { tip.hidden = true; return; }
    tip.hidden = false;
    tip.innerHTML = `<i style="background:${KIND_COLOR[p.kind]}"></i>${esc(p.city)}<small>${esc(p.country)}</small>`;
    tip.style.transform = `translate(${x + 14}px, ${y + 14}px)`;
  },
  pick: (p) => open(p),
});
globe.ready.then(() => document.body.classList.add('ready'));

function open(p: Place) {
  globe.flyTo(p);
  tip.hidden = true;
  const work = p.work.map((w) => {
    const thumb = w.yt ? `<img src="https://i.ytimg.com/vi/${esc(w.yt)}/mqdefault.jpg" alt="" loading="lazy">` : '';
    const tag = `<span class="tags"><em class="m" style="--c:${WORK_COLOR[w.m]}">${w.m === 'music' ? 'Music' : 'Moment'}</em>${w.type ? `<em>${esc(w.type)}</em>` : ''}</span>`;
    const label = `${thumb}<span class="t">${tag}${esc(w.title)}</span>`;
    return `<li>${w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener">${label}<span class="go" aria-hidden="true">↗</span></a>` : `<div>${label}</div>`}</li>`;
  }).join('');
  panel.innerHTML = `
    <button class="x" aria-label="Close">✕</button>
    <div class="kind" style="--c:${KIND_COLOR[p.kind]}"><i></i>${KIND_LABEL[p.kind]}${p.year ? ` · ${esc(p.year)}` : ''}</div>
    <h2>${esc(p.city)}</h2>
    <div class="country">${esc(p.country)}</div>
    ${p.blurb ? `<p>${esc(p.blurb)}</p>` : ''}
    ${work ? `<ul class="work">${work}</ul>` : ''}`;
  panel.classList.add('open');
  document.body.classList.add('panel-open');
  panel.querySelector('.x')!.addEventListener('click', close);
  list.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b.dataset.id === p.id));
}
function close() {
  panel.classList.remove('open');
  document.body.classList.remove('panel-open');
  list.querySelectorAll('button').forEach((b) => b.classList.remove('on'));
  globe.release();
}
addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

// place list + filter
let filter: Kind | 'all' = 'all';
const shown = (p: Place) => filter === 'all' || p.kind === filter || p.kind === 'both';
function renderList() {
  list.innerHTML = PLACES.filter(shown)
    .sort((a, b) => a.country.localeCompare(b.country) || a.city.localeCompare(b.city))
    .map((p) => `<button data-id="${p.id}"><i style="background:${KIND_COLOR[p.kind]}"></i><span>${esc(p.city)}</span><small>${esc(p.country)}</small></button>`)
    .join('');
  list.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    if (innerWidth <= 700) document.body.classList.remove('list-open');   // small screens: the card takes the list's spot
    open(PLACES.find((p) => p.id === b.dataset.id)!);
  }));
}
document.querySelectorAll<HTMLButtonElement>('#filters button').forEach((b) => b.addEventListener('click', () => {
  filter = b.dataset.f as Kind | 'all';
  document.querySelectorAll('#filters button').forEach((x) => x.classList.toggle('on', x === b));
  globe.setFilter(shown); renderList();
}));
renderList();
$('#toggle-list').addEventListener('click', () => document.body.classList.toggle('list-open'));

createPlayer($('#player'));
globe.ready.then(() => createHero($('#hero')));   // after the globe, so it never slows the world down
