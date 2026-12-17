import { casa, pista, prontos, vozes } from './dados.js?v=2';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const pratos = new Map(pista.flatMap(s => s.itens.map(([id, nome, g]) => [id, { id, nome, g }])));
const reais = v => v.toFixed(2).replace('.', ',');

/* ---------- horário ---------- */
{
  const f = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Recife', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()), v = t => f.find(x => x.type === t).value;
  const d = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v('weekday')), h = v('hour') % 24 + v('minute') / 60, hoje = casa.horas[d];
  $('#aberto').textContent = hoje && h >= hoje[0] && h < hoje[1] ? `Aberto agora, até as ${hoje[1]}h` : hoje && h < hoje[0] ? `Abre hoje às ${hoje[0]}h` : 'Segunda a sexta, 11h às 15h';
}
$('#mapa').href = $('#lerTudo').href = casa.mapa; $('#insta').href = casa.instagram;

/* ---------- pista ---------- */
$('#secoes').innerHTML = pista.map(s => `<a href="#${s.id}">${s.nome}</a>`).join('');
$('#pista').innerHTML = pista.map(s => `<section class="balcao ${s.base}" id="${s.id}"><div class="balcao-topo"><h2>${s.nome}</h2><p>${s.texto}</p></div><ul class="cubas">${s.itens.map(([id, nome, g, f, nota]) =>
  `<li class="${f || ''}" data-busca="${nome}"><button data-id="${id}" aria-label="Servir ${nome}, cerca de ${g} gramas"><span class="cuba"><img src="img/c/${id}.webp" alt="" loading="lazy" decoding="async"></span><span class="placa"><b>${nome}</b>${nota ? `<small>${nota}</small>` : ''}</span><em data-n="${id}"></em></button></li>`).join('')}</ul></section>`).join('');

const limpo = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
$('#busca').addEventListener('input', e => {
  const q = limpo(e.target.value.trim()); let achou = 0;
  $$('.balcao').forEach(b => { let n = 0; $$('li', b).forEach(li => { const ok = limpo(li.dataset.busca).includes(q); li.hidden = !ok; n += ok; }); b.hidden = !n; achou += n; });
  $('#vazio').hidden = achou > 0; $('#cardapio').classList.toggle('buscando', !!q);
  const topo = $('#cardapio').offsetTop; if (scrollY > topo) scrollTo({ top: topo, behavior: 'instant' });
});
$('#modo').onclick = e => { const l = $('#cardapio').classList.toggle('lista'); e.target.setAttribute('aria-pressed', l); e.target.textContent = l ? 'Ver em fotos' : 'Ver em lista'; };
const vigia = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) $$('#secoes a').forEach(a => { const on = a.hash === '#' + e.target.id; a.classList.toggle('on', on); if (on) { const t = a.parentElement; t.scrollTo({ left: a.offsetLeft - t.clientWidth / 2 + a.clientWidth / 2, behavior: calmo ? 'auto' : 'smooth' }); } }); }), { rootMargin: '-30% 0px -65%' });
$$('.balcao').forEach(b => vigia.observe(b));

