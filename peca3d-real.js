// Peça en 3D amb models reals (Sketchfab, CC BY 4.0: els crèdits surten sota el visor, vegeu CREDITS).
// Cada peça es tenyeix del color triat i els logos s'hi enganxen com a calcomanies (decals) allà on toca.
// Mateixa API que peca3d.js: const v = await crea(contenidor, { model, color, llista, logo, mida }); v.actualitza({...}); v.gira('darrere'); v.destrueix();
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DecalGeometry } from 'three/addons/geometries/DecalGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const P = () => window.MUFI_PECES;
const ALT = 1.7; // alçada de la peça en unitats del món

export const CREDITS = {
  samarreta: { nom: 'T-shirt', autor: 'Hyperrealitystudio', url: 'https://sketchfab.com/3d-models/t-shirt-7c8a4dede482474fa5a74f24c6fc5e81' },
  dessuadora: { nom: 'Hoodie', autor: 'kurmanin', url: 'https://sketchfab.com/3d-models/hoodie-d51e89bfa33646ba8771ddf972dc1af2' },
  pantalo: { nom: 'Grey trousers (joggers)', autor: '1799danly', url: 'https://sketchfab.com/3d-models/grey-trousers-joggers-4740f4cd5be14976bcc5e7bdcf6eae77' },
  gorra: { nom: 'Baseball Hat 028', autor: 'jmcgregor', url: 'https://sketchfab.com/3d-models/baseball-hat-028-d9edc7c821f44c65a4f68e2509f04e6d' },
};

// Model de cada peça. escala: [x, y, z] sobre el model normalitzat; tall: part de baix que es treu (samarreta curta);
// gir: rotació perquè el davant miri cap a la càmera; ample: amplada de referència dels logos (el 100% de la foto).
const MODELS = {
  samarreta: { fitxer: 'samarreta', credit: 'samarreta', ample: 1.85 },
  oversize: { fitxer: 'samarreta', credit: 'samarreta', escala: [1.12, 1.05, 1.1], ample: 2.0 },
  crop: { fitxer: 'samarreta', credit: 'samarreta', escala: [1.1, 1, 1.08], tall: 0.3, ample: 1.95 },
  dessuadora: { fitxer: 'dessuadora', credit: 'dessuadora', ample: 1.7 },
  pantalo: { fitxer: 'jogger', credit: 'pantalo', ample: 1.5 },
  gorra: { fitxer: 'gorra', credit: 'gorra', gir: Math.PI / 2, ample: 1.25, alt: 0.5 },
};

// Lloc de cada logo sobre el model: x (-0.5 a 0.5 de l'amplada, vist des d'on es mira), y (0 a 1 de l'alçada),
// costat: d'on es mira (davant, darrere o dreta); rot: si hi és, en lloc de la de la foto.
const LLOCS = {
  samarreta: { centre: [0, 0.66, 'davant'], pit: [0.12, 0.79, 'davant'], maniga: [0, 0.8, 'dreta', 0], esquena: [0, 0.66, 'darrere'], clatell: [0, 0.92, 'darrere'] },
  dessuadora: { centre: [0, 0.5, 'davant'], pit: [0.09, 0.62, 'davant'], maniga: [0.3, 0.55, 'davant'], esquena: [0, 0.52, 'darrere'], caputxa: [0, 0.86, 'darrere'] },
  pantalo: { cuixa: [0.14, 0.8, 'davant'], lateral: [0, 0.6, 'dreta'], turmell: [0.17, 0.09, 'davant'], cul: [0.14, 0.82, 'darrere'], cintura: [0, 0.95, 'darrere'] },
  gorra: { frontal: [0, 0.55, 'davant'], lateral: [0.05, 0.5, 'dreta'], darrere: [0, 0.62, 'darrere'] },
};
LLOCS.oversize = LLOCS.samarreta;
LLOCS.crop = { ...LLOCS.samarreta, centre: [0, 0.7, 'davant'], esquena: [0, 0.7, 'darrere'] };

const carregador = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const models = new Map();
const model3d = (fitxer) => {
  if (!models.has(fitxer)) models.set(fitxer, carregador.loadAsync(new URL(`models3d/${fitxer}.glb`, import.meta.url).href).then((g) => g.scene));
  return models.get(fitxer);
};

const lluminositat = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};
const hexDe = (model, color) => {
  const p = P().PECES[model];
  return (p.colors[P().colorDe(model, color)] || Object.values(p.colors)[0])[1];
};

