// Car For Sale Simulator — Phase 4 Open World module v2 (7km streaming city)
// Exports: createCity, createDrivableCar, stepVehicle, DriveControls,
//          createTraffic, createPedestrians, createMinimap, createDragRace,
//          registerShell, makeCarVisual, districtAt
// THREE caller deta hai (module import). index.html se koi dependency nahi.
'use strict';

/* ============================ helpers ============================ */
export function mulberry(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

/* ====================== GLB shell registry ====================== */
// Page shells load karke registerShell('hatch2.glb', gltfScene) karta hai.
// makeCarVisual(model, color) -> Group: registered shell ka clone (sahi scale/
// orientation), warna box-fallback car. Clone geometry/material share karta hai.
var SHELLS = {};
var FLIP = { 'jeep.glb': true, 'rx7.glb': true, 'sports2.glb': true, 'hatch2.glb': false };
export function registerShell(name, obj) { SHELLS[name] = obj; }
export function shellReady(name) { return !!SHELLS[name]; }

export function normalizeShell(THREE, obj, targetL, flip) {
  var g = obj;
  var box = new THREE.Box3().setFromObject(g);
  var size = box.getSize(new THREE.Vector3());
  var len = Math.max(size.x, size.z);
  if (len > 0.01) g.scale.multiplyScalar(targetL / len);
  if (size.x > size.z) g.rotation.y = Math.PI / 2;
  if (flip) g.rotation.y += Math.PI;
  var wrap = new THREE.Group(); wrap.add(g);
  var b2 = new THREE.Box3().setFromObject(wrap);
  g.position.y -= b2.min.y;
  g.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
  return wrap;
}
function paintClone(THREE, root, color) {
  var painted = 0;
  root.traverse(function (o) {
    if (o.isMesh && o.material && o.material.color &&
        /body|paint|carpaint|main/i.test((o.material.name || '') + ' ' + (o.name || ''))) {
      o.material = o.material.clone(); o.material.color.setHex(color); painted++;
    }
  });
  return painted;
}
export function makeCarVisual(THREE, model, color) {
  color = color == null ? 0xb03a2e : color;
  var L = (model && model.dims && model.dims.L) || 4.2;
  var W = (model && model.dims && model.dims.W) || 1.8;
  if (model && model.glb && SHELLS[model.glb]) {
    var clone = SHELLS[model.glb].clone(true);
    var wrap = normalizeShell(THREE, clone, L, !!FLIP[model.glb]);
    if (!paintClone(THREE, wrap, color)) { /* kuch shells par named paint nahi — original rang rehne do */ }
    wrap.userData.glb = model.glb;
    return wrap;
  }
  // box fallback (shell load nahi hua / fail)
  var g = new THREE.Group();
  var mat = new THREE.MeshStandardMaterial({ color: color, roughness: 0.35, metalness: 0.25 });
  var body = new THREE.Mesh(new THREE.BoxGeometry(W, 0.62, L), mat);
  body.position.y = 0.55; body.castShadow = true; g.add(body);
  var cab = new THREE.Mesh(new THREE.BoxGeometry(W * 0.88, 0.55, L * 0.48),
    new THREE.MeshStandardMaterial({ color: 0x223140, roughness: 0.25, metalness: 0.3 }));
  cab.position.set(0, 1.1, -L * 0.04); g.add(cab);
  var wheelG = new THREE.CylinderGeometry(0.34, 0.34, 0.25, 10);
  var wheelM = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.9 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) {
    var w = new THREE.Mesh(wheelG, wheelM); w.rotation.z = Math.PI / 2;
    w.position.set(s[0] * (W / 2), 0.34, s[1] * (L / 2 - 0.75)); g.add(w);
  });
  g.userData.glb = null;
  return g;
}

/* ============================ districts ============================ */
export function districtAt(x, z) {
  var ax = Math.abs(x), az = Math.abs(z);
  if (Math.abs(ax - 2700) < 70 || Math.abs(az - 2700) < 70) return 'highway';
  if (ax < 750 && az < 750) return 'centre';
  if (x > 750 && z < -750) return 'market';
  if (x < -750 && z < -750) return 'rich';
  if (x < -750 && z > 750) return 'industrial';
  return 'residential';
}

/* ============================== CITY ============================== */
// 7km x 7km. Roads har 300m (lines -3300..3300), ring road ±2700 (width 26).
// CHUNK STREAMING: tile = 300x300 (ek block). Player ke aas-paas ke tiles hi
// bante hain (radius quality par: High/Med 2 -> 5x5, Low 1 -> 3x3), door ke
// tiles unload. Har tile ka content seeded RNG se (chunk coords) — wapas aane
// par wahi sheher dobara banta hai. Colliders sirf loaded tiles + static ke.
var WORLD_EXT = 3500, SPACING = 300, RING = 2700;
var LINES = []; for (var _li = -3300; _li <= 3300; _li += SPACING) LINES.push(_li);
function roadWidthAt(line) { return Math.abs(line) === RING ? 26 : 14; }