/* ---------- prato ---------- */
let prato = []; try { prato = JSON.parse(localStorage.agua || '[]').filter(i => pratos.has(i)); } catch {}
const imgs = {}, porcoes = {};
const carrega = id => imgs[id] ||= new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = `img/c/${id}.webp`; });
const acaso = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
async function porcao(id) { // um punhado de comida com borda irregular, recortado da foto real
  if (porcoes[id]) return porcoes[id];
  const img = await carrega(id); if (!img) return null;
  const S = 340, c = document.createElement('canvas'), g = c.getContext('2d'), r = acaso([...id].reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 7)); c.width = c.height = S;
  const fs = [r() * 6, r() * 6, r() * 6, r() * 6], N = 110; g.beginPath();
  for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, R = S * (.385 + .035 * Math.sin(a * 2 + fs[0]) + .022 * Math.sin(a * 5 + fs[1]) + .012 * Math.sin(a * 13 + fs[2]) + .007 * Math.sin(a * 29 + fs[3])); g[i ? 'lineTo' : 'moveTo'](S / 2 + Math.cos(a) * R, S / 2 + Math.sin(a) * R * .9); }
  g.closePath(); g.save(); g.clip(); const k = Math.max(S / img.width, S / img.height) * 1.05; g.drawImage(img, (S - img.width * k) / 2, (S - img.height * k) / 2, img.width * k, img.height * k);
  const d = g.createRadialGradient(S * .42, S * .38, S * .08, S * .5, S * .5, S * .45); d.addColorStop(0, 'rgba(255,246,220,.2)'); d.addColorStop(.55, 'rgba(0,0,0,0)'); d.addColorStop(1, 'rgba(45,18,0,.5)'); g.fillStyle = d; g.fillRect(0, 0, S, S); g.restore();
  return porcoes[id] = c;
}
async function pinta(c, lista) {
  const vez = c.vez = (c.vez || 0) + 1, ps = await Promise.all(lista.map(porcao)); if (vez !== c.vez) return;
  const g = c.getContext('2d'), S = c.width, m = S / 2; g.clearRect(0, 0, S, S);
  const disco = (r, f, s) => { g.beginPath(); g.arc(m, m, S * r, 0, 7); g.fillStyle = f; if (s) { g.shadowColor = s; g.shadowBlur = S * .03; g.shadowOffsetY = S * .02; } g.fill(); g.shadowColor = 'transparent'; };
  const lg = (a, b) => { const x = g.createLinearGradient(S * .2, S * .1, S * .8, S * .9); x.addColorStop(0, a); x.addColorStop(1, b); return x; };
  disco(.46, lg('#ffffff', '#dfe3e5'), 'rgba(16,41,63,.4)'); disco(.345, lg('#cdd4d8', '#ffffff')); disco(.335, lg('#f1f3f4', '#fbfcfc'));
  ps.forEach((p, i) => { if (!p) return; const n = i % 13, a = i * 2.39996 + .6, R = lista.length < 2 ? 0 : S * .235 * Math.sqrt((n + .4) / Math.max(4, Math.min(13, lista.length))), t = S * (.22 + Math.sqrt(pratos.get(lista[i]).g) * .0118); g.save(); g.translate(m + Math.cos(a) * R, m + Math.sin(a) * R); g.rotate(i * .9); g.shadowColor = 'rgba(40,18,4,.42)'; g.shadowBlur = S * .016; g.shadowOffsetY = S * .008; g.drawImage(p, -t / 2, -t / 2, t, t); g.restore(); });
}

