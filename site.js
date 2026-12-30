// Oyun Meta Store'da yayınlanınca linkini tırnakların arasına yaz, VR tuşu kendiliğinden açılır.
const META = '';
const DEPO = 'Haxpier/gloompaws';

const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
const sakin = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- dil ----
const yazilar = $$('[data-tr]').map(e => [e, e.innerHTML, e.dataset.tr]);
let tr = navigator.language.toLowerCase().startsWith('tr');
try { const d = localStorage.getItem('dil'); if (d) tr = d === 'tr'; } catch { }

let surum = '1.0.8', yayin = 'var';
function dilYaz() {
  document.documentElement.lang = tr ? 'tr' : 'en';
  for (const [e, en, t] of yazilar) e.innerHTML = tr ? t : en;
  const dil = $('#dil');
  dil.textContent = tr ? 'EN' : 'TR';
  dil.setAttribute('aria-label', tr ? 'English' : 'Türkçe');
  const ekran = $('#ekran');
  ekran.src = tr ? ekran.dataset.trsrc : ekran.dataset.en;
  pcYaz();
}
$('#dil').onclick = () => { tr = !tr; try { localStorage.setItem('dil', tr ? 'tr' : 'en'); } catch { } dilYaz(); };

// ---- indirme tuşları ----
const telefon = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
function pcYaz() {
  $('.js-pcnot').textContent = yayin === 'yok' ? (tr ? 'Birazdan burada' : 'Coming in a moment')
    : telefon ? (tr ? 'Bilgisayardan gir, telefonda çalışmaz' : 'Open this page on your computer, it does not run on a phone')
    : (tr ? 'Windows 10 ve 11, sürüm ' : 'Windows 10 and 11, version ') + surum;
  for (const t of $$('.js-pc')) {
    t.classList.toggle('kapali', yayin === 'yok');
    if (yayin === 'yok') { t.removeAttribute('href'); t.setAttribute('aria-disabled', 'true'); }
    else { t.href = `https://github.com/${DEPO}/releases/latest/download/GloomPaws-Launcher.exe`; t.removeAttribute('aria-disabled'); }
  }
}
// sürüm numarasını GitHub'daki son yayından al. Daha yayın yoksa tuş boş sayfaya götürmesin
fetch(`https://api.github.com/repos/${DEPO}/releases/latest`).then(async c => {
  if (c.status === 404) yayin = 'yok';
  else if (c.ok) surum = (await c.json()).tag_name.replace(/^v/i, '') || surum;
  pcYaz();
}).catch(() => { });

if (/^https:\/\//.test(META)) {
  const eski = $('.js-vr'), a = document.createElement('a');
  a.className = 'tus mor js-vr';
  a.href = META;
  a.append(...eski.childNodes);
  eski.replaceWith(a);
  a.parentElement.querySelector('.bant').remove();
  const n = yazilar.find(y => y[0] === a.parentElement.querySelector('small'));
  n[1] = 'Quest 2, Quest Pro, Quest 3 and 3S';
  n[2] = 'Quest 2, Quest Pro, Quest 3 ve 3S';
}

// ---- kapılar ----
const kapilar = $$('.kapi');
function kapiAc(k) {
  for (const q of kapilar) {
    q.classList.toggle('acik', q === k);
    $('button', q).setAttribute('aria-expanded', q === k);
  }
}
for (const k of kapilar) {
  $('button', k).onclick = () => kapiAc(k);
  // fareyle üstünde biraz durunca da açılsın
  let bekle;
  k.onpointerenter = e => { if (e.pointerType === 'mouse' && innerWidth > 860) bekle = setTimeout(() => kapiAc(k), 160); };
  k.onpointerleave = () => clearTimeout(bekle);
}

// ---- klavye tuşları ----
const isik = (k, ac) => $$(`kbd[data-k="${k}"]`).forEach(e => e.classList.toggle('basili', ac));
const ad = e => e.key === 'Shift' || e.key === 'Control' ? e.key : e.code;
addEventListener('keydown', e => isik(ad(e), true));
addEventListener('keyup', e => isik(ad(e), false));
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') isik('Fare' + e.button, true); });
for (const o of ['pointerup', 'pointercancel']) addEventListener(o, () => { isik('Fare0', false); isik('Fare2', false); });
addEventListener('blur', () => $$('kbd.basili').forEach(e => e.classList.remove('basili')));

// ---- poz seçme ----
let poz = 'selam', renk = 'mor';
const resim = $('#poz');
function pozYaz() {
  const yol = `resim/poz/${poz}-${renk}.webp`, y = new Image();
  y.onload = () => {
    if (yol !== `resim/poz/${poz}-${renk}.webp`) return; // bu arada başkası seçildi
    resim.src = yol;
    resim.classList.remove('zipla');
    void resim.offsetWidth;
    resim.classList.add('zipla');
  };
  y.src = yol;
  $$('#pozlar button').forEach(b => { const s = b.dataset.p === poz; b.classList.toggle('secili', s); b.setAttribute('aria-pressed', s); });
  $$('#renkler button').forEach(b => { const s = b.dataset.r === renk; b.classList.toggle('secili', s); b.setAttribute('aria-pressed', s); });
}
$$('#pozlar button').forEach(b => b.onclick = () => { poz = b.dataset.p; pozYaz(); });
$$('#renkler button').forEach(b => b.onclick = () => { renk = b.dataset.r; pozYaz(); });