export function createCity(THREE, scene, opts) {
  opts = opts || {};
  var models = opts.models || null;
  var onSpot = opts.onSpot || function () {};
  var chunkRadius = opts.chunkRadius == null ? 2 : opts.chunkRadius;
  var group = new THREE.Group(); scene.add(group);
  var elapsed = 0;

  /* ---- shared geometry/materials (chunk dispose sasta rakhne ke liye) ---- */
  var unitBox = new THREE.BoxGeometry(1, 1, 1);
  var unitPlane = new THREE.PlaneGeometry(1, 1);
  var matCache = {};
  function cmat(color, rough, metal) {
    var k = color + '|' + (rough || 0.9) + '|' + (metal || 0);
    if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial({ color: color, roughness: rough == null ? 0.9 : rough, metalness: metal || 0 });
    return matCache[k];
  }
  function box(w, h, d, mat, x, y, z, parent, shadow) {
    var m = new THREE.Mesh(unitBox, mat);
    m.scale.set(w, h, d); m.position.set(x, y, z);
    if (shadow !== false) { m.castShadow = true; m.receiveShadow = true; }
    (parent || group).add(m); return m;
  }
  function flat(w, l, mat, x, z, y, parent) {
    var m = new THREE.Mesh(unitPlane, mat);
    m.scale.set(w, l, 1); m.rotation.x = -Math.PI / 2;
    m.position.set(x, y, z); m.receiveShadow = true;
    (parent || group).add(m); return m;
  }

  /* ---- canvas textures: facades / hoardings / boards ---- */
  function canvasTex(w, h, draw) {
    var c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    var t = new THREE.CanvasTexture(c);
    t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  var SHOP_NAMES = ['SHARMA MOTORS', 'GUPTA AUTO', 'CAR BAZAAR', 'KHANA KHAZANA', 'MOBILE POINT',
    'RAJA SWEETS', 'NEW INDIA TYRES', 'HOTEL RAJMAHAL', 'CITY MEDICAL', 'FASHION ADDA'];
  function facadeTex(base, floors, shopName, winCol) {
    return canvasTex(256, 256, function (g, w, h) {
      g.fillStyle = base; g.fillRect(0, 0, w, h);
      var fh = h / floors;
      for (var f = 0; f < floors; f++) {
        for (var cx = 0; cx < 4; cx++) {
          var lit = ((f * 7 + cx * 13) % 5) < 2;
          g.fillStyle = lit ? '#ffe9a8' : (winCol || '#2c3e50');
          g.fillRect(18 + cx * 58, f * fh + fh * 0.25, 34, fh * 0.5);
        }
      }
      if (shopName) {
        g.fillStyle = '#12314e'; g.fillRect(0, h - 52, w, 52);
        g.fillStyle = '#ffd75e'; g.font = 'bold 24px sans-serif'; g.textAlign = 'center';
        g.fillText(shopName, w / 2, h - 20);
      }
    });
  }
  var TEX = {
    office: facadeTex('#b8c4ce', 6, null), shop: facadeTex('#d9c9a3', 3, SHOP_NAMES[2]),
    shop2: facadeTex('#c7a69a', 3, SHOP_NAMES[0]), house: facadeTex('#e3dcc8', 2, null),
    villa: facadeTex('#efe6d0', 2, null, '#3a5a74'), warehouse: facadeTex('#8d9299', 2, null, '#565d63'),
    market: facadeTex('#d4a017', 3, SHOP_NAMES[3])
  };
  function texMat(tex) {
    var k = 'tex' + tex.uuid;
    if (!matCache[k]) matCache[k] = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 });
    return matCache[k];
  }
  var roofMats = [cmat(0x8a7f6a), cmat(0x6e6e6e), cmat(0x9c8465), cmat(0x707880)];
  function building(w, h, d, x, z, tex, parent) {
    var mats = [texMat(tex), texMat(tex), roofMats[(Math.abs(x + z) | 0) % 4], roofMats[0], texMat(tex), texMat(tex)];
    var m = new THREE.Mesh(unitBox, mats);
    m.scale.set(w, h, d); m.position.set(x, h / 2, z);
    m.castShadow = true; m.receiveShadow = true;
    (parent || group).add(m); return m;
  }
  var HOARD_LINES = [
    ['CAR BAZAAR', 'Sasti Gaadiyan, Asli Daam!'], ['SHARMA MOTORS', 'Purani Gaadi? Humse Badlo!'],
    ['SPEED PETROL', '500m Aage — Tank Full Karo'], ['HOTEL RAJMAHAL', 'AC Room ₹799 se'],
    ['TYRE POINT', 'Alloy + Tyre Combo Offer'], ['DHABA No.1', 'Garam Khana, Thandi Lassi']];
  var hoardTex = HOARD_LINES.map(function (hl, i) {
    return canvasTex(512, 192, function (g, w, h) {
      g.fillStyle = ['#12314e', '#6e1423', '#14532d', '#4a2c82', '#7c2d12', '#0f4c5c'][i]; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffffff'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center';
      g.fillText(hl[0], w / 2, 78);
      g.fillStyle = '#ffd75e'; g.font = 'bold 30px sans-serif';
      g.fillText(hl[1], w / 2, 138);
    });
  });
  function boardSprite(lines, accent) { // price/info board (canvas sprite)
    var tex = canvasTex(256, 160, function (g, w, h) {
      g.fillStyle = '#10151c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = accent || '#f5a623'; g.lineWidth = 6; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = '#ffffff'; g.textAlign = 'center';
      g.font = 'bold 25px sans-serif'; g.fillText(lines[0], w / 2, 52);
      g.fillStyle = '#ffd75e'; g.font = 'bold 34px sans-serif'; g.fillText(lines[1] || '', w / 2, 102);
      g.fillStyle = '#9fb4c4'; g.font = '18px sans-serif'; g.fillText(lines[2] || '', w / 2, 134);
    });
    var sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex }));
    sp.scale.set(4.6, 2.9, 1);
    return sp;
  }

  var M = {
    groundC: cmat(0x77a356, 1), groundR: cmat(0x83a860, 1), groundRich: cmat(0x6f9e52, 1),
    groundInd: cmat(0x8b8578, 1), groundMkt: cmat(0x93a05e, 1), groundHw: cmat(0x7d9c5c, 1),
    road: cmat(0x33373d, 0.95), foot: cmat(0xb9b3a4, 1), lot: cmat(0x5c6066, 1),
    lineY: new THREE.MeshBasicMaterial({ color: 0xf5d76e }),
    lineW: new THREE.MeshBasicMaterial({ color: 0xe8e8e8 }),
    trunk: cmat(0x6e4f2a, 1), leaf: cmat(0x3f7d33, 1), leaf2: cmat(0x4c8a3a, 1),
    pole: cmat(0x555c63, 0.6, 0.5), lamp: new THREE.MeshBasicMaterial({ color: 0xffe9a8 }),
    darkBox: cmat(0x22262a, 0.5, 0.4)
  };
  var trunkG = new THREE.CylinderGeometry(0.18, 0.24, 2.2, 6);
  var leafG = new THREE.SphereGeometry(1.9, 8, 6);
  var poleG = new THREE.CylinderGeometry(0.09, 0.09, 6, 6);

  /* ---- destinations (static structures) ---- */
  var staticColliders = [];
  var destinations = [];
  function destMarker(x, z, name, kind, color) {
    var g = new THREE.Group();
    var beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 30, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 15; g.add(beam);
    var ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.4, 24),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.07; g.add(ring);
    g.position.set(x, 0, z); group.add(g);
    var d = { name: name, kind: kind, x: x, z: z, r: 16, group: g };
    destinations.push(d); return d;
  }
  destMarker(-300, -300, 'GARAGE', 'garage', 0x3498db);
  destMarker(1500, -1500, 'CAR MARKET', 'market', 0xf39c12);
  destMarker(300, 300, 'SHOWROOM', 'showroom', 0xe74c3c);
  destMarker(-1800, 1800, 'SCRAP YARD', 'scrap', 0x95a5a6);
  [[900, -900], [-900, 900], [2100, 2100], [-2100, -2100]].forEach(function (p) {
    destMarker(p[0], p[1], 'PETROL PUMP', 'petrol', 0x2ecc71);
  });
  function destByKind(kind) { return destinations.filter(function (d) { return d.kind === kind; })[0]; }

  function petrolStruct(x, z) {
    var g = new THREE.Group(); group.add(g);
    box(17, 0.3, 13, M.foot, x, 0.15, z, g);
    box(18, 0.6, 14, cmat(0xe67e22, 0.6), x, 5.4, z, g);
    [[-6, -4], [6, -4], [-6, 4], [6, 4]].forEach(function (o) {
      var pil = new THREE.Mesh(poleG, M.pole); pil.scale.set(3, 0.9, 3);
      pil.position.set(x + o[0], 2.6, z + o[1]); g.add(pil);
    });
    [-3.5, 3.5].forEach(function (o) { box(1, 1.7, 0.7, cmat(0xc0392b, 0.5), x + o, 1.0, z, g); });
    staticColliders.push({ x: x, z: z - 6.2, hw: 8.5, hd: 0.8 }, { x: x, z: z + 6.2, hw: 8.5, hd: 0.8 });
  }
  destinations.forEach(function (d) { if (d.kind === 'petrol') petrolStruct(d.x, d.z); });

  function fmtRs(n) {
    if (n >= 100000) return '₹' + (n / 100000).toFixed(n >= 1000000 ? 0 : 1).replace(/\.0$/, '') + ' Lakh';
    return '₹' + Math.round(n / 1000) + 'k';
  }
  function usedPrice(m, rng, lo, hi) {
    return Math.round(m.newPrice * (lo + rng() * (hi - lo)) / 500) * 500;
  }
  var CAR_COLS = [0xb03a2e, 0x2471a3, 0xecf0f1, 0x2c3e50, 0xf39c12, 0x27ae60, 0x8e44ad, 0xe67e22, 0x95a5a6, 0xd4ac0d, 0x641e16, 0x1a5276];

  /* ---- INVENTORY: 50 NORMAL (market) + ULTRA PREMIUM (showroom) ----
     Distinct nameplates = family base id (variant _N suffix hata kar).
     ULTRA list neeche hard-coded hai (DB ke asal premium nameplates).
     NOTE: DB me distinct ultra-premium nameplates 50 se KAM hain — count
     jo hai wahi expose hota hai, duplicates se nahi badhaya gaya.
     Poora gap analysis INTEGRATION.md me hai. */
  var ULTRA_FAMS = ['amggt', 'camaro', 'charger', 'continental', 'cybertruck', 'etrongt',
    'f40', 'ghost', 'gtr', 'humvee', 'huracan', 'm4', 'mc720', 'model3', 'models',
    'mustang', 'mx5', 'p911', 'rangerover', 'roma', 'rs6', 'rx7', 'sclass', 'series7',
    'supra', 'tarzan', 'taycan', 'urus',
    'chiron', 'jesko', 'huayra', 'nevera', 'senna', 'lt765', 'sf90', 'f812', 'gtb296',
    'revuelto', 'aventador', 'temerario', 'gt3rs', 'turbos', 'taycangt', 'r8', 'cullinan',
    'phantom', 'wraith', 'bentayga', 'flyingspur', 'g63', 'maybach', 'db11', 'corvette',
    'fordgt', 'm8', 'xm', 'i7', 'rs7', 'rsq8'];
  function famBase(id) { return String(id).replace(/_\d+$/, ''); }
  function distinctFamilies(list) {
    var seen = {}, out = [];
    (list || []).forEach(function (m) {
      var b = famBase(m.id);
      if (!seen[b]) { seen[b] = 1; out.push(m); }
    });
    return out;
  }
  var marketInventory = [], showroomInventory = [];
  if (models) {
    var fams = distinctFamilies(models);
    var rngInv = mulberry(20240);
    // SHOWROOM: saare distinct ultra-premium nameplates jo DB me asal me hain
    showroomInventory = fams.filter(function (m) { return ULTRA_FAMS.indexOf(famBase(m.id)) >= 0; })
      .map(function (m) {
        return { model: m, price: usedPrice(m, rngInv, 0.55, 0.85), sold: false, locked: !!m.locked };
      }).sort(function (a, b) { return b.price - a.price; });
    // MARKET: 50 distinct NORMAL nameplates (ultra nahi, bike nahi, locked nahi)
    var normalFams = fams.filter(function (m) {
      return ULTRA_FAMS.indexOf(famBase(m.id)) < 0 && m.seg !== 'bike' && !m.locked;
    }).sort(function (a, b) { return a.newPrice - b.newPrice; });
    var step = normalFams.length / 50;
    var picked = [];
    for (var pi = 0; pi < 50 && pi * step < normalFams.length; pi++) picked.push(normalFams[Math.floor(pi * step)]);
    marketInventory = picked.map(function (m) {
      return { model: m, price: usedPrice(m, rngInv, 0.38, 0.72), sold: false };
    });
  }

  /* ---- market lot: 50 me se 10 visible rows (rotate hoti hain) ---- */
  var market = { cars: [], zone: null, inventory: marketInventory, offset: 0 };
  var marketSlots = [];
  (function buildMarket() {
    var d = destByKind('market'); if (!d || !models) return;
    var cx = d.x + 62, cz = d.z + 62; // lot centre (SE block)
    flat(110, 84, M.lot, cx, cz, -0.03, group);
    for (var i = 0; i < 10; i++) {
      var col = Math.floor(i / 5), row = i % 5;
      var x = cx - 34 + col * 46, z = cz - 28 + row * 14;
      marketSlots.push({ x: x, z: z, vis: null, board: null, item: null });
      staticColliders.push({ x: x, z: z, hw: 2.4, hd: 1.4 });
    }
    market.zone = { x: cx - 52, z: cz, r: 15 };
    destinations.forEach(function (dd) { if (dd.kind === 'market') { dd.x = market.zone.x; dd.z = market.zone.z; dd.group.position.set(dd.x, 0, dd.z); } });
    box(110, 1.1, 0.4, M.pole, cx, 0.55, cz - 42, group); staticColliders.push({ x: cx, z: cz - 42, hw: 55, hd: 0.6 });
    box(110, 1.1, 0.4, M.pole, cx, 0.55, cz + 42, group); staticColliders.push({ x: cx, z: cz + 42, hw: 55, hd: 0.6 });
    box(0.4, 1.1, 84, M.pole, cx + 55, 0.55, cz, group); staticColliders.push({ x: cx + 55, z: cz, hw: 0.6, hd: 42 });
    layoutMarket(0);
  })();
  function layoutMarket(offset) {
    market.offset = offset || 0;
    market.cars = [];
    var rng = mulberry(777 + market.offset);
    marketSlots.forEach(function (s, i) {
      if (s.vis) { group.remove(s.vis); s.vis = null; }
      if (s.board) { group.remove(s.board); s.board = null; }
      var item = marketInventory[(market.offset + i) % Math.max(1, marketInventory.length)];
      s.item = item || null;
      if (!item) return;
      if (!item.sold) {
        s.vis = makeCarVisual(THREE, item.model, CAR_COLS[Math.floor(rng() * CAR_COLS.length)]);
        s.vis.position.set(s.x, 0, s.z); s.vis.rotation.y = Math.PI / 2; group.add(s.vis);
        s.board = boardSprite([item.model.name.split(' ').slice(0, 3).join(' '), fmtRs(item.price), item.model.fuel + ' · ' + item.model.bhp + ' bhp'], '#f39c12');
        s.board.position.set(s.x, 3.1, s.z + 3.4); group.add(s.board);
      }
      market.cars.push({ model: item.model, price: item.price, x: s.x, z: s.z, group: s.vis, sold: item.sold, item: item });
    });
  }

  /* ---- showroom: ultra premium display (5 rotating) + full inventory ---- */
  var showroomCars = [], showroomSlots = [], showroomOffset = 0;
  (function buildShowroom() {
    var d = destByKind('showroom'); if (!d || !models) return;
    var cx = d.x + 52, cz = d.z - 52; // NE block platform
    box(78, 0.5, 54, cmat(0x2e3a46, 0.4, 0.2), cx, 0.25, cz, group);
    for (var i = 0; i < 5; i++) {
      var x = cx - 28 + i * 14, z = cz;
      showroomSlots.push({ x: x, z: z, vis: null, board: null, item: null });
      staticColliders.push({ x: x, z: z, hw: 2.6, hd: 1.6 });
    }
    staticColliders.push({ x: cx, z: cz + 27.5, hw: 39, hd: 0.7 }, { x: cx, z: cz - 27.5, hw: 39, hd: 0.7 },
      { x: cx - 39.5, z: cz, hw: 0.7, hd: 27 }, { x: cx + 39.5, z: cz, hw: 0.7, hd: 27 });
    destinations.forEach(function (dd) { if (dd.kind === 'showroom') { dd.x = cx - 46; dd.z = cz; dd.r = 15; dd.group.position.set(dd.x, 0, dd.z); } });
    layoutShowroom(0);
  })();
  function layoutShowroom(offset) {
    showroomOffset = offset || 0;
    showroomCars = [];
    var rng = mulberry(4242 + showroomOffset);
    showroomSlots.forEach(function (s, i) {
      if (s.vis) { group.remove(s.vis); s.vis = null; }
      if (s.board) { group.remove(s.board); s.board = null; }
      var item = showroomInventory[(showroomOffset + i) % Math.max(1, showroomInventory.length)];
      s.item = item || null;
      if (!item) return;
      if (!item.sold) {
        s.vis = makeCarVisual(THREE, item.model, CAR_COLS[Math.floor(rng() * CAR_COLS.length)]);
        s.vis.position.set(s.x, 0.5, s.z); s.vis.rotation.y = Math.PI; group.add(s.vis);
        s.board = boardSprite([item.model.name.split(' ').slice(0, 3).join(' '), item.locked ? 'LOCKED · L5' : fmtRs(item.price), 'ULTRA PREMIUM'], '#e74c3c');
        s.board.position.set(s.x, 3.4, s.z - 4); group.add(s.board);
      }
      showroomCars.push({ model: item.model, price: item.price, x: s.x, z: s.z, group: s.vis, sold: item.sold, locked: item.locked, item: item });
    });
  }

  /* ---- garage shed + scrap yard structures ---- */
  (function buildGarage() {
    var d = destByKind('garage'); if (!d) return;
    var cx = d.x - 52, cz = d.z - 52;
    box(30, 0.3, 22, M.foot, cx, 0.15, cz, group);
    box(30, 7, 0.5, cmat(0x7f8c9b, 0.7), cx, 3.5, cz - 11, group);
    box(0.5, 7, 22, cmat(0x7f8c9b, 0.7), cx - 15, 3.5, cz, group);
    box(0.5, 7, 22, cmat(0x7f8c9b, 0.7), cx + 15, 3.5, cz, group);
    box(32, 0.5, 24, cmat(0x34495e, 0.6), cx, 7.2, cz, group);
    var board = boardSprite(['CFS GARAGE', 'Repair · Paint · Mods', ''], '#3498db');
    board.position.set(cx, 5.6, cz + 12); group.add(board);
    staticColliders.push({ x: cx, z: cz - 11, hw: 15, hd: 0.6 }, { x: cx - 15, z: cz, hw: 0.6, hd: 11 }, { x: cx + 15, z: cz, hw: 0.6, hd: 11 });
    destinations.forEach(function (dd) { if (dd.kind === 'garage') { dd.x = cx; dd.z = cz + 20; dd.r = 14; dd.group.position.set(dd.x, 0, dd.z); } });
  })();
  var scrapDeals = [];
  (function buildScrap() {
    var d = destByKind('scrap'); if (!d) return;
    var cx = d.x + 55, cz = d.z + 55;
    flat(90, 70, cmat(0x6e675a, 1), cx, cz, -0.03, group);
    var rng = mulberry(999);
    for (var i = 0; i < 7; i++) { // wreck piles / broken cars
      var x = cx - 34 + rng() * 68, z = cz - 26 + rng() * 52;
      if (models) {
        var m = models[Math.floor(rng() * models.length)];
        var vis = makeCarVisual(THREE, { glb: 'broken.glb', dims: m.dims }, 0x707070);
        vis.position.set(x, 0, z); vis.rotation.y = rng() * 6.28; group.add(vis);
      } else box(4, 1.1, 2, M.darkBox, x, 0.55, z, group);
      staticColliders.push({ x: x, z: z, hw: 2.4, hd: 1.5 });
    }
    if (models) {
      var cheap = models.filter(function (m) { return !m.locked && m.newPrice < 900000; });
      for (var j = 0; j < 3; j++) {
        var mm = cheap[Math.floor(rng() * cheap.length)];
        scrapDeals.push({ model: mm, price: usedPrice(mm, rng, 0.14, 0.3), sold: false, wreck: true });
      }
    }
    var board = boardSprite(['SCRAP YARD', 'Kabadi Deals Yahan', ''], '#95a5a6');
    board.position.set(cx, 4.4, cz - 30); group.add(board);
    destinations.forEach(function (dd) { if (dd.kind === 'scrap') { dd.x = cx - 40; dd.z = cz; dd.r = 15; dd.group.position.set(dd.x, 0, dd.z); } });
  })();

  /* ---- drag strip: x=300 road, z 560 -> 160 (400m) ---- */
  var DRAG = { x: 300, zStart: 560, zFinish: 160, laneA: 300 - 3.5, laneB: 300 + 3.5 };
  (function () {
    var stripeM = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (var sx = -5; sx <= 5; sx++) {
      var st = new THREE.Mesh(unitPlane, (sx % 2 === 0) ? stripeM : M.road);
      st.scale.set(1.3, 1.6, 1); st.rotation.x = -Math.PI / 2; st.position.set(DRAG.x + sx * 1.3, 0.03, DRAG.zStart); group.add(st);
      var fn = new THREE.Mesh(unitPlane, (sx % 2 === 0) ? M.road : stripeM);
      fn.scale.set(1.3, 1.6, 1); fn.rotation.x = -Math.PI / 2; fn.position.set(DRAG.x + sx * 1.3, 0.03, DRAG.zFinish); group.add(fn);
    }
    var gm = cmat(0x1f6fb2, 0.5, 0.3);
    [-8, 8].forEach(function (o) {
      box(0.6, 7, 0.6, gm, DRAG.x + o, 3.5, DRAG.zFinish, group);
      staticColliders.push({ x: DRAG.x + o, z: DRAG.zFinish, hw: 0.5, hd: 0.5 });
    });
    box(17, 1.4, 0.5, gm, DRAG.x, 6.8, DRAG.zFinish, group);
  })();

  /* ================= CHUNK STREAMING ================= */
  var chunks = {};       // "i,j" -> {group, colliders:[], parked:[], lights:[]}
  var activeColliders = staticColliders.slice();
  var cityObj = null;    // neeche set hota hai (rebuildColliders ke liye)

  function chunkKey(i, j) { return i + ',' + j; }
  function groundMatFor(dist) {
    return dist === 'rich' ? M.groundRich : dist === 'industrial' ? M.groundInd :
      dist === 'market' ? M.groundMkt : dist === 'highway' ? M.groundHw :
      dist === 'centre' ? M.groundC : M.groundR;
  }
  function buildChunk(i, j) {
    // tile (i,j) ka centre road-lines ke BEECH me: centre = i*300+150,
    // taaki tile ke edges (centre±150) asal road lines (multiples of 300) hon.
    var cx = i * SPACING + SPACING / 2, cz = j * SPACING + SPACING / 2;
    var g = new THREE.Group(); group.add(g);
    var cols = [], parked = [], lights = [];
    var dist = districtAt(cx, cz);
    var rng = mulberry(1234567 + i * 73856093 + j * 19349663);
    // ground tile (2m overlap seam chhupane ke liye)
    flat(SPACING + 2, SPACING + 2, groundMatFor(dist), cx, cz, -0.06, g);
    // roads: west edge (x = cx-150) + north edge (z = cz-150)
    var edges = [
      { line: cx - SPACING / 2, vert: true }, { line: cz - SPACING / 2, vert: false }
    ];
    edges.forEach(function (e) {
      if (Math.abs(e.line) > 3300) return;
      var rw = roadWidthAt(e.line);
      if (e.vert) {
        flat(rw + 3.4, SPACING + rw, M.foot, e.line, cz, -0.02, g);
        flat(rw, SPACING + rw, M.road, e.line, cz, 0.0, g);
      } else {
        flat(SPACING + rw, rw + 3.4, M.foot, cx, e.line, -0.02, g);
        flat(SPACING + rw, rw, M.road, cx, e.line, 0.0, g);
      }
      // centre dashes (intersection ke paas skip)
      for (var d = -SPACING / 2 + 16; d < SPACING / 2 - 10; d += 18) {
        if (Math.abs(d) < 14) continue;
        var dash = new THREE.Mesh(unitPlane, M.lineY);
        dash.scale.set(0.35, 6, 1); dash.rotation.x = -Math.PI / 2;
        if (e.vert) dash.position.set(e.line, 0.02, cz + d); else { dash.rotation.z = Math.PI / 2; dash.position.set(cx + d, 0.02, e.line); }
        g.add(dash);
      }
    });
    // zebra crossing NW intersection par
    var ix = cx - SPACING / 2, iz = cz - SPACING / 2;
    if (Math.abs(ix) <= 3300 && Math.abs(iz) <= 3300) {
      for (var s = 0; s < 5; s++) {
        var zb = new THREE.Mesh(unitPlane, M.lineW);
        zb.scale.set(1.1, 5.5, 1); zb.rotation.x = -Math.PI / 2;
        zb.position.set(ix - 5 + s * 2.5, 0.025, iz + roadWidthAt(ix) / 2 + 4.5); g.add(zb);
        var zb2 = new THREE.Mesh(unitPlane, M.lineW);
        zb2.scale.set(5.5, 1.1, 1); zb2.rotation.x = -Math.PI / 2;
        zb2.position.set(ix + roadWidthAt(iz) / 2 + 4.5, 0.025, iz - 5 + s * 2.5); g.add(zb2);
      }
      // traffic light pole (NW corner)
      var lg = new THREE.Group();
      var pole = new THREE.Mesh(poleG, M.darkBox); pole.scale.set(1.3, 0.92, 1.3); pole.position.y = 2.7; lg.add(pole);
      var lb = new THREE.Mesh(unitBox, M.darkBox); lb.scale.set(0.55, 1.5, 0.4); lb.position.y = 5.6; lg.add(lb);
      var lamps = {};
      [['red', 6.05], ['yellow', 5.6], ['green', 5.15]].forEach(function (Lp) {
        var lm = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), new THREE.MeshBasicMaterial({ color: 0x333333 }));
        lm.position.set(0, Lp[1], 0.22); lg.add(lm); lamps[Lp[0]] = lm;
      });
      lg.position.set(ix + roadWidthAt(ix) / 2 + 1.6, 0, iz + roadWidthAt(iz) / 2 + 1.6);
      g.add(lg);
      lights.push({ x: ix, z: iz, lamps: lamps });
    }
    // buildings — interior area (roads se hatkar)
    var inset = 16;
    var x0 = cx - SPACING / 2 + inset, x1 = cx + SPACING / 2 - inset;
    var z0 = cz - SPACING / 2 + inset, z1 = cz + SPACING / 2 - inset;
    var nB = dist === 'highway' ? (rng() < 0.4 ? 1 : 0) :
      dist === 'centre' ? 4 : dist === 'market' ? 4 : dist === 'rich' ? 3 : dist === 'industrial' ? 2 : 4;
    for (var b = 0; b < nB; b++) {
      var w, h, dpt, tex;
      if (dist === 'centre') { w = 26 + rng() * 26; dpt = 26 + rng() * 26; h = 20 + rng() * 36; tex = rng() < 0.5 ? TEX.office : TEX.shop; }
      else if (dist === 'market') { w = 22 + rng() * 24; dpt = 20 + rng() * 22; h = 10 + rng() * 16; tex = rng() < 0.6 ? TEX.market : TEX.shop2; }
      else if (dist === 'rich') { w = 24 + rng() * 18; dpt = 20 + rng() * 16; h = 7 + rng() * 5; tex = TEX.villa; }
      else if (dist === 'industrial') { w = 40 + rng() * 30; dpt = 30 + rng() * 24; h = 8 + rng() * 6; tex = TEX.warehouse; }
      else if (dist === 'highway') { w = 30 + rng() * 20; dpt = 24 + rng() * 16; h = 9 + rng() * 8; tex = TEX.warehouse; }
      else { w = 18 + rng() * 18; dpt = 16 + rng() * 16; h = 7 + rng() * 10; tex = rng() < 0.5 ? TEX.house : TEX.shop2; }
      var bx = x0 + w / 2 + rng() * Math.max(1, (x1 - x0) - w);
      var bz = z0 + dpt / 2 + rng() * Math.max(1, (z1 - z0) - dpt);
      // destination lots wale blocks khaali rakho
      var nearLot = destinations.some(function (dd) { return Math.abs(bx - dd.x) < 95 && Math.abs(bz - dd.z) < 95; });
      if (nearLot) continue;
      building(w, h, dpt, bx, bz, tex, g);
      cols.push({ x: bx, z: bz, hw: w / 2 + 0.4, hd: dpt / 2 + 0.4 });
    }
    // trees + street lights + props footpath par
    var nT = dist === 'rich' ? 7 : dist === 'industrial' ? 2 : 5;
    for (var t = 0; t < nT; t++) {
      var side = rng() < 0.5;
      var tx = side ? ix + 9.5 : x0 + rng() * (x1 - x0);
      var tz = side ? z0 + rng() * (z1 - z0) : iz + 9.5;
      var tg = new THREE.Group();
      var tr = new THREE.Mesh(trunkG, M.trunk); tr.position.y = 1.1; tg.add(tr);
      var lf = new THREE.Mesh(leafG, rng() < 0.5 ? M.leaf : M.leaf2); lf.position.y = 3.4; lf.castShadow = true; tg.add(lf);
      tg.position.set(tx, 0, tz); g.add(tg);
      if (t % 2 === 0) { // street light
        var pl = new THREE.Mesh(poleG, M.pole); pl.position.set(tx + 1.5, 3, tz + 1.5); g.add(pl);
        var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 6), M.lamp);
        lamp.position.set(tx + 1.5, 6.05, tz + 1.5); g.add(lamp);
      }
      if (t === 0 && rng() < 0.6) { // bench + dustbin
        box(1.9, 0.12, 0.55, M.trunk, tx + 2.5, 0.5, tz, g, false);
        box(1.9, 0.45, 0.12, M.trunk, tx + 2.5, 0.75, tz - 0.3, g, false);
        var bin = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 8), cmat(0x1e8449, 0.7));
        bin.position.set(tx + 4, 0.4, tz); g.add(bin);
      }
    }
    // bus stop kabhi-kabhi centre/market/residential me
    if ((dist === 'centre' || dist === 'market' || dist === 'residential') && rng() < 0.3) {
      var bsx = ix + 10.5, bsz = iz + 26;
      box(0.18, 2.6, 0.18, M.pole, bsx, 1.3, bsz, g, false); box(0.18, 2.6, 0.18, M.pole, bsx + 4.4, 1.3, bsz, g, false);
      box(5.2, 0.15, 1.6, cmat(0x2471a3, 0.6), bsx + 2.2, 2.6, bsz, g, false);
      box(4.4, 0.1, 0.5, M.trunk, bsx + 2.2, 0.55, bsz, g, false);
      var bb = boardSprite(['BUS STOP', 'City Bus · Route 7', ''], '#2471a3');
      bb.scale.set(2.6, 1.6, 1); bb.position.set(bsx + 2.2, 3.6, bsz); g.add(bb);
    }
    // hoarding (market/centre/highway me zyada)
    if (rng() < (dist === 'market' || dist === 'highway' ? 0.55 : dist === 'centre' ? 0.4 : 0.15)) {
      var hx = cx + (rng() - 0.5) * 120, hz = cz - SPACING / 2 + 13;
      box(0.3, 7, 0.3, M.pole, hx - 3.4, 3.5, hz, g, false); box(0.3, 7, 0.3, M.pole, hx + 3.4, 3.5, hz, g, false);
      var hp = new THREE.Mesh(new THREE.PlaneGeometry(11, 4.1),
        new THREE.MeshStandardMaterial({ map: hoardTex[Math.floor(rng() * hoardTex.length)], side: THREE.DoubleSide, roughness: 0.8 }));
      hp.position.set(hx, 8.4, hz); g.add(hp);
      cols.push({ x: hx, z: hz, hw: 3.8, hd: 0.5 });
    }
    // parked cars (sadak kinare) — models DB se, district ke hisaab se
    if (models) {
      var nP = dist === 'market' ? 3 : dist === 'rich' ? 2 : dist === 'centre' ? 2 : dist === 'industrial' ? 1 : (rng() < 0.7 ? 1 : 0);
      for (var p = 0; p < nP; p++) {
        var cand = models;
        if (dist === 'rich') { var pr = models.filter(function (m) { return m.premOnly || m.newPrice > 1500000; }); if (pr.length) cand = pr; }
        var m = cand[Math.floor(rng() * cand.length)];
        var vert = rng() < 0.5;
        var px, pz, rot;
        if (vert) { px = ix + roadWidthAt(ix) / 2 - 1.6; pz = cz + (rng() - 0.5) * 190; rot = 0; }
        else { pz = iz + roadWidthAt(iz) / 2 - 1.6; px = cx + (rng() - 0.5) * 190; rot = Math.PI / 2; }
        var vis = makeCarVisual(THREE, m, CAR_COLS[Math.floor(rng() * CAR_COLS.length)]);
        vis.position.set(px, 0, pz); vis.rotation.y = rot; g.add(vis);
        parked.push({ x: px, z: pz, name: m.name, spotted: false });
        cols.push({ x: px, z: pz, hw: 1.6, hd: 2.6 });
      }
    }
    var rec = { group: g, colliders: cols, parked: parked, lights: lights, ci: i, cj: j };
    chunks[chunkKey(i, j)] = rec;
    return rec;
  }
  function unloadChunk(key) {
    var rec = chunks[key]; if (!rec) return;
    group.remove(rec.group);
    delete chunks[key];
  }
  function rebuildColliders() {
    activeColliders = staticColliders.slice();
    Object.keys(chunks).forEach(function (k) {
      var c = chunks[k].colliders;
      for (var n = 0; n < c.length; n++) activeColliders.push(c[n]);
    });
    if (cityObj) cityObj.colliders = activeColliders;
  }
  var lastChunkCX = 1e9, lastChunkCZ = 1e9, streamTimer = 0;
  function streamChunks(px, pz, force) {
    var ci = Math.floor(px / SPACING), cj = Math.floor(pz / SPACING);
    if (!force && ci === lastChunkCX && cj === lastChunkCZ) return;
    lastChunkCX = ci; lastChunkCZ = cj;
    var want = {};
    for (var i = ci - chunkRadius; i <= ci + chunkRadius; i++)
      for (var j = cj - chunkRadius; j <= cj + chunkRadius; j++) {
        if (i < -12 || i > 11 || j < -12 || j > 11) continue;
        want[chunkKey(i, j)] = [i, j];
      }
    Object.keys(chunks).forEach(function (k) { if (!want[k]) unloadChunk(k); });
    Object.keys(want).forEach(function (k) { if (!chunks[k]) buildChunk(want[k][0], want[k][1]); });
    rebuildColliders();
  }

  /* ---- traffic light state (analytic — poori 7km par kaam karta hai) ---- */
  function lightPhase(x, z) {
    var ix = clamp(Math.round(x / SPACING) * SPACING, -3300, 3300);
    var iz = clamp(Math.round(z / SPACING) * SPACING, -3300, 3300);
    return (Math.abs(ix + iz) / SPACING) % 3;
  }
  function lightStateRaw(x, z) {
    var cyc = (elapsed + lightPhase(x, z) * 11) % 34;
    if (cyc < 14) return 'NS'; if (cyc < 17) return 'Y'; if (cyc < 31) return 'EW'; return 'Y';
  }
  function updateChunkLights() {
    Object.keys(chunks).forEach(function (k) {
      chunks[k].lights.forEach(function (tl) {
        var st = lightStateRaw(tl.x, tl.z);
        tl.lamps.red.material.color.setHex(st === 'EW' ? 0xff3b30 : 0x3a1512);
        tl.lamps.yellow.material.color.setHex(st === 'Y' ? 0xffcc00 : 0x33301a);
        tl.lamps.green.material.color.setHex(st === 'NS' ? 0x2ecc71 : 0x14301f);
      });
    });
  }
  // spotted check: loaded chunks ke parked cars paas aane par
  function checkSpotted(px, pz) {
    Object.keys(chunks).forEach(function (k) {
      chunks[k].parked.forEach(function (pk) {
        if (!pk.spotted && Math.abs(pk.x - px) < 55 && Math.abs(pk.z - pz) < 55) { pk.spotted = true; onSpot(pk.name); }
      });
    });
    market.cars.forEach(function (mc) { if (!mc._sp && Math.abs(mc.x - px) < 60 && Math.abs(mc.z - pz) < 60) { mc._sp = true; onSpot(mc.model.name); } });
    showroomCars.forEach(function (mc) { if (!mc._sp && Math.abs(mc.x - px) < 60 && Math.abs(mc.z - pz) < 60) { mc._sp = true; onSpot(mc.model.name); } });
  }

  streamChunks(-300, -300, true);
  cityObj = {
    group: group, colliders: activeColliders, destinations: destinations,
    drag: DRAG, market: market, scrapDeals: scrapDeals,
    get showroomCars() { return showroomCars; },
    marketInventory: marketInventory, showroomInventory: showroomInventory,
    rotateMarket: function () { layoutMarket((market.offset + 10) % Math.max(1, marketInventory.length)); return market.offset; },
    rotateShowroom: function () { layoutShowroom((showroomOffset + 5) % Math.max(1, showroomInventory.length)); return showroomOffset; },
    refreshLots: function () { layoutMarket(market.offset); layoutShowroom(showroomOffset); },
    districtAt: districtAt,
    roads: { lines: LINES, width: 14, spacing: SPACING, extent: WORLD_EXT, ring: RING, ringWidth: 26 },
    chunksLoaded: function () { return Object.keys(chunks).length; },
    chunkKeys: function () { return Object.keys(chunks); },
    lightStateAt: function (x, z, dirIsNS) {
      var st = lightStateRaw(x, z);
      return dirIsNS ? (st === 'NS' ? 'GO' : (st === 'Y' ? 'SLOW' : 'STOP'))
                     : (st === 'EW' ? 'GO' : (st === 'Y' ? 'SLOW' : 'STOP'));
    },
    update: function (dt, playerPos) {
      elapsed += dt;
      if (playerPos) {
        streamTimer -= dt;
        if (streamTimer <= 0) { streamChunks(playerPos.x, playerPos.z, false); streamTimer = 0.25; }
        checkSpotted(playerPos.x, playerPos.z);
      }
      updateChunkLights();
    }
  };
  return cityObj;
}