// visor de sete segmentos
const SEG = ['M3 1h14l-3 3H6z', 'M19 3v14l-3-2V6z', 'M19 20v14l-3-3v-9z', 'M6 33h8l3 3H3z', 'M1 20l3 2v9l-3 3z', 'M1 3l3 3v9l-3 2z', 'M4 18.5l2-1.5h8l2 1.5-2 1.5H6z'], NUM = [63, 6, 91, 79, 102, 109, 125, 7, 127, 111];
const visor = (el, txt) => { if (el.dataset.v === txt) return; el.dataset.v = txt; const ds = txt.match(/ |\d,?/g) || []; el.innerHTML = `<svg viewBox="0 0 ${ds.length * 26} 40" role="img" aria-label="${txt.trim()}">${ds.map((d, i) => `<g transform="translate(${i * 26 + 1} 1) skewX(-4)">${SEG.map((p, k) => `<path d="${p}" class="${d !== ' ' && NUM[+d[0]] >> k & 1 ? 'l' : ''}"/>`).join('')}${d[1] ? '<path class="l" d="M21 33h4v4l-3 3z"/>' : ''}</g>`).join('')}</svg>`; };
let mostra = 0, rodando = 0;
const escreve = g => { const r = reais(g * casa.preco100g / 100), p = String(Math.round(g)); visor($('#vPeso'), p.padStart(4)); visor($('#vTotal'), r.padStart(6)); visor($('#dTotal'), r.padStart(5)); $('#dPeso').textContent = p + ' g'; };
function pesa(alvo) { const de = mostra, t0 = performance.now(), id = ++rodando; const f = t => { if (id !== rodando) return; const k = calmo ? 1 : lim((t - t0) / 520), e = 1 - Math.pow(1 - k, 3); mostra = de + (alvo - de) * e; escreve(mostra); if (k < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }

const soma = () => prato.reduce((a, i) => a + pratos.get(i).g, 0);
function atualiza() {
  const n = {}; prato.forEach(i => n[i] = (n[i] || 0) + 1); try { localStorage.agua = JSON.stringify(prato); } catch {}
  $$('[data-n]').forEach(e => { e.textContent = n[e.dataset.n] || ''; });
  $('#contaVazia').hidden = prato.length > 0; $('#contaCheia').hidden = !prato.length;
  $('#itens').innerHTML = Object.entries(n).map(([i, q]) => { const p = pratos.get(i); return `<li><span>${p.nome}<small>${p.g * q} g</small></span><button data-tira="${i}" aria-label="Tirar uma colherada de ${p.nome}">&minus;</button><b>${q}</b><button data-poe="${i}" aria-label="Mais uma colherada de ${p.nome}">+</button></li>`; }).join('');
  pinta($('#prato'), prato); pinta($('#mini'), prato); pesa(soma()); docaVe();
}
const fala = t => $('#fala').textContent = t;
function serve(id) { if (prato.length >= 40) return fala('O prato encheu.'); prato.push(id); atualiza(); fala(`${pratos.get(id).nome} no prato. ${soma()} gramas, ${reais(soma() * casa.preco100g / 100)} reais.`); }
async function voa(btn, id) {
  const p = await porcao(id), doca = $('#mini'); if (!p || calmo || !document.body.classList.contains('com-doca')) return;
  const a = $('img', btn).getBoundingClientRect(), b = doca.getBoundingClientRect(), T = 120, e = document.createElement('div'), c = document.createElement('canvas'); c.width = c.height = 200; c.getContext('2d').drawImage(p, 0, 0, 200, 200); e.className = 'voa'; e.append(c); document.body.append(e);
  const x0 = a.x + a.width / 2 - T / 2, y0 = a.y + a.height / 2 - T / 2, x1 = b.x + b.width / 2 - T / 2, y1 = b.y + b.height / 2 - T / 2, topo = Math.min(y0, y1) - 90, dur = 620;
  c.animate([{ transform: `translateY(${y0}px) scale(.7)`, easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: `translateY(${topo}px) scale(1.05)`, offset: .42, easing: 'cubic-bezier(.5,0,.8,.4)' }, { transform: `translateY(${y1}px) scale(.42)` }], { duration: dur, fill: 'both' });
  await e.animate([{ transform: `translateX(${x0}px)` }, { transform: `translateX(${x1}px)` }], { duration: dur, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'both' }).finished; e.remove();
  doca.animate([{ transform: 'none' }, { transform: 'translateY(5px) scale(.97)' }, { transform: 'none' }], { duration: 260, easing: 'ease-out' });
}
$('#pista').addEventListener('click', async e => { const b = e.target.closest('button[data-id]'); if (!b) return; await voa(b, b.dataset.id); serve(b.dataset.id); });
$('#pista').addEventListener('pointerover', e => { const b = e.target.closest('button[data-id]'); if (b) porcao(b.dataset.id); });
$('#itens').addEventListener('click', e => { const { tira, poe } = e.target.dataset; if (poe) serve(poe); else if (tira) { prato.splice(prato.lastIndexOf(tira), 1); atualiza(); } else return; const id = tira || poe; ($(`[data-${tira ? 'tira' : 'poe'}="${id}"]`) || $('#limpar')).focus({ preventScroll: true }); });
$('#prontos').innerHTML = prontos.map(([n], i) => `<button data-p="${i}">${n}</button>`).join('');
$('#prontos').onclick = e => { const p = prontos[e.target.dataset.p]; if (p) { prato = [...p[1]]; atualiza(); fala(`${p[0]} montado.`); } };
$('#limpar').onclick = () => { prato = []; atualiza(); fala('Prato vazio.'); };
$('#chamar').onclick = async () => {
  const nomes = [...new Set(prato)].map(i => pratos.get(i).nome.toLowerCase()).join(', ');
  const text = `Bora almoçar no Água de Coco? Montei meu prato: ${nomes}. Deu uns ${soma()} g, perto de R$ ${reais(soma() * casa.preco100g / 100)}.\n${casa.endereco}. Segunda a sexta, 11h às 15h.`, url = location.href.split('#')[0];
  if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); } catch {} } else open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank', 'noopener');
};
let naPista = false, naBal = false;
function docaVe() { const v = naPista && !naBal; document.body.classList.toggle('com-doca', v); $('#doca').inert = !v; }
new IntersectionObserver(([e]) => { naPista = e.isIntersecting; docaVe(); }, { rootMargin: '-45% 0px -20%' }).observe($('#pista'));
new IntersectionObserver(([e]) => { naBal = e.isIntersecting; docaVe(); }, { rootMargin: '0px 0px -25%' }).observe($('#balanca'));

