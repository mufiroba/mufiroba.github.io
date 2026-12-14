// Peça en 3D: es fa a partir de les fotos de davant i darrere de cada peça (les mateixes de peces.js).
// La silueta de la foto s'infla com un coixí (més gruix al cos que a les mànigues), i a cada cara hi va
// la seva foto amb els logos ja estampats (MUFI_PECES.pinta), de manera que el logo surt allà on toca.
// Ús: const v = await crea(contenidor, { model, color, llista, logo, mida }); v.actualitza({...}); v.gira('darrere'); v.destrueix();
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const P = () => window.MUFI_PECES;
const S = 1024; // costat de les textures
const N = 200; // quadrícula de la malla
const D = 512; // resolució del camp de distàncies

// Màscara de la peça: tot el que no és fons blanc connectat a la vora (així el coll i l'etiqueta queden dins).
// Es fa amb la foto negra de la peça, que es retalla net, i serveix per a tots els colors (totes les fotos tenen el mateix enquadrament).
const mascares = new Map();
function mascara(model, vista = 'davant') {
  const clau = `${model}|${vista}`;
  if (!mascares.has(clau)) {
    mascares.set(clau, (async () => {
      const p = P().PECES[model];
      const fosc = Object.keys(p.colors).find((k) => p.colors[k][0] === '02') || Object.keys(p.colors)[0];
      const c = document.createElement('canvas');
      c.width = c.height = S;
      await P().pinta(c, model, fosc, vista, [], null);
      const px = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, S, S).data;
      const fons = new Uint8Array(S * S);
      const clar = (i) => px[i * 4] > 232 && px[i * 4 + 1] > 232 && px[i * 4 + 2] > 232;
      const pila = [];
      for (let i = 0; i < S; i++) for (const j of [i, (S - 1) * S + i, i * S, i * S + S - 1]) if (!fons[j] && clar(j)) { fons[j] = 1; pila.push(j); }
      while (pila.length) {
        const j = pila.pop(), x = j % S, y = (j - x) / S;
        for (const k of [x > 0 ? j - 1 : -1, x < S - 1 ? j + 1 : -1, y > 0 ? j - S : -1, y < S - 1 ? j + S : -1]) {
          if (k >= 0 && !fons[k] && clar(k)) { fons[k] = 1; pila.push(k); }
        }
      }
      // Es treuen 2 píxels de vora perquè no quedi el contorn blanc de la foto.
      let m = Uint8Array.from(fons, (f) => (f ? 0 : 1));
      for (let pas = 0; pas < 2; pas++) {
        const n = m.slice();
        for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) {
          const j = y * S + x;
          if (m[j] && (!m[j - 1] || !m[j + 1] || !m[j - S] || !m[j + S])) n[j] = 0;
        }
        m = n;
      }
      return m;
    })());
  }
  return mascares.get(clau);
}
const caixa = (m) => {
  let x0 = S, y0 = S, x1 = 0, y1 = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (m[y * S + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x0, y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
};

// Distància (en unitats del món) de cada punt de la peça a la vora, en una quadrícula D × D.
// fora = true: distància dels punts de fora fins a la peça.
function distancies(m, fora = false) {
  const k = S / D, d = new Float32Array(D * D);
  const INF = 1e9;
  for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) d[y * D + x] = !m[Math.floor((y + 0.5) * k) * S + Math.floor((x + 0.5) * k)] === fora ? INF : 0;
  const a = 1, b = Math.SQRT2;
  for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
    const j = y * D + x; if (!d[j]) continue;
    let v = d[j];
    if (x > 0) v = Math.min(v, d[j - 1] + a);
    if (y > 0) { v = Math.min(v, d[j - D] + a); if (x > 0) v = Math.min(v, d[j - D - 1] + b); if (x < D - 1) v = Math.min(v, d[j - D + 1] + b); }
    d[j] = v;
  }
  for (let y = D - 1; y >= 0; y--) for (let x = D - 1; x >= 0; x--) {
    const j = y * D + x; if (!d[j]) continue;
    let v = d[j];
    if (x < D - 1) v = Math.min(v, d[j + 1] + a);
    if (y < D - 1) { v = Math.min(v, d[j + D] + a); if (x < D - 1) v = Math.min(v, d[j + D + 1] + b); if (x > 0) v = Math.min(v, d[j + D - 1] + b); }
    d[j] = v;
  }
  const u = 2 / D; // el canvas fa 2 unitats d'ample
  for (let j = 0; j < d.length; j++) d[j] *= u;
  return d;
}
const mostra = (d, u, v) => {
  const x = Math.min(D - 1.001, Math.max(0, u * D - 0.5)), y = Math.min(D - 1.001, Math.max(0, v * D - 0.5));
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, j = y0 * D + x0;
  return (d[j] * (1 - fx) + d[j + 1] * fx) * (1 - fy) + (d[j + D] * (1 - fx) + d[j + D + 1] * fx) * fy;
};