/* ====================== DRIVABLE CAR + PHYSICS ====================== */
// CFS-style arcade physics (v1 se same, tune wahi): gear-curve acceleration,
// speed par tight steering, handbrake drift, body roll/pitch, collision damage.
export function createDrivableCar(THREE, modelGroup, specs) {
  specs = specs || {};
  var S = {
    weight: specs.weight || 1200, bhp: specs.bhp || 110,
    topSpeed: specs.topSpeed || 165, drivetrain: specs.drivetrain || 'FWD',
    brake: specs.brake || 1, length: specs.length || 4.2, width: specs.width || 1.8
  };
  var group = new THREE.Group();
  var body = new THREE.Group();
  group.add(body); body.add(modelGroup);
  var wheels = [];
  modelGroup.traverse(function (o) { if (o.isMesh && /wheel|tyre|tire/i.test(o.name || '')) wheels.push(o); });
  var fl = null, fr = null, rl = null, rr = null;
  if (wheels.length) {
    var wp = wheels.map(function (w) {
      var p = new THREE.Vector3(); w.getWorldPosition(p);
      return { m: w, p: modelGroup.worldToLocal(p.clone()) };
    });
    var zs = wp.map(function (w) { return w.p.z; });
    var zMin = Math.min.apply(null, zs), zMax = Math.max.apply(null, zs);
    wp.forEach(function (w) {
      var front = Math.abs(w.p.z - zMin) < Math.abs(w.p.z - zMax);
      if (front && w.p.x < 0) fl = w.m; else if (front) fr = w.m;
      else if (w.p.x < 0) rl = w.m; else rr = w.m;
    });
  }
  var car = {
    group: group, body: body, model: modelGroup, specs: S,
    wheels: { fl: fl, fr: fr, rl: rl, rr: rr, all: wheels },
    heading: 0, speed: 0, latVel: 0, yawRate: 0,
    steerVis: 0, wheelSpin: 0, roll: 0, pitch: 0,
    fuel: 1, condition: { engine: 100, brakes: 100 },
    damageTotal: 0, onDamage: null, drifting: false, smokeLevel: 0,
    setCondition: function (c) { if (c) { if (c.engine != null) this.condition.engine = c.engine; if (c.brakes != null) this.condition.brakes = c.brakes; } },
    getSpeedKmh: function () { return Math.abs(this.speed) * 3.6; },
    reset: function (x, z, heading) {
      this.group.position.set(x, 0, z); this.heading = heading || 0;
      this.speed = 0; this.latVel = 0; this.yawRate = 0; this.damageTotal = 0;
    }
  };
  return car;
}

