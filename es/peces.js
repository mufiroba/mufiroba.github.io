// Catàleg de peces mufi: fotos reals de davant i darrere per color, llocs del logo i vista prèvia.
// El mateix fitxer és a la web (mufi-web/peces.js) i al CRM (public/peces.js): si en canvies un, copia'l a l'altre.
// Les fotos són a /peces/<ref>_<codi color>_<1 davant | 2 darrere>.webp, a totes dues webs.
(function () {
  // Noms dels colors (la mostra de color de cada peça és a PECES[...].colors).
  const NOMS = {
    blanc: 'Blanco', negre: 'Negro', gris: 'Gris', jaspiat: 'Gris jaspeado', grisfosc: 'Gris oscuro', antracita: 'Antracita',
    perla: 'Perla', vainilla: 'Vainilla', sorra: 'Arena', blaupedra: 'Azul piedra', mari: 'Azul marino', vermell: 'Rojo',
    menta: 'Menta', rosa: 'Rosa flúor', aigua: 'Verde agua', caqui: 'Caqui', plom: 'Plomo', oliva: 'Oliva', denim: 'Denim',
  };

  // Llocs del logo en % de la foto (x, y = centre; w = amplada; rot = graus).
  // Són els mateixos llocs que el proveïdor sap marcar (el seu cotitzador, 17/12/2026): a la foto de davant,
  // l'esquerra de qui la porta queda a la dreta de la foto.
  const SAMARRETA = (y, pit, maniga) => ({
    centre: { nom: 'Centro del pecho', vista: 'davant', x: 50, y, w: 30 },
    pit: { nom: 'Pecho izquierdo', vista: 'davant', x: pit[0], y: pit[1], w: 10 },
    maniga: { nom: 'Manga izquierda', vista: 'davant', x: maniga[0], y: maniga[1], w: 8, rot: maniga[2] },
    manigad: { nom: 'Manga derecha', vista: 'davant', x: 100 - maniga[0], y: maniga[1], w: 8, rot: -maniga[2] },
    esquena: { nom: 'Espalda', vista: 'darrere', x: 50, y: y - 2, w: 34 },
  });
  const PECES = {
    samarreta: {
      nom: 'Camiseta', ref: '6690',
      descripcio: 'Camiseta de manga corta de algodón orgánico peinado con certificado GOTS, 160–170 g. Cuello redondo de canalé y tacto suave.',
      colors: { blanc: ['01', '#e1e1e1'], negre: ['02', '#1a1a1a'], vainilla: ['132', '#ece5e0'], perla: ['160', '#d3cecb'], antracita: ['231', '#24292f'], mari: ['55', '#0c1e36'], jaspiat: ['58', '#b4b4b4'], vermell: ['60', '#bd2e2d'], menta: ['98', '#b6dfd9'] },
      posicions: SAMARRETA(37, [64, 20], [85, 22, -12]),
    },
    oversize: {
      nom: 'Camiseta oversize', ref: '6561',
      descripcio: 'Camiseta gruesa oversize de 100% algodón, 270 g. Cuello redondo de canalé ancho y doble costura abajo y en las mangas.',
      colors: { blanc: ['01', '#f3f3f3'], negre: ['02', '#232323'], sorra: ['07', '#d4ccb9'], vainilla: ['132', '#e9e5e2'], grisfosc: ['231', '#4a4b50'] },
      posicions: SAMARRETA(35, [63, 19], [85, 32, -8]),
    },
    crop: {
      nom: 'Camiseta corta', ref: '6687',
      descripcio: 'Camiseta corta y ancha de 100% algodón, 170 g. Cuello redondo de canalé ancho. Cómoda para bailar.',
      colors: { blanc: ['01', '#f0f0f0'], negre: ['02', '#333333'], rosa: ['125', '#f07288'], aigua: ['126', '#a8c5c1'] },
      posicions: SAMARRETA(40, [64, 23], [89, 32, -6]),
    },
    dessuadora: {
      nom: 'Sudadera', ref: '6702',
      descripcio: 'Sudadera oversize con capucha forrada, de felpa perchada de 320 g (50% algodón, 50% poliéster). Bolsillos laterales y puños de canalé.',
      colors: { blanc: ['01', '#ececec'], negre: ['02', '#2e2e2e'], gris: ['108', '#949391'], vainilla: ['132', '#e8e4e1'], blaupedra: ['170', '#5c8195'], sorra: ['229', '#e0d5bf'], mari: ['55', '#233154'] },
      posicions: {
        centre: { nom: 'Centro del pecho', vista: 'davant', x: 50, y: 42, w: 30 },
        pit: { nom: 'Pecho izquierdo', vista: 'davant', x: 63, y: 28, w: 10 },
        maniga: { nom: 'Manga izquierda', vista: 'davant', x: 84, y: 56, w: 12, rot: 90 },
        manigad: { nom: 'Manga derecha', vista: 'davant', x: 16, y: 56, w: 12, rot: -90 },
        esquena: { nom: 'Espalda', vista: 'darrere', x: 50, y: 55, w: 34 },
      },
    },
    pantalo: {
      nom: 'Pantalón jogger', ref: '1174',
      descripcio: 'Pantalón jogger de felpa de 280 g (60% algodón, 40% poliéster). Cintura elástica con cordón, bolsillos con cremallera y puños en el tobillo.',
      colors: { negre: ['02', '#1c1c1c'], mari: ['55', '#171b24'], jaspiat: ['58', '#9f9fa1'] },
      posicions: {
        cuixa: { nom: 'Pierna izquierda (arriba)', vista: 'davant', x: 58, y: 25, w: 9 },
        cuixad: { nom: 'Pierna derecha (arriba)', vista: 'davant', x: 42, y: 25, w: 9 },
        turmell: { nom: 'Pierna izquierda (abajo)', vista: 'davant', x: 59, y: 72, w: 7 },
        turmelld: { nom: 'Pierna derecha (abajo)', vista: 'davant', x: 41, y: 72, w: 7 },
      },
    },
    gorra: {
      nom: 'Gorra', ref: '7012',
      descripcio: 'Gorra de 6 paneles de 100% algodón, 260 g, con el interior de la visera en contraste. Hebilla metálica para ajustarla por detrás.',
      colors: { negre: ['02', '#353535'], sorra: ['07', '#aea186'], caqui: ['15', '#828072'], plom: ['46', '#4e4e4e'], oliva: ['67', '#847c69'], denim: ['86', '#505664'] },
      posicions: {
        frontal: { nom: 'Frontal', vista: 'davant', x: 50, y: 44, w: 30 },
        lateral: { nom: 'Lateral', vista: 'davant', x: 79, y: 42, w: 9, rot: 10 },
        darrere: { nom: 'Detrás', vista: 'darrere', x: 50, y: 40, w: 16 },
      },
    },
  };
  // Tots els colors amb nom, per a llistes generals.
  const COLORS = Object.fromEntries(Object.entries(NOMS).map(([k, nom]) => [k, { nom }]));

  // Color vàlid per a la peça (si no el té, el més semblant per nom o el primer).
  const SEMBLANTS = { gris: ['gris', 'jaspiat', 'grisfosc', 'plom', 'perla'], blanc: ['blanc', 'vainilla', 'perla', 'sorra'], negre: ['negre', 'antracita', 'grisfosc', 'plom'] };
  function colorDe(model, color) {
    const p = PECES[model];
    if (!p) return '';
    if (p.colors[color]) return color;
    return (SEMBLANTS[color] || []).find((k) => p.colors[k]) || Object.keys(p.colors)[0];
  }
  const colorsDe = (model) => (PECES[model] ? Object.entries(PECES[model].colors).map(([k, [, hex]]) => ({ clau: k, nom: NOMS[k] || k, hex })) : []);
  const nomColor = (model, color) => NOMS[colorDe(model, color)] || '';
  const foto = (model, color, vista) => {
    const p = PECES[model];
    return `/peces/${p.ref}_${p.colors[colorDe(model, color)][0]}_${vista === 'darrere' ? 2 : 1}.webp`;
  };

  const posicions = (model, llista) => (Array.isArray(llista) ? llista : String(llista || '').split(',')).filter((k) => PECES[model] && PECES[model].posicions[k]);
  // Mida del logo a cada lloc: «centre:petit,esquena:gran» o { centre: 'petit' }. Sense mida, el normal (mitjà).
  const MIDES = { petit: { nom: 'Pequeño', f: 0.7 }, mitja: { nom: 'Mediano', f: 1 }, gran: { nom: 'Grande', f: 1.35 } };
  const midaDe = (mides) => (mides && typeof mides === 'object' ? mides
    : Object.fromEntries(String(mides || '').split(',').filter(Boolean).map((x) => x.split(':'))));
  // Tècniques per marcar el logo (han de coincidir amb TECNIQUES de src/index.js) i què vol dir cada mida.
  const TECNIQUES = {
    estampat: { nom: 'Estampado', text: 'Impresión directa a todo color. Ideal para logos con degradados o fotos.', mides: { petit: '10 × 10 cm', mitja: '25 × 25 cm', gran: '30 × 40 cm' } },
    brodat: { nom: 'Bordado', text: 'Hilo cosido a la prenda: queda en relieve y dura para siempre. Para logos sencillos.', mides: { petit: 'hasta 8 cm', mitja: 'hasta 12 cm', gran: 'hasta 20 cm' } },
    transfer: { nom: 'Transfer', text: 'Lámina termopegada a todo color. Colores muy vivos, también sobre prendas oscuras.', mides: { petit: '10 × 10 cm', mitja: '25 × 25 cm', gran: '30 × 40 cm' } },
    serigrafia: { nom: 'Serigrafía', text: 'Tinta plana de un solo color. Sale a cuenta en pedidos grandes.', mides: { petit: '1 color', mitja: '1 color', gran: '1 color' } },
  };
  // Mida més gran que hi cap a cada lloc (al pit o a la màniga no hi cap un logo gran).
  const MIDA_MAX = { centre: 'gran', esquena: 'gran' };
  // Tècniques que el proveïdor fa a cada peça i lloc (igual que tecniquesDe de src/index.js). La primera va per defecte.
  // Gorra: només brodat. Pantaló: transfer o brodat. Dessuadora i mànigues: sense impressió directa.
  const tecniquesDe = (model, lloc) => (model === 'gorra' ? ['brodat'] : model === 'pantalo' ? ['transfer', 'brodat']
    : model === 'dessuadora' || lloc === 'maniga' || lloc === 'manigad' ? ['transfer', 'brodat', 'serigrafia'] : ['estampat', 'transfer', 'brodat', 'serigrafia']);
  // Mida que deixa el proveïdor en alguns llocs, més petita que la general de la tècnica.
  const midaText = (model, lloc, tec, mida) => (tec === 'transfer' && model === 'pantalo' ? 'hasta 6 × 6 cm'
    : tec === 'transfer' && (lloc === 'maniga' || lloc === 'manigad') ? 'hasta 8 × 9 cm'
    : tec === 'brodat' && model === 'gorra' ? 'hasta 9 × 5 cm' : TECNIQUES[tec].mides[mida]);
  const midesDe = (lloc) => Object.keys(MIDES).slice(0, Object.keys(MIDES).indexOf(MIDA_MAX[lloc] || 'petit') + 1);
  // Noms dels llocs; amb la tècnica i la mida, «Esquena (brodat gran)».
  const nomPosicions = (model, llista, mides, tecniques) => {
    const m = mides === undefined ? {} : midaDe(mides), t = tecniques === undefined ? {} : midaDe(tecniques);
    return posicions(model, llista).map((k) => {
      const detall = [TECNIQUES[t[k]] && TECNIQUES[t[k]].nom.toLowerCase(), MIDES[m[k]] && MIDES[m[k]].nom.toLowerCase()].filter(Boolean).join(' ');
      return PECES[model].posicions[k].nom + (detall ? ` (${detall})` : '');
    });
  };

  // --- Càrrega d'imatges (amb memòria) ---
  const memoria = new Map();
  function imatge(src) {
    if (!memoria.has(src)) {
      memoria.set(src, new Promise((ok, ko) => {
        const i = new Image();
        i.decoding = 'async';
        i.onload = () => ok(i);
        i.onerror = () => { memoria.delete(src); ko(new Error('No s’ha pogut carregar la imatge')); };
        i.src = src;
      }));
    }
    return memoria.get(src);
  }
  // Logo a punt per estampar: si és un JPG amb fons blanc, el fons blanc es treu.
  const logos = new Map();
  function preparaLogo(src) {
    if (!logos.has(src)) {
      logos.set(src, imatge(src).then((img) => {
        const k = Math.min(1, 700 / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.naturalWidth * k));
        c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const x = c.getContext('2d', { willReadFrequently: true });
        x.drawImage(img, 0, 0, c.width, c.height);
        try {
          const d = x.getImageData(0, 0, c.width, c.height);
          const px = d.data;
          const opac = (i) => px[i + 3] > 250;
          const blanc = (i) => px[i] > 238 && px[i + 1] > 238 && px[i + 2] > 238;
          const cant = [0, (c.width - 1) * 4, (c.height - 1) * c.width * 4, (c.height * c.width - 1) * 4];
          if (cant.every((i) => opac(i) && blanc(i))) {
            for (let i = 0; i < px.length; i += 4) {
              const m = Math.min(px[i], px[i + 1], px[i + 2]);
              if (m > 238) px[i + 3] = 0;
              else if (m > 215) px[i + 3] = Math.round(px[i + 3] * (238 - m) / 23);
            }
            x.putImageData(d, 0, 0);
          }
        } catch { /* imatge d'un altre domini: es fa servir tal qual */ }
        return c;
      }));
    }
    return logos.get(src);
  }
  // Text com a logo (quan no hi ha imatge).
  function logoText(text, clar) {
    const c = document.createElement('canvas');
    const t = String(text).slice(0, 18);
    const x = c.getContext('2d');
    const fs = 120;
    x.font = `700 ${fs}px "DM Sans", Arial, sans-serif`;
    c.width = Math.ceil(x.measureText(t).width) + 20;
    c.height = Math.round(fs * 1.3);
    x.font = `700 ${fs}px "DM Sans", Arial, sans-serif`;
    x.fillStyle = clar ? '#f2f0ec' : '#141517';
    x.textBaseline = 'middle';
    x.fillText(t, 10, c.height / 2);
    return c;
  }

  const lluminositat = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  };

  // Pinta una vista (davant o darrere) en un canvas de S × S.
  // logo: { img: url } o { text: 'mufi' } o null (aleshores surt la marca d'on anirà el logo).
  // mida: un número per a tots els llocs, o les mides de cada lloc (vegeu MIDES, o un número per lloc).
  async function pinta(canvas, model, color, vista, llista = [], logo = null, mida = 1) {
    const p = PECES[model];
    if (!p) return;
    const S = canvas.width;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const clau = colorDe(model, color);
    const fosc = lluminositat(p.colors[clau][1]) < 0.45;
    const [img, marca] = await Promise.all([
      imatge(foto(model, clau, vista)),
      logo && logo.img ? preparaLogo(logo.img).catch(() => null) : Promise.resolve(logo && logo.text ? logoText(logo.text, fosc) : null),
    ]);
    // Marge al voltant perquè cap peça toqui la vora (les fotos van just a dalt).
    const m = Math.round(S * 0.08), F = S - 2 * m;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, S, S);
    ctx.drawImage(img, m, m, F, F);
    for (const k of posicions(model, llista)) {
      const q = p.posicions[k];
      if (q.vista !== vista) continue;
      const v = typeof mida === 'number' ? mida : midaDe(mida)[k], f = typeof v === 'number' ? v : (MIDES[v] || MIDES.mitja).f;
      const cx = m + (q.x / 100) * F, cy = m + (q.y / 100) * F, ample = (q.w / 100) * F * f, rot = ((q.rot || 0) * Math.PI) / 180;
      if (!marca) { marcaLloc(ctx, cx, cy, ample, rot, fosc, S); continue; }
      estampa(ctx, marca, cx, cy, ample, rot, S);
    }
  }

  // Requadre discontinu d'on anirà el logo.
  function marcaLloc(ctx, cx, cy, w, rot, fosc, S) {
    const h = w * 0.62;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = fosc ? 'rgba(255,255,255,.10)' : 'rgba(20,21,23,.06)';
    ctx.strokeStyle = fosc ? 'rgba(255,255,255,.85)' : 'rgba(20,21,23,.7)';
    ctx.lineWidth = Math.max(1, S / 300);
    ctx.setLineDash([S / 90, S / 140]);
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-w / 2, -h / 2, w, h, S / 150); else ctx.rect(-w / 2, -h / 2, w, h);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = ctx.strokeStyle;
    ctx.font = `600 ${Math.max(7, Math.min(h * 0.42, w / 3.4))}px "DM Sans", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LOGO', 0, 0);
    ctx.restore();
  }

  // Posa el logo damunt la tela: agafa les ombres i els plecs de la foto perquè sembli estampat.
  function estampa(ctx, marca, cx, cy, ample, rot, S) {
    const k = Math.min(ample / marca.width, (ample * 0.9) / marca.height);
    const w = marca.width * k, h = marca.height * k;
    const capa = document.createElement('canvas');
    capa.width = capa.height = S;
    const c = capa.getContext('2d', { willReadFrequently: true });
    c.translate(cx, cy);
    c.rotate(rot);
    c.drawImage(marca, -w / 2, -h / 2, w, h);
    const r = Math.ceil(Math.hypot(w, h) / 2) + 2;
    const x0 = Math.max(0, Math.floor(cx - r)), y0 = Math.max(0, Math.floor(cy - r));
    const ww = Math.min(S, Math.ceil(cx + r)) - x0, hh = Math.min(S, Math.ceil(cy + r)) - y0;
    try {
      const l = c.getImageData(x0, y0, ww, hh);
      const f = ctx.getImageData(x0, y0, ww, hh).data;
      const d = l.data;
      let suma = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 20) { suma += f[i] + f[i + 1] + f[i + 2]; n++; }
      const mitjana = n ? suma / n : 1;
      for (let i = 0; i < d.length; i += 4) {
        if (!d[i + 3]) continue;
        const s = Math.max(0.55, Math.min(1.3, (f[i] + f[i + 1] + f[i + 2] + 6) / (mitjana + 6)));
        d[i] = Math.min(255, d[i] * s);
        d[i + 1] = Math.min(255, d[i + 1] * s);
        d[i + 2] = Math.min(255, d[i + 2] * s);
        d[i + 3] = d[i + 3] * 0.95;
      }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, S, S);
      c.putImageData(l, x0, y0);
    } catch { /* sense accés als píxels: el logo va pla */ }
    ctx.drawImage(capa, 0, 0);
  }

  // Element <canvas> amb la vista; es pinta tot sol quan les fotos han carregat.
  function vista(model, color, quina, llista, logo, opcions = {}) {
    const c = document.createElement('canvas');
    c.width = c.height = opcions.px || 600;
    c.className = opcions.classe || 'foto-peca';
    c.setAttribute('role', 'img');
    const p = PECES[model];
    c.setAttribute('aria-label', p ? `${p.nom}, ${nomColor(model, color).toLowerCase()}, ${quina}` : '');
    pinta(c, model, color, quina, llista, logo, opcions.mida || 1).catch(() => {});
    return c;
  }

  // --- Vídeo: la peça gira de davant a darrere i s'acosta al logo ---
  const DURADA = 7000;
  async function fotogrames(model, color, llista, logo, mida, S) {
    const fes = async (q) => { const c = document.createElement('canvas'); c.width = c.height = S; await pinta(c, model, color, q, llista, logo, mida); return c; };
    const [davant, darrere] = await Promise.all([fes('davant'), fes('darrere')]);
    const p = PECES[model];
    const centre = (q) => {
      const ps = posicions(model, llista).map((k) => p.posicions[k]).filter((x) => x.vista === q);
      if (!ps.length) return [0.5, 0.45];
      return [ps.reduce((s, x) => s + x.x, 0) / ps.length / 100, ps.reduce((s, x) => s + x.y, 0) / ps.length / 100];
    };
    return { davant, darrere, cDavant: centre('davant'), cDarrere: centre('darrere') };
  }
  const suau = (t) => t * t * (3 - 2 * t);
  const ZOOM = 0.22;
  function fotograma(ctx, f, t, S) {
    // 0–2,6 s davant (s'hi acosta), 2,6–3,4 gira, 3,4–6,2 darrere, 6,2–7 torna a girar.
    const ms = ((t % DURADA) + DURADA) % DURADA;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, S, S);
    let foto, gir = 1, zoom = 1, centre;
    const gira = (u, de, a, cDe, cA) => {
      foto = u < 0.5 ? de : a;
      centre = u < 0.5 ? cDe : cA;
      gir = Math.abs(Math.cos(u * Math.PI));
      zoom = u < 0.5 ? 1 + ZOOM * (1 - suau(u * 2)) : 1;
    };
    if (ms < 2600) { foto = f.davant; centre = f.cDavant; zoom = 1 + ZOOM * suau(Math.min(1, ms / 2200)); }
    else if (ms < 3400) gira((ms - 2600) / 800, f.davant, f.darrere, f.cDavant, f.cDarrere);
    else if (ms < 6200) { foto = f.darrere; centre = f.cDarrere; zoom = 1 + ZOOM * suau(Math.min(1, (ms - 3400) / 2200)); }
    else gira((ms - 6200) / 800, f.darrere, f.davant, f.cDarrere, f.cDavant);
    const [ux, uy] = centre;
    const ox = (0.5 - ux) * S * (zoom - 1), oy = (0.5 - uy) * S * (zoom - 1);
    ctx.save();
    ctx.translate(S / 2 + ox, S / 2 + oy);
    ctx.scale(zoom * Math.max(0.02, gir), zoom);
    ctx.drawImage(foto, -S / 2, -S / 2, S, S);
    ctx.restore();
    if (gir < 1) { ctx.fillStyle = `rgba(0,0,0,${(1 - gir) * 0.15})`; ctx.fillRect(0, 0, S, S); }
    // Reflex de llum que passa per sobre.
    const fase = (ms % 3500) / 3500;
    const lx = -S * 0.6 + fase * S * 2.2;
    const g = ctx.createLinearGradient(lx, 0, lx + S * 0.5, S * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,0)');
    g.addColorStop(0.5, 'rgba(255,255,255,.10)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, S, S);
  }
  // Fa anar el vídeo dins d'un canvas. Torna una funció per aturar-lo.
  async function anima(canvas, model, color, llista, logo, mida = 1) {
    const S = canvas.width;
    const ctx = canvas.getContext('2d');
    const f = await fotogrames(model, color, llista, logo, mida, S);
    let viu = true;
    const inici = performance.now();
    const pas = (ara) => { if (!viu) return; fotograma(ctx, f, ara - inici, S); requestAnimationFrame(pas); };
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) fotograma(ctx, f, 0, S);
    else requestAnimationFrame(pas);
    return () => { viu = false; };
  }
  // Grava una volta del vídeo i el torna com a fitxer (mp4 o webm, segons el navegador).
  async function grava(model, color, llista, logo, mida = 1, S = 720) {
    if (!window.MediaRecorder) throw new Error('Aquest navegador no pot gravar vídeo.');
    const c = document.createElement('canvas');
    c.width = c.height = S;
    const ctx = c.getContext('2d');
    const f = await fotogrames(model, color, llista, logo, mida, S);
    const tipus = ['video/mp4;codecs=avc1', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((t) => MediaRecorder.isTypeSupported(t));
    const flux = c.captureStream(30);
    const rec = new MediaRecorder(flux, tipus ? { mimeType: tipus, videoBitsPerSecond: 4e6 } : undefined);
    const trossos = [];
    rec.ondataavailable = (e) => { if (e.data.size) trossos.push(e.data); };
    const acabat = new Promise((ok) => { rec.onstop = ok; });
    fotograma(ctx, f, 0, S);
    rec.start(250);
    const inici = performance.now();
    await new Promise((ok) => {
      const pas = (ara) => {
        const t = ara - inici;
        fotograma(ctx, f, Math.min(t, DURADA - 1), S);
        if (t >= DURADA) ok(); else requestAnimationFrame(pas);
      };
      requestAnimationFrame(pas);
    });
    rec.stop();
    await acabat;
    flux.getTracks().forEach((t) => t.stop());
    const mime = (rec.mimeType || tipus || 'video/webm').split(';')[0];
    return new Blob(trossos, { type: mime });
  }

  window.MUFI_PECES = { COLORS, NOMS, PECES, MIDES, TECNIQUES, MIDA_MAX, tecniquesDe, midaText, midesDe, midaDe, colorDe, colorsDe, nomColor, foto, posicions, nomPosicions, pinta, vista, anima, grava };
})();