// ---- görününce gelen parçalar ----
const goz = new IntersectionObserver(l => { for (const g of l) if (g.isIntersecting) { g.target.classList.add('geldi'); goz.unobserve(g.target); } }, { threshold: .15 });
$$('.gel, .son').forEach(e => goz.observe(e));

// ---- slime ----
(function () {
  const s = 'http://www.w3.org/2000/svg', kutu = $('#slime');
  let genislik = 0;
  function ciz() {
    if (Math.abs(innerWidth - genislik) < 40) return;
    genislik = innerWidth;
    let t = 11;
    const r = () => (t = t * 16807 % 2147483647) / 2147483647; // hep aynı damlalar çıksın
    const v = document.createElementNS(s, 'svg');
    for (let x = -10; x < genislik;) {
      const w = 26 + r() * 46, h = 18 + r() * r() * 105, p = document.createElementNS(s, 'path');
      p.setAttribute('d', `M${x} 0C${x + w * .22} 0 ${x + w * .3} ${h * .25} ${x + w * .3} ${h * .62}A${w * .2} ${w * .2} 0 0 0 ${x + w * .7} ${h * .62}C${x + w * .7} ${h * .25} ${x + w * .78} 0 ${x + w} 0Z`);
      p.style.setProperty('--s', 3 + r() * 4 + 's');
      p.style.setProperty('--g', -r() * 7 + 's');
      v.append(p);
      if (h > 58) {
        const c = document.createElementNS(s, 'circle');
        c.setAttribute('cx', x + w / 2);
        c.setAttribute('cy', h * .6);
        c.setAttribute('r', w * .1);
        c.style.setProperty('--s', 5 + r() * 5 + 's');
        c.style.setProperty('--g', r() * 6 + 's');
        v.append(c);
      }
      x += w * (.8 + r() * .5);
    }
    kutu.replaceChildren(v);
  }
  ciz();
  addEventListener('resize', ciz);
})();

// ---- yarasalar ve kayan arka plan ----
if (!sakin) {
  const yer = $('#yarasalar'), arka = $('#arka'), giris = $('#giris'), r = Math.random;
  const suru = Array.from({ length: innerWidth < 860 ? 5 : 8 }, (_, i) => {
    yer.insertAdjacentHTML('beforeend', '<svg><use href="#yarasa"/></svg>');
    const y = { e: yer.lastElementChild, bekle: .8 + i * 1.1 };
    y.e.style.visibility = 'hidden';
    return y;
  });
  function hazirla(y) {
    y.boy = .35 + r() * .7;
    y.yon = r() < .5 ? 1 : -1;
    y.x = y.yon > 0 ? -80 : giris.clientWidth + 20;
    y.y = 30 + r() * giris.clientHeight * .55;
    y.hiz = 60 + 100 * y.boy;
    y.sal = 10 + r() * 28;
    y.f = r() * 6;
    y.e.style.visibility = 'visible';
  }
  let mx = 0, my = 0, ax = 0, ay = 0, son = 0, gorunur = true, kare = 0;
  giris.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } });
  function ciz(t) {
    kare = 0;
    if (!gorunur || document.hidden) return;
    const d = Math.min((t - son) / 1000, .1);
    son = t;
    ax += (mx * -46 - ax) * Math.min(1, d * 4);
    ay += (my * -30 - ay) * Math.min(1, d * 4);
    arka.style.transform = `translate(${ax.toFixed(1)}px,${(ay + scrollY * .22).toFixed(1)}px)`;
    for (const y of suru) {
      if (y.bekle > 0) { if ((y.bekle -= d) <= 0) hazirla(y); continue; }
      y.x += y.hiz * y.yon * d;
      y.f += d;
      y.e.style.transform = `translate(${y.x.toFixed(1)}px,${(y.y + Math.sin(y.f * 1.4) * y.sal).toFixed(1)}px) scale(${y.boy.toFixed(2)}) rotate(${(Math.cos(y.f * 1.4) * 9 * y.yon).toFixed(1)}deg)`;
      if (y.x < -90 || y.x > giris.clientWidth + 30) { y.bekle = .5 + r() * 5; y.e.style.visibility = 'hidden'; }
    }
    kare = requestAnimationFrame(ciz);
  }
  const basla = () => { if (!kare) { son = performance.now(); kare = requestAnimationFrame(ciz); } };
  new IntersectionObserver(l => { gorunur = l[l.length - 1].isIntersecting; if (gorunur) basla(); }).observe(giris);
  document.addEventListener('visibilitychange', basla);
}

pozYaz();
dilYaz();