export function stepVehicle(THREE, car, input, dt, world) {
  dt = Math.min(dt, 0.05);
  var S = car.specs;
  var engC = car.condition.engine / 100;
  var brkC = 0.35 + 0.65 * (car.condition.brakes / 100);
  var power = S.bhp * (0.35 + 0.65 * engC);
  var topMs = (S.topSpeed * (0.45 + 0.55 * engC)) / 3.6;
  var mass = S.weight;
  var accel = 0;
  var gearCurve = 1 / (1 + Math.abs(car.speed) / (topMs * 0.55));
  if (input.throttle > 0 && car.fuel > 0) {
    accel += (power * 95 / mass) * 3.1 * gearCurve * input.throttle;
    car.fuel = Math.max(0, car.fuel - dt * 0.004 * (0.4 + input.throttle));
  }
  if (input.brake > 0) {
    if (car.speed > 0.6) accel -= 9.5 * S.brake * brkC * input.brake;
    else accel -= 3.2 * input.brake;
  }
  accel -= car.speed * 0.28 + Math.sign(car.speed) * Math.min(Math.abs(car.speed), 0.35);
  car.speed += accel * dt;
  var revTop = -8;
  if (car.speed > topMs) car.speed = topMs + (car.speed - topMs) * 0.9;
  if (car.speed < revTop) car.speed = revTop;
  if (Math.abs(car.speed) < 0.04 && !input.throttle && !input.brake) car.speed = 0;

  var spd = Math.abs(car.speed);
  var steerMax = 0.62 / (1 + spd * 0.055);
  var steerTarget = -input.steer * steerMax * Math.sign(car.speed >= 0 ? 1 : -1);
  car.steerVis += (steerTarget - car.steerVis) * Math.min(1, dt * 8);
  var gripLat = input.handbrake ? 2.1 : 7.5;
  var yawTarget = (car.speed / 2.7) * Math.tan(car.steerVis) * (input.handbrake ? 1.25 : 1);
  car.yawRate += (yawTarget - car.yawRate) * Math.min(1, dt * (input.handbrake ? 5 : 7));
  car.heading += car.yawRate * dt;

  var latAccel = -car.yawRate * car.speed * 0.42;
  car.latVel += latAccel * dt * (input.handbrake ? 1.6 : 1);
  car.latVel -= car.latVel * Math.min(1, gripLat * dt * (spd > 0.5 ? 1 : 3));
  car.drifting = Math.abs(car.latVel) > 2.2 && spd > 6;

  var drivenSlip = (input.throttle > 0.6 && spd < 4) || car.drifting;
  car.smokeLevel = car.drifting || drivenSlip ? Math.min(1, (car.smokeLevel || 0) + dt * 3)
    : Math.max(0, (car.smokeLevel || 0) - dt * 2.5);
  if (engC < 0.45 && input.throttle > 0.3) car.smokeLevel = Math.max(car.smokeLevel, 0.45);

  var fx = -Math.sin(car.heading), fz = -Math.cos(car.heading);
  var rx = Math.cos(car.heading), rz = -Math.sin(car.heading);
  var vx = fx * car.speed + rx * car.latVel;
  var vz = fz * car.speed + rz * car.latVel;
  var nx = car.group.position.x + vx * dt;
  var nz = car.group.position.z + vz * dt;

  var R = S.length * 0.32;
  var hit = false, hitSpeed = Math.abs(car.speed);
  if (world) {
    var B = world.bounds || 3460;
    if (Math.abs(nx) > B || Math.abs(nz) > B) hit = true;
    nx = Math.max(-B, Math.min(B, nx)); nz = Math.max(-B, Math.min(B, nz));
    if (world.colliders) for (var i = 0; i < world.colliders.length; i++) {
      var c = world.colliders[i];
      var dx = nx - c.x, dz = nz - c.z;
      var px = c.hw + R - Math.abs(dx), pz = c.hd + R - Math.abs(dz);
      if (px > 0 && pz > 0) {
        hit = true;
        if (px < pz) nx = c.x + (dx > 0 ? c.hw + R : -c.hw - R);
        else nz = c.z + (dz > 0 ? c.hd + R : -c.hd - R);
      }
    }
    if (world.traffic) for (var j = 0; j < world.traffic.length; j++) {
      var t = world.traffic[j]; if (t === car) continue;
      var tp = t.group ? t.group.position : t;
      var ddx = nx - tp.x, ddz = nz - tp.z;
      var rr2 = (t.radius || 2.2) + R;
      var d2 = ddx * ddx + ddz * ddz;
      if (d2 < rr2 * rr2 && d2 > 0.001) {
        hit = true; var d = Math.sqrt(d2);
        nx = tp.x + ddx / d * rr2; nz = tp.z + ddz / d * rr2;
      }
    }
    // pedestrians: halki takkar = sirf slow (koi violence nahi — NPC side ho jata hai)
    if (world.pedestrians) for (var q = 0; q < world.pedestrians.length; q++) {
      var pp = world.pedestrians[q];
      var pdx = nx - pp.x, pdz = nz - pp.z;
      if (pdx * pdx + pdz * pdz < 1.44) { car.speed *= 0.55; }
    }
  }
  if (hit) {
    if (hitSpeed > 3) {
      var dmg = Math.min(18, (hitSpeed - 2.5) * 1.1);
      car.damageTotal += dmg;
      if (car.onDamage) car.onDamage(dmg, hitSpeed * 3.6);
    }
    car.speed *= -0.22; car.latVel *= 0.3;
  }
  car.group.position.x = nx; car.group.position.z = nz;
  car.group.rotation.y = car.heading;

  var rollT = clamp(car.yawRate * car.speed * 0.012, -0.09, 0.09);
  var pitchT = clamp(-accel * 0.006, -0.05, 0.06);
  car.roll += (rollT - car.roll) * Math.min(1, dt * 6);
  car.pitch += (pitchT - car.pitch) * Math.min(1, dt * 6);
  car.body.rotation.z = car.roll;
  car.body.rotation.x = car.pitch;
  car.body.rotation.y = clamp(-car.latVel * 0.03, -0.3, 0.3);

  car.wheelSpin += (car.speed / 0.33) * dt;
  var spin = car.wheelSpin, steer = car.steerVis;
  [car.wheels.fl, car.wheels.fr].forEach(function (w) { if (w) w.rotation.y = steer; });
  car.wheels.all.forEach(function (w) { w.rotation.x = spin; });
  return car;
}

