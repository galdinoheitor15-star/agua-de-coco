// Abertura 3D: a tampa de inox abre, a câmera anda pela pista e termina olhando as cubas de cima.
// Tudo é função do scroll (p de 0 a 1); só o vapor anda com o tempo.
import * as T from '../vendor/three.module.min.js';

const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suave = (p, a, b) => { const t = lim((p - a) / (b - a)); return t * t * t * (t * (t * 6 - 15) + 10); };
const foto = id => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = `img/c/${id}.webp`; });

// colunas da pista: [x, linha da frente, linha de trás]; cada linha tem uma cuba larga ou duas estreitas
const PISTA = [
  [-5.4, ['rucula', 'beterraba'], ['pepino']], [-2.7, ['couveflor'], ['tomate', 'legumes']],
  [0, ['frangomolho'], ['saladabatata', 'graodebico']],
  [2.7, ['arroz', 'feijao'], ['batata']], [5.4, ['vinagrete'], ['macarrao', 'frangocreme']],
  [8.1, ['bifecebola', 'arrozcenoura'], ['pure']], [10.8, ['folhasroxas'], ['feijaopreto', 'arrozintegral']],
];
const NOMES = { batata: 'BATATA', pure: 'PURÊ', pepino: 'PEPINO', macarrao: 'MACARRÃO', frangocreme: 'FRANGO', feijaopreto: 'FEIJÃO' };

const CAMERA = [ // p, posição, alvo
  [0, [0, 4.2, 4.1], [0, -.1, 1.16]], [.10, [0, 3.8, 4.1], [0, 0, 1.06]], [.30, [.1, 2.5, 4.5], [0, .45, .45]],
  [.40, [.8, 2.2, 4.3], [.9, .35, .2]], [.54, [4.2, 2.1, 4], [5, .5, -.2]], [.70, [7.5, 2.5, 4.7], [7.8, 1.35, -1]],
  [.86, [6.9, 6.2, 2.6], [6.75, 0, 0]], [1, [6.75, 8, .04], [6.75, 0, 0]],
];

