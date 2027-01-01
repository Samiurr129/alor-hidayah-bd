/* Shared by the page: which stories are out, the 8 PM countdown and the reader. */
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
const LINK = { fb: 'https://www.facebook.com/profile.php?id=61597782083804', ig: 'https://www.instagram.com/alor_hidayah_bd/' };
const MONTH = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
const dayName = s => { const [, m, d] = s.day.split('-').map(Number); return bn(d) + ' ' + MONTH[m - 1]; };
const at = s => Date.parse(s.day + (s.at || 'T12:00:00Z'));          // 12:00 UTC is 6 PM in Dhaka
const NOW = () => Date.now(), out = s => NOW() >= at(s);
const LATEST = () => STORIES.filter(out).at(-1) || STORIES[0], NEXT = () => STORIES.find(s => !out(s));
const dhaka = t => new Date(t + 216e5).toISOString().slice(0, 10);
const when = s => { const d = (Date.parse(s.day) - Date.parse(dhaka(NOW()))) / 864e5; return d === 0 ? 'আজ সন্ধ্যা ৬টায়' : d === 1 ? 'আগামীকাল সন্ধ্যা ৬টায়' : dayName(s) + ', সন্ধ্যা ৬টায়'; };
const ICON = { x: '<path d="M5 5l14 14M19 5L5 19"/>', l: '<path d="M15 4l-8 8 8 8"/>', r: '<path d="M9 4l8 8-8 8"/>', share: '<path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/>' };
const icon = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;

function tick() {
  const n = NEXT(); let text = 'নতুন গল্প শিগগির আসছে';
  if (n) {
    const all = Math.max(0, Math.floor((at(n) - NOW()) / 1000)), h = Math.floor(all / 3600), m = Math.floor(all % 3600 / 60), s = all % 60;
    text = h > 47 ? `আর ${bn(Math.floor(h / 24))} দিন` : h ? `আর ${bn(h)} ঘণ্টা ${bn(m)} মিনিট` : `আর ${bn(m)} মিনিট ${bn(s)} সেকেন্ড`;
  }
  for (const e of $$('[data-count]')) e.textContent = text;
}

let rd;
function openStory(id) {
  const s = STORIES.find(x => x.id === id); if (!s || !out(s)) return;
  if (!rd) {
    rd = document.createElement('dialog'); rd.id = 'rd'; document.body.append(rd);
    rd.addEventListener('close', () => { rd.innerHTML = ''; document.documentElement.style.overflow = ''; });
  }
  rd.setAttribute('aria-label', s.title);
  rd.innerHTML = `<div class="bar"><div class="dots">${s.f.map(() => '<i></i>').join('')}<i></i></div><button class="x" aria-label="বন্ধ করুন">${icon('x')}</button></div>
  <button class="nav pv" aria-label="আগের ছবি">${icon('l')}</button><button class="nav nx" aria-label="পরের ছবি">${icon('r')}</button>
  <div class="pages" tabindex="0">${s.f.map((f, i) => `<section data-c="${f.c}"><figure><img src="img/${f.i}.webp" alt="" ${i > 1 ? 'loading="lazy"' : ''}></figure><div class="say"><p>${f.t}</p><p class="src">সূত্র: ${f.s}</p></div></section>`).join('')}
  <section class="last" data-c="${s.c}"><div>${s.v ? `<video controls playsinline preload="none" poster="img/${s.cover}.webp" src="v/${s.n}.mp4"></video>` : ''}<div><h2>${s.title}</h2><p>${s.moral}</p>
  <div class="go"><a href="${s.fb || LINK.fb}" target="_blank" rel="noopener">Facebook-এ দেখুন</a><a href="${s.ig || LINK.ig}" target="_blank" rel="noopener">Instagram-এ দেখুন</a><button class="q" data-share>${icon('share')}<span>গল্পটি পাঠান</span></button></div><p class="src">${s.send}</p></div></div></section></div>`;
  const p = $('.pages', rd), d = $$('.dots i', rd), last = d.length - 1; let to = 0;
  const step = k => { to = Math.min(last, Math.max(0, to + k)); p.scrollTo({ left: to * p.clientWidth, behavior: 'smooth' }); };
  let still; const settle = () => { clearTimeout(still); still = setTimeout(() => { to = Math.round(p.scrollLeft / p.clientWidth); }, 160); };
  const mark = () => {
    const i = Math.round(p.scrollLeft / p.clientWidth), v = $('video', rd);
    d.forEach((e, j) => e.classList.toggle('on', j <= i)); rd.style.setProperty('--rc', p.children[i].dataset.c);
    $('.pv', rd).hidden = !i; $('.nx', rd).hidden = i === d.length - 1; if (v && i < d.length - 1) v.pause();
  };
  p.addEventListener('scroll', () => { mark(); settle(); }, { passive: true });
  $('.x', rd).onclick = () => rd.close(); $('.pv', rd).onclick = () => step(-1); $('.nx', rd).onclick = () => step(1);
  rd.onkeydown = e => { if (e.target.tagName === 'VIDEO') return; const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); step(k); } };
  $('[data-share]', rd).onclick = async e => {
    const url = new URL('s/' + s.id + '/', location.href.split('#')[0]).href, t = $('span', e.currentTarget);
    const copy = async () => { try { await navigator.clipboard.writeText(url); t.textContent = 'লিংক কপি হয়েছে'; } catch { t.textContent = 'লিংক কপি করা গেল না'; } };
    if (!navigator.share) return copy();
    try { await navigator.share({ title: s.title, url }); } catch (x) { if (x.name !== 'AbortError') copy(); }
  };
  document.documentElement.style.overflow = 'hidden'; rd.showModal(); p.scrollLeft = 0; mark(); p.focus({ preventScroll: true });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) { e.preventDefault(); openStory(b.dataset.open); } });

function start(render) {
  render(); tick(); let n = NEXT()?.id;
  setInterval(() => { if (NEXT()?.id !== n) { n = NEXT()?.id; render(); } tick(); }, 1000);
  if (location.hash.length > 1) openStory(location.hash.slice(1));
}