/* ========================= TRAFFIC (AI) v2 ========================= */
// Grid drivers: lane follow, red-light stop, player-avoid. Cars player ke
// aas-paas hi rehte hain (door wale paas respawn). Har car ek DB model hai —
// visual GLB clone (shell ready ho to) warna box. onSpot(name) jab car
// player ke 160m ke andar aaye (throttled).
export function createTraffic(THREE, scene, city, opts) {
  opts = opts || {};
  var count = opts.count || 9;
  var models = opts.models || null;
  var onSpot = opts.onSpot || function () {};
  var lines = city.roads.lines;
  var cars = [];
  var cols = [0xc0392b, 0x2471a3, 0xf1c40f, 0xecf0f1, 0x27ae60, 0x8e44ad, 0xe67e22, 0x95a5a6];
  function laneOff(line) { return Math.abs(line) === city.roads.ring ? 6.5 : city.roads.width / 4; }
  function pickModel() {
    if (!models || !models.length) return null;
    var m = models[Math.floor(Math.random() * models.length)];
    if (m.premOnly && Math.random() < 0.8) m = models[Math.floor(Math.random() * models.length)];
    return m;
  }
  function buildVisual(c) {
    if (c.group) scene.remove(c.group);
    c.model = pickModel();
    c.group = makeCarVisual(THREE, c.model, cols[Math.floor(Math.random() * cols.length)]);
    c.group.traverse(function (o) { if (o.isMesh) o.castShadow = true; });
    scene.add(c.group);
    place(c);
  }
  function place(c) {
    var off = laneOff(c.line);
    if (c.horiz) {
      c.group.position.set(c.along, 0, c.line + (c.dir > 0 ? -off : off));
      c.heading = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2;
    } else {
      c.group.position.set(c.line + (c.dir > 0 ? off : -off), 0, c.along);
      c.heading = c.dir > 0 ? Math.PI : 0;
    }
    c.group.rotation.y = c.heading;
  }
  function spawnNear(c, playerPos) {
    c.horiz = Math.random() < 0.5;
    // player ke aas-paas ki road line chuno
    var anchor = c.horiz ? (playerPos ? playerPos.z : 0) : (playerPos ? playerPos.x : 0);
    var best = lines[0], bd = 1e18;
    lines.forEach(function (L) { var d = Math.abs(L - anchor); if (d < bd) { bd = d; best = L; } });
    c.line = best;
    var base = c.horiz ? (playerPos ? playerPos.x : 0) : (playerPos ? playerPos.z : 0);
    c.along = clamp(base + (Math.random() < 0.5 ? -1 : 1) * (180 + Math.random() * 320), -3350, 3350);
    c.dir = Math.random() < 0.5 ? 1 : -1;
    c.speed = 0;
    c.cruise = (Math.abs(c.line) === city.roads.ring ? 17 : 9) + Math.random() * 5;
    buildVisual(c);
  }
  for (var i = 0; i < count; i++) {
    var c0 = { group: null, radius: 2.4, horiz: false, line: 0, along: 0, dir: 1, speed: 0, cruise: 10, heading: 0, model: null, spotT: 0 };
    cars.push(c0); spawnNear(c0, null);
  }
  function update(dt, playerPos) {
    cars.forEach(function (c) {
      var target = c.cruise;
      var ahead = c.along + c.dir * 20;
      for (var li = 0; li < lines.length; li++) {
        var L = lines[li];
        if ((c.dir > 0 && c.along < L && ahead >= L) || (c.dir < 0 && c.along > L && ahead <= L)) {
          var px = c.horiz ? L : c.line, pz = c.horiz ? c.line : L;
          var st = city.lightStateAt(px, pz, !c.horiz);
          if (st === 'STOP') target = 0; else if (st === 'SLOW') target = Math.min(target, 3);
          break;
        }
      }
      if (playerPos) {
        var dx = playerPos.x - c.group.position.x, dz = playerPos.z - c.group.position.z;
        var distP = Math.hypot(dx, dz);
        if (distP > 850) { spawnNear(c, playerPos); return; }
        c.spotT -= dt;
        if (distP < 160 && c.spotT <= 0 && c.model) { onSpot(c.model.name); c.spotT = 6; }
        var fwdX = c.horiz ? c.dir : 0, fwdZ = c.horiz ? 0 : c.dir;
        var aheadD = dx * fwdX + dz * fwdZ, sideD = Math.abs(dx * fwdZ - dz * fwdX);
        if (aheadD > 0 && aheadD < 12 && sideD < 2.6) target = aheadD < 6.5 ? 0 : Math.min(target, 2.5);
      }
      c.speed += (target - c.speed) * Math.min(1, dt * (target < c.speed ? 3.2 : 1.1));
      c.along += c.dir * c.speed * dt;
      if (c.along > 3380 || c.along < -3380) { if (playerPos) { spawnNear(c, playerPos); return; } c.along = clamp(c.along, -3380, 3380); c.dir = -c.dir; }
      for (var k = 0; k < lines.length; k++) {
        if (Math.abs(c.along - lines[k]) < Math.abs(c.speed * dt) + 0.01 && c.speed > 1 && Math.random() < 0.012) {
          var nl = lines[k];
          c.along = c.line; c.line = nl; c.horiz = !c.horiz;
          if (Math.random() < 0.5) c.dir = -c.dir;
          c.cruise = (Math.abs(c.line) === city.roads.ring ? 17 : 9) + Math.random() * 5;
          break;
        }
      }
      place(c);
    });
  }
  return {
    cars: cars, update: update,
    refreshVisuals: function () { cars.forEach(buildVisual); } // shells load hone ke baad GLB swap
  };
}