function retangulo(w, h, r, F = T.Shape) {
  const s = new F(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
}
const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const textura = (c, cor = true) => { const t = new T.CanvasTexture(c); if (cor) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

export async function montaCena(canvas) {
  const celular = innerWidth < 800;
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.02;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
  const C = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, .1, 60);
  C.background = new T.Color('#dde2e4');

  // reflexos do inox: teto claro, duas janelas e luz quente das luminárias
  const E = new T.Scene(), painel = (cor, k, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); E.add(m); };
  E.background = new T.Color('#aeb2af');
  painel('#ffffff', 5, 9, 2, 0, 8, 2); painel('#ffffff', 3, 2, 8, -9, 4, 0); painel('#ffd9a0', 4, 3, 3, 7, 6, 4); painel('#26343d', 1, 20, 4, 0, 1, 11); painel('#ffc60b', 2.2, 5, 1.6, -5, 3, 8); painel('#3a4247', 1, 9, 1.5, 0, 5, -7);
  const pm = new T.PMREMGenerator(R); C.environment = pm.fromScene(E, .03).texture; pm.dispose();

  const sol = new T.DirectionalLight('#fff1dc', 2.05); sol.position.set(-2, 8, 4); sol.target.position.set(3, 0, 0); sol.castShadow = true;
  sol.shadow.mapSize.setScalar(celular ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 6, bottom: -6, near: 1, far: 20 }); sol.shadow.bias = -.0006; sol.shadow.normalBias = .02;
  C.add(sol, sol.target, new T.HemisphereLight('#ffffff', '#a88d6a', .55));

  const risco = textura(tela(512, 512, (g, w, h) => { g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 90 + Math.random() * 110 | 0; g.fillStyle = `rgba(${v},${v},${v},.22)`; g.fillRect(Math.random() * w - 100, Math.random() * h, 80 + Math.random() * 340, 1); } }), false);
  risco.wrapS = risco.wrapT = T.MirroredRepeatWrapping; risco.repeat.set(.5, .5);
  const inox = new T.MeshStandardMaterial({ color: '#e6e6e2', metalness: 1, roughness: .5, roughnessMap: risco, envMapIntensity: 1.05 });
  const parede = new T.MeshStandardMaterial({ color: '#b9bec1', metalness: 1, roughness: .38, side: T.DoubleSide });

  // cuba: aro que encosta na vizinha, parede inclinada e comida com relevo tirado da própria foto
  const geos = {};
  const formas = w => geos[w] ||= (() => {
    const p = 1.8, aro = retangulo(w - .012, p - .012, .05), furo = retangulo(w - .2, p - .2, .2, T.Path); aro.holes.push(furo);
    const g = new T.ExtrudeGeometry(aro, { depth: .03, bevelEnabled: true, bevelSize: .014, bevelThickness: .014, bevelSegments: 3, curveSegments: 10 }); g.rotateX(-Math.PI / 2);
    const pts = furo.getPoints(10), v = [], ix = [];
    pts.forEach((q, i) => { v.push(q.x, .03, -q.y, q.x * .95, -.45, -q.y * .94); if (i) { const a = i * 2 - 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } });
    const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(v, 3)); m.setIndex(ix); m.computeVertexNormals();
    return { g, m };
  })();
  const cubas = [];
  async function cuba(id, w, x, z) {
    const img = await foto(id), { g, m } = formas(w), G = new T.Group(), larg = w - .16, prof = 1.66;
    const gira = (w > 2) !== (img.width > img.height) && img.width / img.height < .85, L = w > 2 ? 1024 : 640, A = Math.round(L * prof / larg);
    const c = tela(L, A, (k, W, H) => { k.translate(W / 2, H / 2); if (gira) { k.rotate(Math.PI / 2);[W, H] = [H, W]; } const s = Math.max(W / img.width, H / img.height) * 1.02; k.drawImage(img, -img.width * s / 2, -img.height * s / 2, img.width * s, img.height * s); });
    const nx = w > 2 ? 72 : 40, nz = 48, px = tela(nx + 1, nz + 1, (k, W, H) => { k.filter = 'blur(.6px)'; k.drawImage(c, 0, 0, W, H); }).getContext('2d').getImageData(0, 0, nx + 1, nz + 1).data;
    const f = new T.PlaneGeometry(larg, prof, nx, nz), P = f.attributes.position;
    for (let i = 0; i < P.count; i++) { const l = (px[i * 4] * .5 + px[i * 4 + 1] * .4 + px[i * 4 + 2] * .1) / 255, u = P.getX(i) / larg * 2, t = P.getY(i) / prof * 2; P.setZ(i, (l - .5) * .13 + .12 * (1 - u * u) * (1 - t * t)); }
    f.computeVertexNormals(); f.rotateX(-Math.PI / 2);
    const mapa = textura(c), comida = new T.Mesh(f, new T.MeshStandardMaterial({ map: mapa, bumpMap: mapa, bumpScale: 1.4, roughness: .46, envMapIntensity: .55 }));
    comida.position.y = -.13; comida.receiveShadow = comida.castShadow = true;
    const aro = new T.Mesh(g, inox), lado = new T.Mesh(m, parede); aro.castShadow = aro.receiveShadow = true; lado.receiveShadow = true;
    G.add(aro, lado, comida); G.position.set(x, 0, z); C.add(G); cubas.push(G);
  }

  // tampa com dobradiça no fundo da cuba
  function tampa(w, x, z) {
    const eixo = new T.Group(), p = 1.74; eixo.position.set(x, .06, z - p / 2);
    const chapa = new T.ExtrudeGeometry(retangulo(w - .05, p, .13), { depth: .02, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 3, curveSegments: 10 }); chapa.rotateX(-Math.PI / 2);
    const alto = new T.ExtrudeGeometry(retangulo(w - .34, p - .3, .12), { depth: .012, bevelEnabled: true, bevelSize: .03, bevelThickness: .02, bevelSegments: 4, curveSegments: 10 }); alto.rotateX(-Math.PI / 2);
    const corpo = new T.Group(); corpo.position.z = p / 2;
    const a = new T.Mesh(chapa, inox), b = new T.Mesh(alto, inox); b.position.y = .035;
    const alca = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([[-.26, 0], [-.24, .12], [-.16, .16], [.16, .16], [.24, .12], [.26, 0]].map(q => new T.Vector3(q[0], q[1], 0))), 40, .028, 12), inox); alca.position.set(0, .05, p / 2 - .3);
    corpo.add(a, b, alca); corpo.traverse(o => { o.castShadow = true; o.receiveShadow = true; }); eixo.add(corpo); C.add(eixo);
    return { eixo, corpo };
  }
  const tinta = '#3d1607';
  const letreiro = (txt, w, h, corpoPx) => { // plano transparente com letra de pincel
    const t = textura(tela(2048, Math.round(2048 * h / w), (g, W, H) => { g.fillStyle = tinta; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = corpoPx; do g.font = `${s}px "Caveat Brush"`; while (g.measureText(txt).width > W * .97 && (s -= 6)); g.fillText(txt, W / 2, H * .54); }));
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .75, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; return m;
  };

  await Promise.all([document.fonts.load('80px "Caveat Brush"', 'ÃÁ'), ...PISTA.flatMap(([x, frente, tras]) => [[frente, .9], [tras, -.9]].flatMap(([l, z]) => l.map((id, i) => cuba(id, 2.7 / l.length, x + (l.length > 1 ? (i - .5) * 1.35 : 0), z))))]);

  const principal = tampa(2.7, 0, .9), linhas = ['ABRE A TAMPA', 'QUE O ALMOÇO', 'TÁ PRONTO'].map((t, i) => {
    const w = [2.02, 2.06, 1.62][i], h = .42, m = letreiro(t, w, h, 420); m.rotation.x = -Math.PI / 2; m.position.set(0, .071, -.5 + i * .4); m.userData.w = w; principal.corpo.add(m); return m;
  });
  const dentro = letreiro('FRANGO GUISADO', 1.9, .36, 330); dentro.rotation.x = Math.PI / 2; dentro.position.set(0, -.025, -.02); principal.corpo.add(dentro);
  const fundo = [];
  for (const [x, , l] of PISTA) l.forEach((id, i) => {
    const w = 2.7 / l.length, cx = x + (l.length > 1 ? (i - .5) * 1.35 : 0), t = tampa(w, cx, -.9);
    if (NOMES[id]) { const n = letreiro(NOMES[id], w * .66, .3, 300); n.rotation.x = Math.PI / 2; n.position.y = -.025; t.corpo.add(n); }
    fundo.push({ ...t, cx });
  });

  // parede de azulejo branco com faixa azul, balcão e o cartaz do preço
  const az = textura(tela(1024, 1792, (g, W) => { // 4 x 7 azulejos; a quarta fiada é a faixa azul
    for (let l = 0; l < 7; l++) for (let i = 0; i < 4; i++) {
      g.fillStyle = l === 3 ? '#f7f9fb' : '#f0f1ee'; g.fillRect(i * 256, l * 256, 256, 256); g.strokeStyle = '#c6cbca'; g.lineWidth = 4; g.strokeRect(i * 256, l * 256, 256, 256); if (l !== 3) continue;
      g.save(); g.translate(i * 256 + 128, l * 256 + 128); g.fillStyle = g.strokeStyle = '#0b4ba3'; g.lineWidth = 9;
      for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.beginPath(); g.arc(126, 126, 74, Math.PI, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(126, 126, 46, Math.PI, Math.PI * 1.5); g.lineTo(126, 126); g.fill(); g.beginPath(); g.ellipse(0, -44, 17, 40, 0, 0, 7); g.fill(); }
      g.restore();
    }
  })); az.wrapS = T.RepeatWrapping; az.repeat.x = 14;
  const par = new T.Mesh(new T.PlaneGeometry(28, 3.5), new T.MeshStandardMaterial({ map: az, roughness: .25, envMapIntensity: .45 })); par.position.set(3, 1.77, -2.25); par.receiveShadow = true;
  const cima = new T.Mesh(new T.PlaneGeometry(28, 8), new T.MeshStandardMaterial({ color: '#e9eceb', roughness: .5 })); cima.position.set(3, 7.5, -2.26);
  const beira = (d, z, y = -.02) => { const m = new T.Mesh(new T.BoxGeometry(28, .08, d), inox); m.position.set(3, y, z); m.receiveShadow = true; C.add(m); };
  beira(.5, 2.06); beira(.45, -2.03);
  const azf = az.clone(); azf.repeat.set(14, 1 / 7); azf.offset.y = 3 / 7; // só a fiada azul, repetida na frente do balcão
  const frente = new T.Group(); for (let i = 0; i < 6; i++) { const m = new T.Mesh(new T.PlaneGeometry(28, .5), new T.MeshStandardMaterial({ map: azf, roughness: .22, envMapIntensity: .5 })); m.position.set(3, -.31 - i * .5, 2.3); frente.add(m); } C.add(par, cima, frente);
  const cartaz = new T.Mesh(new T.PlaneGeometry(1.7, 1.06), new T.MeshStandardMaterial({ roughness: .7, map: textura(tela(1024, 640, (g, W, H) => { g.fillStyle = '#f7dc10'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.fillStyle = '#161616'; g.font = '800 108px Jost'; g.fillText('SELF-SERVICE', W / 2, 130); g.fillText('COM BALANÇA', W / 2, 238); g.fillStyle = '#b5161b'; g.font = '800 118px Jost'; g.fillText('100G', W / 2, 372); g.font = '800 200px Jost'; g.fillText('5,49', W / 2 + 62, 560); g.font = '800 84px Jost'; g.fillText('R$', W / 2 - 238, 556); })) }));
  cartaz.position.set(8.1, 2.72, -2.2); cartaz.rotation.z = -.035; C.add(cartaz);

  // vapor
  const bafo = textura(tela(256, 256, (g, W) => { for (let i = 0; i < 26; i++) { const x = W / 2 + (Math.random() - .5) * 110, y = W / 2 + (Math.random() - .5) * 110, r = 22 + Math.random() * 46, d = g.createRadialGradient(x, y, 0, x, y, r); d.addColorStop(0, 'rgba(255,255,255,.13)'); d.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = d; g.fillRect(0, 0, W, W); } }));
  const vapor = Array.from({ length: celular ? 9 : 14 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: bafo, transparent: true, depthWrite: false, opacity: 0, rotation: i })); s.userData = { f: i / 14, x: (Math.random() - .5) * 2, z: .5 + Math.random() * .9, v: .1 + Math.random() * .07 }; C.add(s); return s; });

  const V = () => new T.Vector3(), curva = k => new T.CatmullRomCurve3(CAMERA.map(c => new T.Vector3(...c[k])), false, 'centripetal'), cp = curva(1), ca = curva(2), pos = V(), alvo = V();
  let fator = 1, abre = -1;
  const noTrecho = p => { let i = 0; while (i < CAMERA.length - 2 && p > CAMERA[i + 1][0]) i++; const a = CAMERA[i][0], b = CAMERA[i + 1][0]; return (i + lim((p - a) / (b - a))) / (CAMERA.length - 1); };

  function tamanho() {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    R.setPixelRatio(Math.min(devicePixelRatio, celular ? 1.6 : 1.5)); R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); fator = Math.max(1, .98 / cam.aspect);
  }
  function quadro(p, t, escrita) {
    const u = noTrecho(p); cp.getPoint(u, pos); ca.getPoint(u, alvo); pos.sub(alvo).multiplyScalar(1 + (fator - 1) * (1 - .45 * suave(p, .3, .55))).add(alvo);
    cam.position.copy(pos); cam.up.set(0, p > .985 ? .02 : 1, p > .985 ? -1 : -1e-4).normalize(); cam.lookAt(alvo);
    const k = suave(p, .08, .30); principal.eixo.rotation.x = -k * 1.82;
    fundo.forEach(f => { f.eixo.rotation.x = -suave(p, .2 + lim((f.cx + 5) / 40, 0, .4), .36 + lim((f.cx + 5) / 40, 0, .4)) * 1.75; });
    const chave = Math.round(p * 2000); if (chave !== abre) { abre = chave; if (p < .8) R.shadowMap.needsUpdate = true; }
    linhas.forEach((m, i) => { const s = lim(escrita * 3 - i, .001); m.scale.x = s; m.material.map.repeat.x = s; m.position.x = -m.userData.w * (1 - s) / 2; });
    const forca = Math.sin(lim((p - .06) / .42) * Math.PI) * .5;
    vapor.forEach(s => { const d = s.userData, y = (t * d.v + d.f) % 1; s.visible = forca > .01; s.position.set(d.x + Math.sin(t * .4 + d.f * 9) * .12, .1 + y * 2.3, d.z - y * .3); s.scale.setScalar(.8 + y * 1.6); s.material.opacity = forca * Math.sin(y * Math.PI); s.material.rotation = d.f * 6 + t * .05; });
    R.render(C, cam);
  }
  tamanho(); cam.position.set(3, 14, .1); cam.lookAt(3, 0, 0); await R.compileAsync(C, cam); C.traverse(o => { const m = o.material; if (m?.map) R.initTexture(m.map); if (m?.roughnessMap) R.initTexture(m.roughnessMap); }); R.shadowMap.needsUpdate = true;
  for (const p of [1, .85, .7, .6, .5, .4, .3, .2, 0]) quadro(p, 0, 1); // aquece texturas e sombras antes de mostrar
  return { quadro, tamanho, info: () => R.info.render };
}