/* ---------- vozes ---------- */
$('#coro').innerHTML = vozes.map(([t, n]) => `<blockquote><p>${t}</p> <cite>${n}</cite> </blockquote>`).join('');

/* ---------- fita do bolo de coco ---------- */
const fita = $('.fita'), telaCoco = $('#coco'), quadros = [], TOTAL = 64; let cocoN = -1;
const poupa = innerWidth < 800 ? 2 : 1; // no celular: metade dos quadros, já decodificados e menores
new IntersectionObserver(async (es, o) => {
  if (!es[0].isIntersecting) return; o.disconnect();
  if (poupa > 1) { telaCoco.width = 540; telaCoco.height = 960; }
  for (let i = 0; i < TOTAL; i += poupa) try { // um por vez, para não disputar com a rolagem
    const r = await (await fetch(`img/coco/${String(i).padStart(2, '0')}.webp`)).blob();
    quadros[i] = await createImageBitmap(r, { resizeWidth: telaCoco.width, resizeHeight: telaCoco.height, resizeQuality: 'medium' }); if (!i) { cocoN = -1; rola(); }
  } catch {}
  cocoN = -1; rola();
}, { rootMargin: '200% 0px' }).observe(fita);
function coco(p) {
  const a = Math.round(lim(p) * (TOTAL - poupa) / poupa) * poupa; if (a === cocoN || !quadros[a]) return; cocoN = a; telaCoco.getContext('2d').drawImage(quadros[a], 0, 0);
}

/* ---------- rolagem ---------- */
const ab = $('#abertura'), convite = $('.convite'), legendas = $$('.legenda'), palco = $('.palco'); let cena, alvo = 0, p = 0, inicio = 0, ativo = false, ultimo = 0, parado = false;
const progresso = el => lim((scrollY - el.offsetTop) / (el.offsetHeight - innerHeight));
function rola() { alvo = calmo ? .27 : progresso(ab); ativo = scrollY < ab.offsetTop + ab.offsetHeight; coco(calmo ? .2 : progresso(fita)); }
addEventListener('scroll', rola, { passive: true });
function anda(t) {
  requestAnimationFrame(anda); if (!cena || !ativo || parado) return;
  const dt = Math.min(50, t - ultimo); ultimo = t; p = calmo ? alvo : p + (alvo - p) * (1 - Math.exp(-dt / 130)); if (Math.abs(alvo - p) < 1e-4) p = alvo;
  inicio ||= t; parado = calmo;
  cena.quadro(p, t / 1000, calmo ? 1 : lim((t - inicio - 250) / 1900));
  if (calmo) return;
  let sombra = lim(1 - (p - .1) / .08); convite.style.opacity = lim(1 - (p - .1) / .08); convite.inert = p > .16;
  for (const l of legendas) { const a = +l.dataset.de, b = +l.dataset.ate, o = lim(Math.min((p - a) / .04, (b - p) / .04)); l.style.opacity = o; sombra = Math.max(sombra, o); l.style.transform = `translateY(${(1 - o) * (p < (a + b) / 2 ? 26 : -26)}px)`; }
  palco.style.setProperty('--s', sombra.toFixed(3));
}
addEventListener('resize', () => { cena?.tamanho(); parado = false; rola(); });
rola(); atualiza();
import('./cena.js?v=2').then(m => m.montaCena($('#cena'))).then(c => { cena = c; window.__cena = { vai(v) { scrollTo({ top: v * (ab.offsetHeight - innerHeight), behavior: 'instant' }); rola(); p = alvo; }, info: c.info }; palco.classList.add('pronto'); requestAnimationFrame(anda); }).catch(e => { console.error(e); palco.classList.add('sem3d'); });