/* ========================= NPC PEDESTRIANS ========================= */
// Halke low-poly log: footpath par chalte hain, gaadi paas aaye to ruk/side
// ho jate hain. Pool player ke aas-paas respawn hota hai. Kuch log market/
// showroom/garage ke bahar khade (standers). Koi violence mechanic nahi.
var SHIRTS = [0xe74c3c, 0x3498db, 0xf1c40f, 0x2ecc71, 0xe67e22, 0x9b59b6, 0xecf0f1, 0x1abc9c, 0xfd79a8, 0x95a5a6];
var SKINS = [0x8d5524, 0xa0663a, 0xc68642, 0x6b4423, 0xe0ac69];
export function createPedestrians(THREE, scene, city, opts) {
  opts = opts || {};
  var count = opts.count || 24;
  var group = new THREE.Group(); scene.add(group);
  var rng = mulberry(31337);
  function makePerson() {
    var g = new THREE.Group();
    var skin = new THREE.MeshStandardMaterial({ color: SKINS[Math.floor(rng() * SKINS.length)], roughness: 0.8 });
    var shirt = new THREE.MeshStandardMaterial({ color: SHIRTS[Math.floor(rng() * SHIRTS.length)], roughness: 0.9 });
    var pant = new THREE.MeshStandardMaterial({ color: [0x2c3e50, 0x34495e, 0x5d4037, 0x1a1a2e][Math.floor(rng() * 4)], roughness: 0.95 });
    function limb(mat, w, h, d, px, py) {
      var pivot = new THREE.Group(); pivot.position.set(px, py, 0);
      var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.y = -h / 2; m.castShadow = true; pivot.add(m); g.add(pivot); return pivot;
    }
    var legL = limb(pant, 0.15, 0.82, 0.17, -0.11, 0.84);
    var legR = limb(pant, 0.15, 0.82, 0.17, 0.11, 0.84);
    var torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.26), shirt);
    torso.position.y = 1.16; torso.castShadow = true; g.add(torso);
    var armL = limb(shirt, 0.11, 0.58, 0.13, -0.3, 1.44);
    var armR = limb(shirt, 0.11, 0.58, 0.13, 0.3, 1.44);
    var head = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.27, 0.24), skin);
    head.position.y = 1.66; head.castShadow = true; g.add(head);
    return { g: g, legL: legL, legR: legR, armL: armL, armR: armR };
  }
  var FOOT = 9.2; // footpath offset road centre se
  function cornerPoint(ix, iz, sx, sz) { return { x: ix + sx * FOOT, z: iz + sz * FOOT }; }
  function nearestInter(v) { return clamp(Math.round(v / SPACING) * SPACING, -3300, 3300); }
  var people = [];
  function placeRoamer(p, playerPos) {
    var cx = playerPos ? playerPos.x : 0, cz = playerPos ? playerPos.z : 0;
    var ix = nearestInter(cx + (rng() - 0.5) * 420), iz = nearestInter(cz + (rng() - 0.5) * 420);
    p.sx = rng() < 0.5 ? 1 : -1; p.sz = rng() < 0.5 ? 1 : -1;
    var start = cornerPoint(ix, iz, p.sx, p.sz);
    p.g.position.set(start.x, 0, start.z);
    pickNext(p, ix, iz);
    p.speed = 0.8 + rng() * 0.7; p.phase = rng() * 6.28; p.mode = 'walk'; p.aside = 0;
  }
  function pickNext(p, ix, iz) {
    var dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    var d = dirs[Math.floor(rng() * 4)];
    var nx = clamp(ix + d[0] * SPACING, -3300, 3300), nz = clamp(iz + d[1] * SPACING, -3300, 3300);
    p.target = cornerPoint(nx, nz, p.sx, p.sz);
    p.tIx = nx; p.tIz = nz;
  }
  for (var i = 0; i < count; i++) {
    var per = makePerson(); group.add(per.g);
    var p = { g: per.g, parts: per, mode: 'walk', speed: 1, phase: 0, target: null, sx: 1, sz: 1, tIx: 0, tIz: 0, aside: 0, stand: false };
    people.push(p); placeRoamer(p, null);
  }
  // standers: destinations ke bahar khade log
  var standSpots = [];
  city.destinations.forEach(function (d) {
    if (d.kind === 'market' || d.kind === 'showroom') { standSpots.push([d.x + 6, d.z + 4], [d.x - 5, d.z + 6]); }
    if (d.kind === 'garage' || d.kind === 'scrap') { standSpots.push([d.x + 5, d.z - 3]); }
  });
  standSpots.slice(0, 6).forEach(function (s) {
    var per2 = makePerson(); per2.g.position.set(s[0], 0, s[1]);
    per2.g.rotation.y = rng() * 6.28; group.add(per2.g);
    people.push({ g: per2.g, parts: per2, mode: 'stand', speed: 0, phase: rng() * 6.28, target: null, stand: true, aside: 0 });
  });
  var list = people.map(function (p) { return { get x() { return p.g.position.x; }, get z() { return p.g.position.z; }, ref: p }; });
  function update(dt, playerPos, playerSpeed) {
    people.forEach(function (p) {
      if (p.stand) { // idle sway
        p.phase += dt * 1.4;
        p.parts.armL.rotation.x = Math.sin(p.phase) * 0.06;
        p.parts.armR.rotation.x = -Math.sin(p.phase) * 0.06;
        return;
      }
      var pos = p.g.position;
      var dxp = playerPos ? pos.x - playerPos.x : 999, dzp = playerPos ? pos.z - playerPos.z : 999;
      var distP = Math.hypot(dxp, dzp);
      if (distP > 360) { placeRoamer(p, playerPos); return; }
      // gaadi paas -> ruk + side
      var wantAside = 0, stop = false;
      if (playerPos && distP < 9 && Math.abs(playerSpeed || 0) > 0.5) {
        stop = true;
        wantAside = (dxp === 0 && dzp === 0) ? 1.6 : 1.6;
        // car se door ki taraf lateral shift (target se ulta nahi, simple: player se away)
        p.asideX = dxp / (distP || 1) * wantAside; p.asideZ = dzp / (distP || 1) * wantAside;
      }
      p.aside += ((stop ? 1 : 0) - p.aside) * Math.min(1, dt * 5);
      if (!p.target) pickNext(p, nearestInter(pos.x), nearestInter(pos.z));
      var tx = p.target.x + (p.asideX || 0) * p.aside, tz = p.target.z + (p.asideZ || 0) * p.aside;
      var dx = tx - pos.x, dz = tz - pos.z;
      var dist = Math.hypot(dx, dz);
      var sp = stop ? 0 : p.speed;
      if (dist < 1.2 && !stop) { pickNext(p, p.tIx, p.tIz); }
      else if (sp > 0) {
        pos.x += dx / dist * sp * dt; pos.z += dz / dist * sp * dt;
        p.g.rotation.y = Math.atan2(dx, dz);
        p.phase += dt * sp * 3.6;
      }
      var sw = Math.sin(p.phase) * (sp > 0 ? 0.55 : 0);
      p.parts.legL.rotation.x = sw; p.parts.legR.rotation.x = -sw;
      p.parts.armL.rotation.x = -sw * 0.7; p.parts.armR.rotation.x = sw * 0.7;
    });
  }
  return {
    group: group, update: update, list: list,
    count: function () { return people.length; },
    positions: function () { return people.map(function (p) { return { x: p.g.position.x, z: p.g.position.z }; }); }
  };
}