// Imatges dels logos: la del client (sense el fons blanc), un text o el requadre de "LOGO".
const imatges = new Map();
function imatgeLogo(src) {
  if (!imatges.has(src)) {
    imatges.set(src, new Promise((ok, ko) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => {
        const c = document.createElement('canvas');
        const k = Math.min(1, 1024 / Math.max(im.width, im.height));
        c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(im, 0, 0, c.width, c.height);
        try {
          const d = x.getImageData(0, 0, c.width, c.height), px = d.data;
          for (let i = 0; i < px.length; i += 4) {
            const m = Math.min(px[i], px[i + 1], px[i + 2]);
            if (m > 238) px[i + 3] = 0;
            else if (m > 215) px[i + 3] = Math.round(px[i + 3] * (238 - m) / 23);
          }
          x.putImageData(d, 0, 0);
        } catch { /* imatge d'un altre domini: tal qual */ }
        ok(c);
      };
      im.onerror = ko;
      im.src = src;
    }));
  }
  return imatges.get(src);
}
function canvasText(text, clar) {
  const c = document.createElement('canvas');
  const t = String(text).slice(0, 18), fs = 160;
  const x = c.getContext('2d');
  x.font = `700 ${fs}px "DM Sans", Arial, sans-serif`;
  c.width = Math.ceil(x.measureText(t).width) + 24;
  c.height = Math.round(fs * 1.3);
  x.font = `700 ${fs}px "DM Sans", Arial, sans-serif`;
  x.fillStyle = clar ? '#f2f0ec' : '#141517';
  x.textBaseline = 'middle';
  x.fillText(t, 12, c.height / 2);
  return c;
}
function canvasMarca(clar) {
  const c = document.createElement('canvas');
  c.width = 400; c.height = 248;
  const x = c.getContext('2d');
  x.fillStyle = clar ? 'rgba(255,255,255,.12)' : 'rgba(20,21,23,.07)';
  x.strokeStyle = clar ? 'rgba(255,255,255,.9)' : 'rgba(20,21,23,.75)';
  x.lineWidth = 7;
  x.setLineDash([22, 14]);
  x.beginPath();
  if (x.roundRect) x.roundRect(6, 6, 388, 236, 14); else x.rect(6, 6, 388, 236);
  x.fill(); x.stroke();
  x.setLineDash([]);
  x.fillStyle = x.strokeStyle;
  x.font = '600 84px "DM Sans", Arial, sans-serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('LOGO', 200, 128);
  return c;
}

// Treu els triangles del logo que queden de cantó respecte d'on es projecta (allà el logo s'estiraria).
function deCara(geo, n) {
  const p = geo.attributes.position;
  if (!p || !p.count) { geo.dispose(); return null; }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), cara = new THREE.Vector3();
  const queden = [];
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); c.fromBufferAttribute(p, i + 2);
    cara.subVectors(c, b).cross(b.clone().sub(a)).normalize();
    if (Math.abs(cara.dot(n)) > 0.2) queden.push(i);
  }
  if (!queden.length) { geo.dispose(); return null; }
  if (queden.length * 3 === p.count) return geo;
  const nou = new THREE.BufferGeometry();
  for (const [nom, at] of Object.entries(geo.attributes)) {
    const k = at.itemSize, arr = new Float32Array(queden.length * 3 * k);
    queden.forEach((i, j) => arr.set(at.array.subarray(i * k, (i + 3) * k), j * 3 * k));
    nou.setAttribute(nom, new THREE.BufferAttribute(arr, k));
  }
  geo.dispose();
  return nou;
}