// Volum. Les peces de cos (samarretes i dessuadora) tenen el tors el·líptic, com posades en un maniquí,
// i les mànigues fan de tub; el pantaló i la gorra, només tubs segons la distància a la vora.
const TORS = { samarreta: 0.6, oversize: 0.58, crop: 0.6, dessuadora: 0.68 };
const TUB = { samarreta: 0.06, oversize: 0.065, crop: 0.06, dessuadora: 0.085, pantalo: 0.11, gorra: 0.16 };
const arrodoneix = (d, r) => (d <= 0 ? 0 : r * Math.sqrt(1 - (1 - Math.min(1, d / r)) ** 2));

async function geometria(model) {
  const m = await mascara(model);
  const dIn = distancies(m), dOut = distancies(m, true);
  const V = N + 1, X = (i) => (i / N - 0.5) * 2, Y = (j) => (0.5 - j / N) * 2;
  const dinsPx = (u, v) => m[Math.min(S - 1, Math.max(0, Math.round(v * S))) * S + Math.min(S - 1, Math.max(0, Math.round(u * S)))];
  // Amplada del tors a cada fila: el tros de peça que passa pel mig, sense passar de l'amplada de sota les aixelles.
  const mitja = new Float32Array(V);
  let alt = [V, 0];
  for (let j = 0; j < V; j++) {
    const v = j / N;
    if (!dinsPx(0.5, v)) continue;
    alt = [Math.min(alt[0], j), Math.max(alt[1], j)];
    let e = 0.5, f = 0.5;
    while (e > 0 && dinsPx(e - 1 / S, v)) e -= 1 / S;
    while (f < 1 && dinsPx(f + 1 / S, v)) f += 1 / S;
    mitja[j] = (f - e); // en unitats del món és (f - e) * 2 / 2
  }
  const files = [];
  for (let j = Math.round(alt[0] + (alt[1] - alt[0]) * 0.5); j <= Math.round(alt[0] + (alt[1] - alt[0]) * 0.85); j++) if (mitja[j]) files.push(mitja[j]);
  files.sort((x, y) => x - y);
  const W0 = (files[Math.floor(files.length / 2)] || 0.5) * 1.03;
  const kt = TORS[model], r = TUB[model] || 0.08;
  const h = new Float32Array(V * V);
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const d = mostra(dIn, i / N, j / N);
    if (d <= 0) continue;
    let z = arrodoneix(d, r);
    if (kt && mitja[j]) {
      const w = Math.min(mitja[j], W0), dx = Math.abs(X(i));
      if (dx < w) z = Math.max(z, Math.min(kt * w * Math.sqrt(1 - (dx / w) ** 2), arrodoneix(d, 0.14) / 0.14 * kt * w));
    }
    h[j * V + i] = z;
  }
  // Es suavitza perquè les unions (espatlles, aixelles) no facin aresta.
  for (let pas = 0; pas < 4; pas++) {
    const n = h.slice();
    for (let j = 1; j < N; j++) for (let i = 1; i < N; i++) {
      const k = j * V + i;
      if (!h[k] || !h[k - 1] || !h[k + 1] || !h[k - V] || !h[k + V]) continue;
      n[k] = (h[k] * 4 + h[k - 1] + h[k + 1] + h[k - V] + h[k + V]) / 8;
    }
    h.set(n);
  }
  // Els punts de fora que toquen la peça es porten just a la vora: davant i darrere hi queden cosits, sense escletxa.
  const pos2 = new Float32Array(V * V * 2);
  const g = 1 / D;
  for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
    const k = j * V + i;
    let u = i / N, v = j / N;
    if (!h[k]) {
      const dd = mostra(dOut, u, v);
      const gx = mostra(dOut, u + g, v) - mostra(dOut, u - g, v), gy = mostra(dOut, u, v + g) - mostra(dOut, u, v - g);
      const l = Math.hypot(gx, gy);
      if (l > 1e-6 && dd < 0.05) { u -= (gx / l) * dd / 2; v -= (gy / l) * dd / 2; }
    }
    pos2[k * 2] = u; pos2[k * 2 + 1] = v;
  }
  const quads = [];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const a = j * V + i;
    if (h[a] || h[a + 1] || h[a + V] || h[a + V + 1]) quads.push(a);
  }
  const cara = (signe) => {
    const pos = new Float32Array(V * V * 3), uv = new Float32Array(V * V * 2);
    for (let k = 0; k < V * V; k++) {
      const u = pos2[k * 2], v = pos2[k * 2 + 1];
      pos[k * 3] = (u - 0.5) * 2;
      pos[k * 3 + 1] = (0.5 - v) * 2;
      pos[k * 3 + 2] = signe * h[k];
      // La cara del darrere es veu des de darrere: la foto va girada.
      uv[k * 2] = signe > 0 ? u : 1 - u;
      uv[k * 2 + 1] = 1 - v;
    }
    const idx = [];
    for (const a of quads) {
      const b = a + 1, c = a + V, e = c + 1;
      if (signe > 0) idx.push(a, c, b, b, c, e); else idx.push(a, b, c, b, e, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };
  return { davant: cara(1), darrere: cara(-1), mascara: m };
}

// Textura d'una cara: la foto amb els logos. La del darrere s'encaixa amb la silueta del davant
// (les dues fotos no tenen ben bé el mateix enquadrament), i fora de la peça s'hi estiren els colors de la vora.
async function textura(o, vista, mDavant) {
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const x = c.getContext('2d', { willReadFrequently: true });
  let ple;
  if (vista === 'davant') {
    await P().pinta(c, o.model, o.color, vista, o.llista || [], o.logo || null, o.mida || 1);
    ple = mDavant.slice();
  } else {
    const c0 = document.createElement('canvas');
    c0.width = c0.height = S;
    const [, mb] = await Promise.all([P().pinta(c0, o.model, o.color, vista, o.llista || [], o.logo || null, o.mida || 1), mascara(o.model, 'darrere')]);
    const f = caixa(mDavant), b = caixa(mb);
    const fx0 = S - (f.x0 + f.w); // la silueta del davant, vista des de darrere
    x.fillStyle = '#ffffff';
    x.fillRect(0, 0, S, S);
    x.drawImage(c0, b.x0, b.y0, b.w, b.h, fx0, f.y0, f.w, f.h);
    ple = new Uint8Array(S * S);
    for (let y = f.y0; y < f.y0 + f.h; y++) for (let i = fx0; i < fx0 + f.w; i++) {
      const sx = b.x0 + Math.floor(((i - fx0) / f.w) * b.w), sy = b.y0 + Math.floor(((y - f.y0) / f.h) * b.h);
      ple[y * S + i] = mb[sy * S + sx];
    }
  }
  const img = x.getImageData(0, 0, S, S), px = img.data;
  for (let pas = 0; pas < 14; pas++) {
    const nou = ple.slice();
    for (let y = 1; y < S - 1; y++) for (let i = 1; i < S - 1; i++) {
      const j = y * S + i;
      if (ple[j]) continue;
      let n = 0, r = 0, g = 0, bl = 0;
      for (const q of [j - 1, j + 1, j - S, j + S]) if (ple[q]) { n++; r += px[q * 4]; g += px[q * 4 + 1]; bl += px[q * 4 + 2]; }
      if (!n) continue;
      px[j * 4] = r / n; px[j * 4 + 1] = g / n; px[j * 4 + 2] = bl / n;
      nou[j] = 1;
    }
    ple = nou;
  }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export async function crea(contenidor, opcions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'peca3d-canvas';
  renderer.domElement.style.touchAction = 'pan-y';
  contenidor.append(renderer.domElement);

  const escena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.05, 4);
  escena.add(new THREE.HemisphereLight(0xffffff, 0xd8d4cc, 0.5 * Math.PI));
  const llum = new THREE.DirectionalLight(0xffffff, 0.6 * Math.PI);
  llum.position.set(0.6, 0.8, 1.2);
  camera.add(llum);
  escena.add(camera);

  // Ombra suau a terra.
  const om = document.createElement('canvas');
  om.width = om.height = 128;
  const ox = om.getContext('2d');
  const gr = ox.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.28)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ox.fillStyle = gr; ox.fillRect(0, 0, 128, 128);
  const ombra = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(om), transparent: true, depthWrite: false }));
  ombra.rotation.x = -Math.PI / 2;
  ombra.position.y = -0.92;
  escena.add(ombra);

  const peca = new THREE.Group();
  escena.add(peca);
  const mat = (map) => new THREE.MeshLambertMaterial({ map });

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 2.2;
  controls.maxDistance = 6;
  controls.minPolarAngle = Math.PI * 0.4;
  controls.maxPolarAngle = Math.PI * 0.57;
  // La peça es fa amb les fotos de davant i darrere: de perfil no es veu bé. Per això només es gira
  // fins a LIM cap a cada costat de la cara que mires; si arrossegues més, fa la volta cap a l'altra cara.
  const LIM = 0.45;
  let cara = 0, balanceja = true, temps = 0;
  const limita = (si) => {
    controls.minAzimuthAngle = si ? cara - LIM : -Infinity;
    controls.maxAzimuthAngle = si ? cara + LIM : Infinity;
  };
  limita(true);
  // Al mòbil, arrossegar amunt i avall continua movent la pàgina; de costat gira la peça.
  renderer.domElement.style.touchAction = 'pan-y';
  const dif = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  controls.addEventListener('start', () => { balanceja = false; objectiu = null; limita(true); });
  controls.addEventListener('end', () => {
    // Arrossegada fins al límit: fa la volta.
    if (Math.abs(dif(controls.getAzimuthalAngle(), cara)) > LIM * 0.92) gira(cara === 0 ? 'darrere' : 'davant');
  });

  let actual = null, geo = null, objectiu = null, viu = true, versio = 0, demanat = '';
  const mida = () => {
    const w = contenidor.clientWidth || 300, h = contenidor.clientHeight || w;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const obs = new ResizeObserver(mida);
  obs.observe(contenidor);
  mida();

  async function actualitza(o) {
    const ara = { ...actual, ...o };
    // Si no ha canviat res, no es torna a pintar.
    const clau = JSON.stringify([ara.model, ara.color, ara.llista, ara.logo, ara.mida]);
    if (clau === demanat) return;
    demanat = clau;
    const v = ++versio;
    if (!geo || geo.model !== ara.model) geo = { model: ara.model, ...(await geometria(ara.model)) };
    const [td, tr] = await Promise.all([textura(ara, 'davant', geo.mascara), textura(ara, 'darrere', geo.mascara)]);
    if (v !== versio || !viu) { td.dispose(); tr.dispose(); return; }
    for (const f of [...peca.children]) { f.material.map.dispose(); f.material.dispose(); peca.remove(f); }
    peca.add(new THREE.Mesh(geo.davant, mat(td)), new THREE.Mesh(geo.darrere, mat(tr)));
    actual = ara;
  }
  // Gira la peça fins a ensenyar el davant o el darrere.
  function gira(quina) {
    balanceja = false;
    objectiu = typeof quina === 'number' ? quina : quina === 'darrere' ? Math.PI : 0;
    cara = Math.abs(dif(objectiu, Math.PI)) < Math.PI / 2 ? Math.PI : 0;
    limita(false);
  }
  const rellotge = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = rellotge.getDelta();
    temps += dt;
    // En repòs es balanceja suaument, sense arribar mai al perfil.
    if (balanceja && objectiu === null) {
      const r = Math.hypot(camera.position.x, camera.position.z), a = cara + 0.28 * Math.sin(temps * 0.7);
      camera.position.x = r * Math.sin(a);
      camera.position.z = r * Math.cos(a);
    }
    if (objectiu !== null) {
      const az = controls.getAzimuthalAngle();
      let dif = objectiu - az;
      dif = Math.atan2(Math.sin(dif), Math.cos(dif));
      if (Math.abs(dif) < 0.002) { objectiu = null; limita(true); }
      else {
        const pas = Math.sign(dif) * Math.min(Math.abs(dif), Math.max(Math.abs(dif) * dt * 7, dt * 2.5));
        const r = Math.hypot(camera.position.x, camera.position.z), a = az + pas;
        camera.position.x = r * Math.sin(a);
        camera.position.z = r * Math.cos(a);
      }
    }
    controls.update();
    renderer.render(escena, camera);
  });
  await actualitza(opcions);
  return {
    actualitza, gira,
    autoGir: (si) => { balanceja = si; },
    destrueix() {
      viu = false;
      renderer.setAnimationLoop(null);
      obs.disconnect();
      controls.dispose();
      for (const f of peca.children) { f.material.map.dispose(); f.material.dispose(); }
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