/* ========================= CONTROLS v2 ========================= */
// Touch buttons + STEERING WHEEL (drag-rotate, spring centre) + keyboard.
// opts.steering: 'wheel' | 'buttons' | 'both' (page CSS mode ke hisaab se
// dikhata/chhupata hai; dono hamesha active rehte hain taaki switch turant ho).
// Returns { input, destroy, wheel, setSteerSource } — input live mutate hota hai.
export function DriveControls(container, opts) {
  opts = opts || {};
  var input = { steer: 0, throttle: 0, brake: 0, handbrake: false };
  var keys = {}, btns = {};
  function mkBtn(cls, label, on, off) {
    var b = document.createElement('button');
    b.className = 'dc-btn ' + cls; b.textContent = label; b.type = 'button';
    var start = function (e) { e.preventDefault(); b.classList.add('on'); on(); };
    var end = function (e) { e.preventDefault(); b.classList.remove('on'); if (off) off(); };
    b.addEventListener('pointerdown', start);
    b.addEventListener('pointerup', end); b.addEventListener('pointerleave', end);
    b.addEventListener('pointercancel', end);
    container.appendChild(b); return b;
  }
  var steerL = 0, steerR = 0;
  function btnSteer() { return steerR - steerL; }
  btns.left = mkBtn('dc-left', '◀', function () { steerL = 1; }, function () { steerL = 0; });
  btns.right = mkBtn('dc-right', '▶', function () { steerR = 1; }, function () { steerR = 0; });
  btns.gas = mkBtn('dc-gas', 'RACE', function () { input.throttle = 1; }, function () { if (!keys.ArrowUp && !keys.KeyW) input.throttle = 0; });
  btns.brk = mkBtn('dc-brk', 'BRAKE', function () { input.brake = 1; }, function () { if (!keys.ArrowDown && !keys.KeyS) input.brake = 0; });
  btns.hb = mkBtn('dc-hb', 'DRIFT', function () { input.handbrake = true; }, function () { if (!keys.Space) input.handbrake = false; });

  /* ---- steering wheel ---- */
  var MAXA = 2.35; // 135° dono taraf
  var wheel = document.createElement('div');
  wheel.className = 'dc-wheel';
  wheel.innerHTML = '<div class="dc-wheel-rim"><div class="dc-spoke dc-sp1"></div><div class="dc-spoke dc-sp2"></div><div class="dc-spoke dc-sp3"></div><div class="dc-hub">CFS</div></div>';
  container.appendChild(wheel);
  var rim = wheel.firstChild;
  var wheelA = 0, dragging = false, dragId = null, startAng = 0, startA = 0;
  function angOf(e) {
    var r = wheel.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2));
  }
  function angDiff(a, b) {
    var d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }
  wheel.addEventListener('pointerdown', function (e) {
    e.preventDefault(); dragging = true; dragId = e.pointerId;
    try { wheel.setPointerCapture(dragId); } catch (err) {}
    startAng = angOf(e); startA = wheelA;
  });
  wheel.addEventListener('pointermove', function (e) {
    if (!dragging || e.pointerId !== dragId) return;
    wheelA = clamp(startA + angDiff(angOf(e), startAng), -MAXA, MAXA);
    input.steer = wheelA / MAXA;
  });
  function wheelEnd(e) { if (e.pointerId === dragId) { dragging = false; dragId = null; } }
  wheel.addEventListener('pointerup', wheelEnd);
  wheel.addEventListener('pointercancel', wheelEnd);

  function kd(e) {
    keys[e.code] = true; syncKeys();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
  }
  function ku(e) { keys[e.code] = false; syncKeys(); }
  function syncKeys() {
    steerL = (keys.ArrowLeft || keys.KeyA) ? 1 : (btns.left.classList.contains('on') ? 1 : 0);
    steerR = (keys.ArrowRight || keys.KeyD) ? 1 : (btns.right.classList.contains('on') ? 1 : 0);
    if (keys.ArrowUp || keys.KeyW) input.throttle = 1; else if (!btns.gas.classList.contains('on')) input.throttle = 0;
    if (keys.ArrowDown || keys.KeyS) input.brake = 1; else if (!btns.brk.classList.contains('on')) input.brake = 0;
    input.handbrake = !!keys.Space || btns.hb.classList.contains('on');
  }
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);

  var raf = 0, lastT = performance.now();
  function tick(now) {
    raf = requestAnimationFrame(tick);
    var dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    if (!dragging) {
      var bs = btnSteer();
      if (bs !== 0) { // button/keyboard steering — wheel visual follow + input
        input.steer = bs;
        wheelA += (bs * MAXA - wheelA) * Math.min(1, dt * 10);
      } else {        // spring back to centre
        wheelA += (0 - wheelA) * Math.min(1, dt * 5.5);
        if (Math.abs(wheelA) < 0.002) wheelA = 0;
        input.steer = wheelA / MAXA;
      }
    }
    rim.style.transform = 'rotate(' + (wheelA * 57.2958).toFixed(1) + 'deg)';
  }
  raf = requestAnimationFrame(tick);
  return {
    input: input, wheel: wheel,
    getSteer: function () { return input.steer; },
    destroy: function () {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      Object.keys(btns).forEach(function (k) { btns[k].remove(); });
      wheel.remove();
    }
  };
}