export async function crea(contenidor, opcions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.localClippingEnabled = true;
  renderer.domElement.className = 'peca3d-canvas';
  renderer.domElement.style.touchAction = 'pan-y';
  contenidor.append(renderer.domElement);
  // Crèdit de l'autor del model (ho demana la llicència CC BY).
  const credit = document.createElement('p');
  credit.className = 'peca3d-credit';
  credit.style.cssText = 'position:absolute;top:6px;right:8px;left:8px;margin:0;text-align:right;font-size:9px;line-height:1.3;color:#9a978f;pointer-events:none;';
  contenidor.append(credit);
  const posaCredit = (model) => {
    const c = CREDITS[MODELS[model].credit];
    credit.innerHTML = `Model 3D: «${c.nom}», de <a href="${c.url}" target="_blank" rel="noopener" style="color:inherit;pointer-events:auto">${c.autor}</a> · <a href="https://creativecommons.org/licenses/by/4.0/deed.ca" target="_blank" rel="noopener" style="color:inherit;pointer-events:auto">CC BY 4.0</a> · tenyit i amb logos`;
  };

  const escena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const entorn = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  escena.environment = entorn;
  escena.environmentIntensity = 0.55;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0.1, 4.2);
  const llum = new THREE.DirectionalLight(0xffffff, 1.6);
  llum.position.set(0.8, 1, 1.4);
  camera.add(llum);
  escena.add(camera, new THREE.HemisphereLight(0xffffff, 0xcfcac2, 0.7));

  // Ombra suau a terra.
  const om = document.createElement('canvas');
  om.width = om.height = 128;
  const ox = om.getContext('2d');
  const gr = ox.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(0,0,0,.26)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  ox.fillStyle = gr; ox.fillRect(0, 0, 128, 128);
  const ombra = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(om), transparent: true, depthWrite: false }));
  ombra.rotation.x = -Math.PI / 2;
  escena.add(ombra);

  const peca = new THREE.Group();
  escena.add(peca);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 2.2;
  controls.maxDistance = 6.5;
  controls.minPolarAngle = Math.PI * 0.3;
  controls.maxPolarAngle = Math.PI * 0.62;
  // En repòs es balanceja de cara, perquè el logo es vegi; quan la toques, la gires tu.
  let balanceja = true, temps = 0;
  controls.addEventListener('start', () => { balanceja = false; objectiu = null; });

  let actual = null, objectiu = null, viu = true, versio = 0, demanat = '', muntat = null;
  const mida = () => {
    const w = contenidor.clientWidth || 300, h = contenidor.clientHeight || w;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const obs = new ResizeObserver(mida);
  obs.observe(contenidor);
  mida();

  const allibera = () => {
    peca.traverse((o) => {
      if (!o.isMesh) return;
      if (o.userData.propi) o.geometry.dispose();
      for (const m of [].concat(o.material)) { if (m.userData.propi) { if (m.map && m.userData.mapa) m.map.dispose(); m.dispose(); } }
    });
    peca.clear();
  };

  // Munta el model de la peça: escalat, centrat i tenyit.
  async function munta(model, hex) {
    const def = MODELS[model];
    const base = await model3d(def.fitxer);
    const o = base.clone(true);
    const fosc = lluminositat(hex) < 0.2;
    const pla = def.tall != null ? [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)] : null;
    o.traverse((m) => {
      if (!m.isMesh) return;
      const vell = [].concat(m.material)[0];
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex), roughness: 0.92, metalness: 0, side: THREE.DoubleSide,
        normalMap: vell.normalMap || null, aoMap: vell.aoMap || null, clippingPlanes: pla,
      });
      if (fosc) mat.color.offsetHSL(0, 0, 0.02);
      mat.userData.propi = true;
      m.material = mat;
    });
    const grup = new THREE.Group();
    grup.add(o);
    o.rotation.y = def.gir || 0;
    grup.updateMatrixWorld(true);
    let caixa = new THREE.Box3().setFromObject(o);
    const s = caixa.getSize(new THREE.Vector3()), c = caixa.getCenter(new THREE.Vector3());
    const k = (def.alt ? ALT * def.alt : ALT) / s.y;
    o.position.set(-c.x, -caixa.min.y, -c.z);
    const e = def.escala || [1, 1, 1];
    grup.scale.set(k * e[0], k * e[1], k * e[2]);
    grup.updateMatrixWorld(true);
    caixa = new THREE.Box3().setFromObject(grup);
    // Samarreta curta: es treu la part de baix i la peça baixa perquè quedi centrada.
    let baix = caixa.min.y;
    if (def.tall != null) {
      const tall = caixa.min.y + (caixa.max.y - caixa.min.y) * def.tall;
      baix = tall;
      pla[0].constant = -tall;
    }
    const centreY = (baix + caixa.max.y) / 2;
    return { grup, caixa, baix, centreY, pla };
  }

  // Calcomania del logo a un lloc del model.
  function enganxa(m, clau, marca, mides) {
    const ll = (LLOCS[actual.model] || {})[clau];
    if (!ll) return;
    const def = MODELS[actual.model];
    const q = P().PECES[actual.model].posicions[clau] || { w: 10 };
    const v = typeof mides === 'number' ? mides : (P().midaDe(mides)[clau]);
    const f = typeof v === 'number' ? v : ((P().MIDES[v] || P().MIDES.mitja || { f: 1 }).f);
    const { caixa } = m;
    const W = caixa.max.x - caixa.min.x, H = caixa.max.y - caixa.min.y, Z = caixa.max.z - caixa.min.z;
    const [nx, ny, costat, rotLloc] = ll;
    const graus = rotLloc ?? q.rot ?? 0;
    const y = caixa.min.y + ny * H;
    let origen, dir;
    if (costat === 'davant') { origen = new THREE.Vector3(nx * W, y, caixa.max.z + 1); dir = new THREE.Vector3(0, 0, -1); }
    else if (costat === 'darrere') { origen = new THREE.Vector3(-nx * W, y, caixa.min.z - 1); dir = new THREE.Vector3(0, 0, 1); }
    else { origen = new THREE.Vector3(caixa.max.x + 1, y, (caixa.min.z + caixa.max.z) / 2 + nx * Z); dir = new THREE.Vector3(-1, 0, 0); }
    const raig = new THREE.Raycaster(origen, dir);
    const malles = [];
    m.grup.traverse((o) => { if (o.isMesh && !o.userData.decal) malles.push(o); });
    const toc = raig.intersectObjects(malles, false)[0];
    if (!toc) return;
    const n = toc.face.normal.clone().transformDirection(toc.object.matrixWorld);
    if (n.dot(dir) > 0) n.negate();
    const ample = (q.w / 100) * def.ample * f;
    const alt = ample * (marca.height / marca.width);
    const mat4 = new THREE.Matrix4().lookAt(toc.point.clone().add(n), toc.point, new THREE.Vector3(0, 1, 0));
    const rot = new THREE.Euler().setFromRotationMatrix(mat4);
    const gir = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -(graus * Math.PI) / 180);
    rot.setFromQuaternion(new THREE.Quaternion().setFromEuler(rot).multiply(gir));
    const tex = new THREE.CanvasTexture(marca);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, roughness: 0.85, side: THREE.DoubleSide, clippingPlanes: m.pla });
    mat.userData = { propi: true, mapa: true };
    // Les peces fetes de diversos trossos de tela: el logo es projecta sobre tots els trossos que toca.
    const mida3 = new THREE.Vector3(ample, alt, Math.min(0.24, ample * 0.8));
    const abast = new THREE.Box3().setFromCenterAndSize(toc.point, new THREE.Vector3(1, 1, 1).multiplyScalar(Math.max(ample, alt) * 1.5));
    for (const malla of malles) {
      if (malla !== toc.object && !new THREE.Box3().setFromObject(malla).intersectsBox(abast)) continue;
      const geo = deCara(new DecalGeometry(malla, toc.point, rot, mida3), n);
      if (!geo) continue;
      const d = new THREE.Mesh(geo, mat);
      d.userData = { propi: true, decal: true };
      peca.add(d);
    }
  }

  async function actualitza(o) {
    const ara = { ...actual, ...o };
    const clau = JSON.stringify([ara.model, ara.color, ara.llista, ara.logo, ara.mida]);
    if (clau === demanat) return;
    demanat = clau;
    const v = ++versio;
    const hex = hexDe(ara.model, ara.color);
    const clar = lluminositat(hex) < 0.45;
    const [m, marca] = await Promise.all([
      munta(ara.model, hex),
      ara.logo && ara.logo.img ? imatgeLogo(ara.logo.img).catch(() => canvasMarca(clar)) : Promise.resolve(ara.logo && ara.logo.text ? canvasText(ara.logo.text, clar) : canvasMarca(clar)),
    ]);
    if (v !== versio || !viu) return;
    allibera();
    // La peça va centrada a l'origen (la càmera hi mira) i l'ombra just a sota.
    m.grup.position.y -= m.centreY;
    m.grup.updateMatrixWorld(true);
    m.caixa.translate(new THREE.Vector3(0, -m.centreY, 0));
    if (m.pla) m.pla[0].constant += m.centreY;
    ombra.position.y = m.baix - m.centreY - 0.01;
    ombra.scale.set(Math.max(0.6, (m.caixa.max.x - m.caixa.min.x) / 1.6), 1, 1);
    peca.add(m.grup);
    muntat = m;
    actual = ara;
    posaCredit(ara.model);
    for (const k of P().posicions(ara.model, ara.llista || [])) enganxa(m, k, marca, ara.mida || 1);
  }

  function gira(quina) {
    balanceja = false;
    objectiu = typeof quina === 'number' ? quina : quina === 'darrere' ? Math.PI : 0;
  }
  const rellotge = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const dt = rellotge.getDelta();
    temps += dt;
    if (balanceja && objectiu === null) {
      const r = Math.hypot(camera.position.x, camera.position.z), a = 0.5 * Math.sin(temps * 0.6);
      camera.position.x = r * Math.sin(a);
      camera.position.z = r * Math.cos(a);
    }
    if (objectiu !== null) {
      const az = controls.getAzimuthalAngle();
      let dif = Math.atan2(Math.sin(objectiu - az), Math.cos(objectiu - az));
      if (Math.abs(dif) < 0.002) objectiu = null;
      else {
        const pas = Math.sign(dif) * Math.min(Math.abs(dif), Math.max(Math.abs(dif) * dt * 7, dt * 2.5));
        const r = Math.hypot(camera.position.x, camera.position.z), a = az + pas;
        camera.position.x = r * Math.sin(a);
        camera.position.z = r * Math.cos(a);
      }
    }
    controls.update(dt);
    renderer.render(escena, camera);
  });
  await actualitza(opcions);
  return {
    actualitza, gira, peca,
    credit: () => CREDITS[MODELS[actual.model].credit],
    autoGir: (si) => { balanceja = si; },
    destrueix() {
      viu = false;
      renderer.setAnimationLoop(null);
      obs.disconnect();
      controls.dispose();
      allibera();
      credit.remove();
      entorn.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