/* ========================= DRAG RACE ========================= */
export function createDragRace(THREE, city, playerCar, oppCar, cbs) {
  cbs = cbs || {};
  var D = city.drag;
  var state = 'idle', t = 0, raceTime = 0;
  var oppReaction = 0.25 + Math.random() * 0.45;
  var oppSkill = 0.9 + Math.random() * 0.16;
  var pTime = null, oTime = null, pTrap = 0, oTrap = 0, foul = false;
  function stage() {
    playerCar.reset(D.laneA, D.zStart + 6, 0);
    oppCar.reset(D.laneB, D.zStart + 6, 0);
    playerCar.speed = 0; oppCar.speed = 0;
    pTime = oTime = null; foul = false; state = 'countdown'; t = 0;
    if (cbs.onLight) cbs.onLight(0);
  }
  function update(dt, playerInput) {
    if (state === 'countdown') {
      t += dt;
      var stageIdx = Math.floor(t / 0.55);
      if (cbs.onLight) cbs.onLight(Math.min(3, stageIdx));
      if (playerInput && playerInput.throttle > 0.1) foul = true;
      if (stageIdx >= 3) { state = 'racing'; raceTime = 0; if (foul) finish(); }
      return state;
    }
    if (state === 'racing') {
      raceTime += dt;
      var ot = raceTime > oppReaction ? 1 : 0;
      var laneErr = D.laneB - oppCar.group.position.x;
      var oInput = { steer: clamp(-laneErr * 0.06, -0.4, 0.4),
        throttle: ot ? Math.min(1, oppSkill) : 0, brake: 0, handbrake: false };
      stepVehicle(THREE, oppCar, oInput, dt, null);
      if (pTime === null && playerCar.group.position.z <= D.zFinish) { pTime = raceTime; pTrap = playerCar.getSpeedKmh(); }
      if (oTime === null && oppCar.group.position.z <= D.zFinish) { oTime = raceTime; oTrap = oppCar.getSpeedKmh(); }
      if (pTime !== null && oTime !== null) finish();
      if (raceTime > 60) finish();
      return state;
    }
    return state;
  }
  function finish() {
    state = 'done';
    if (cbs.onFinish) cbs.onFinish({
      playerTime: pTime, oppTime: oTime, foul: foul,
      winner: foul ? 'opponent' : (pTime !== null && (oTime === null || pTime < oTime) ? 'player' : 'opponent'),
      playerTrapKmh: Math.round(pTrap), oppTrapKmh: Math.round(oTrap)
    });
  }
  return { stage: stage, update: update, getState: function () { return state; }, reset: function () { state = 'idle'; } };
}

/* ========================= MINIMAP v2 (poori 7km) ========================= */
export function createMinimap(canvas, city) {
  var ctx = canvas.getContext('2d');
  var EXT = city.roads.extent, lines = city.roads.lines;
  var DIST_COL = { centre: '#2b4a67', market: '#5c4a1f', rich: '#274d27', industrial: '#4d4438', residential: '#22303c', highway: '#22303c' };
  function draw(playerPos, heading, traffic) {
    var W = canvas.width, H = canvas.height, sc = W / (EXT * 2 + 120);
    ctx.fillStyle = 'rgba(13,20,27,0.9)'; ctx.fillRect(0, 0, W, H);
    function X(x) { return (x + EXT + 60) * sc; } function Z(z) { return (z + EXT + 60) * sc; }
    // district tints (7x7 sample)
    for (var gx = -3000; gx < 3500; gx += 1000) for (var gz = -3000; gz < 3500; gz += 1000) {
      ctx.fillStyle = DIST_COL[districtAt(gx + 500, gz + 500)] || '#22303c';
      ctx.fillRect(X(gx), Z(gz), 1000 * sc, 1000 * sc);
    }
    // ring road
    ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = Math.max(2, 26 * sc);
    ctx.strokeRect(X(-2700), Z(-2700), 5400 * sc, 5400 * sc);
    // grid roads
    ctx.strokeStyle = '#5a6672'; ctx.lineWidth = Math.max(1, 14 * sc);
    lines.forEach(function (c) {
      ctx.beginPath(); ctx.moveTo(X(c), Z(-EXT)); ctx.lineTo(X(c), Z(EXT)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(-EXT), Z(c)); ctx.lineTo(X(EXT), Z(c)); ctx.stroke();
    });
    // destinations
    city.destinations.forEach(function (d) {
      ctx.fillStyle = d.kind === 'garage' ? '#3498db' : d.kind === 'market' ? '#f39c12' :
        d.kind === 'showroom' ? '#e74c3c' : d.kind === 'scrap' ? '#bdc3c7' : '#2ecc71';
      var r = d.kind === 'petrol' ? 2.5 : 4.5;
      ctx.beginPath(); ctx.arc(X(d.x), Z(d.z), r, 0, 7); ctx.fill();
      if (d.kind !== 'petrol') {
        ctx.fillStyle = '#dfe9f2'; ctx.font = 'bold 8px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(d.kind === 'garage' ? 'GARAGE' : d.kind === 'market' ? 'MARKET' : d.kind === 'showroom' ? 'SHOWROOM' : 'SCRAP', X(d.x), Z(d.z) - 7);
      }
    });
    if (traffic) traffic.forEach(function (t) {
      ctx.fillStyle = '#cbd5e0'; ctx.fillRect(X(t.group.position.x) - 1.2, Z(t.group.position.z) - 1.2, 2.4, 2.4);
    });
    // player arrow + pulse
    ctx.save(); ctx.translate(X(playerPos.x), Z(playerPos.z));
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, 8, 0, 7); ctx.stroke();
    ctx.rotate(-heading || 0);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, -6.5); ctx.lineTo(4.4, 5); ctx.lineTo(-4.4, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  return { draw: draw };
}
