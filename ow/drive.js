// Car For Sale Simulator — Phase 4 driving module (reusable)
// CFS-style ARCADE vehicle physics: feel-first, not a sliding box.
// Exports: createCity(scene, THREE), createDrivableCar(THREE, modelGroup, specs),
//          DriveControls, stepVehicle(car, input, dt, world),
//          createTraffic(THREE, scene, city, opts), createMinimap(canvas, city)
// No dependency on index.html internals. THREE is passed in (module import by caller).
'use strict';

/* ============================== CITY ============================== */
// City ~1.2km x 1.2km. Roads on a grid, spacing 150m, road width 14m (2 lanes).
// Returns { group, colliders:[{x,z,hw,hd}], trafficLights, destinations,
//           roads:{lines:[-525..525], width:14, extent:600}, update(dt) }
export function createCity(THREE, scene, opts) {
  opts = opts || {};
  var EXT = 600;                 // half-extent (1.2km total)
  var LINES = [-525, -375, -225, -75, 75, 225, 375, 525];
  var RW = 14;                   // road width
  var group = new THREE.Group();
  var colliders = [];

  var M = {
    ground: new THREE.MeshStandardMaterial({ color: 0x77a356, roughness: 1 }),
    road:   new THREE.MeshStandardMaterial({ color: 0x33373d, roughness: 0.95 }),
    roadEdge: new THREE.MeshStandardMaterial({ color: 0x9aa0a6, roughness: 1 }),
    foot:   new THREE.MeshStandardMaterial({ color: 0xb9b3a4, roughness: 1 }),
    line:   new THREE.MeshBasicMaterial({ color: 0xf5d76e }),
    lineW:  new THREE.MeshBasicMaterial({ color: 0xe8e8e8 })
  };

  // ground
  var ground = new THREE.Mesh(new THREE.PlaneGeometry(EXT * 2 + 60, EXT * 2 + 60), M.ground);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.05; ground.receiveShadow = true;
  group.add(ground);

  // roads (long strips) + footpaths
  function strip(w, l, x, z, mat, y) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; group.add(m); return m;
  }
  LINES.forEach(function (c) {
    strip(RW, EXT * 2, c, 0, M.road, 0.0);            // vertical road (along z)
    strip(EXT * 2, RW, 0, c, M.road, 0.0);            // horizontal road (along x)
    strip(RW + 3, EXT * 2, c, 0, M.foot, -0.02);
    strip(EXT * 2, RW + 3, 0, c, M.foot, -0.02);
    // centre dashes
    for (var d = -EXT + 12; d < EXT - 12; d += 18) {
      if (LINES.some(function (o) { return Math.abs(d - o) < 12; })) continue;
      var dash = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 6), M.line);
      dash.rotation.x = -Math.PI / 2; dash.position.set(c, 0.02, d); group.add(dash);
      var dash2 = dash.clone(); dash2.rotation.z = Math.PI / 2; dash2.position.set(d, 0.02, c); group.add(dash2);
    }
  });

  // buildings per block — varied heights/colours, shop fronts near centre
  var palette = [0xd9c9a3, 0xb8c4ce, 0xc7a69a, 0xa8b8a0, 0xd4d4d4, 0xbfb49f, 0x9fb4c7, 0xcbb8d0];
  var winMat = new THREE.MeshStandardMaterial({ color: 0x2c3e50, roughness: 0.3, metalness: 0.4 });
  var rng = mulberry(42);
  for (var bi = 0; bi < LINES.length - 1; bi++) for (var bj = 0; bj < LINES.length - 1; bj++) {
    var cx = (LINES[bi] + LINES[bi + 1]) / 2, cz = (LINES[bj] + LINES[bj + 1]) / 2;
    var blockHalf = (LINES[bi + 1] - LINES[bi]) / 2 - RW / 2 - 6; // ~61
    var n = 3 + Math.floor(rng() * 2);
    for (var k = 0; k < n; k++) {
      var w = 16 + rng() * 20, d = 16 + rng() * 20;
      var central = Math.abs(cx) < 200 && Math.abs(cz) < 200;
      var h = central ? 18 + rng() * 38 : 8 + rng() * 22;
      var x = cx + (rng() - 0.5) * 2 * (blockHalf - w / 2);
      var z = cz + (rng() - 0.5) * 2 * (blockHalf - d / 2);
      var col = palette[Math.floor(rng() * palette.length)];
      var b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.85 }));
      b.position.set(x, h / 2, z); b.castShadow = true; b.receiveShadow = true; group.add(b);
      // window band (cheap detail)
      var win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.92, h * 0.7, d * 0.92), winMat);
      win.position.set(x, h * 0.52, z); group.add(win);
      if (central) { // shop front awning
        var aw = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.4, 3),
          new THREE.MeshStandardMaterial({ color: [0xc0392b, 0x2471a3, 0x229954, 0xb7950b][k % 4], roughness: 0.7 }));
        aw.position.set(x, 3.2, z + d / 2 + 1.4); group.add(aw);
      }
      colliders.push({ x: x, z: z, hw: w / 2 + 0.4, hd: d / 2 + 0.4 });
    }
  }

  // trees + street lights along roads (instanced-ish: shared geo/mat)
  var trunkG = new THREE.CylinderGeometry(0.18, 0.24, 2.2, 6);
  var leafG = new THREE.SphereGeometry(1.9, 8, 6);
  var trunkM = new THREE.MeshStandardMaterial({ color: 0x6e4f2a, roughness: 1 });
  var leafM = new THREE.MeshStandardMaterial({ color: 0x3f7d33, roughness: 1 });
  var poleG = new THREE.CylinderGeometry(0.09, 0.09, 6, 6);
  var poleM = new THREE.MeshStandardMaterial({ color: 0x555c63, roughness: 0.6, metalness: 0.5 });
  var lampM = new THREE.MeshBasicMaterial({ color: 0xffe9a8 });
  LINES.forEach(function (c) {
    for (var s = -EXT + 40; s < EXT; s += 60) {
      if (LINES.some(function (o) { return Math.abs(s - o) < 14; })) continue;
      [[c - RW / 2 - 2.5, s], [c + RW / 2 + 2.5, s + 30]].forEach(function (p) {
        var t = new THREE.Group();
        var tr = new THREE.Mesh(trunkG, trunkM); tr.position.y = 1.1; t.add(tr);
        var lf = new THREE.Mesh(leafG, leafM); lf.position.y = 3.4; lf.castShadow = true; t.add(lf);
        t.position.set(p[0], 0, p[1]); group.add(t);
      });
      var pole = new THREE.Mesh(poleG, poleM); pole.position.set(c + RW / 2 + 1.2, 3, s + 14); group.add(pole);
      var lamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), lampM);
      lamp.position.set(c + RW / 2 + 1.2, 6.1, s + 14); group.add(lamp);
    }
  });

  // traffic lights at every intersection
  var trafficLights = [];
  var poleMat2 = new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.5, metalness: 0.4 });
  LINES.forEach(function (x) { LINES.forEach(function (z) {
    var g = new THREE.Group();
    var p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.4, 6), poleMat2);
    p.position.y = 2.7; g.add(p);
    var box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.6 }));
    box.position.y = 5.6; g.add(box);
    var lamps = {};
    [['red', 0xff3b30, 6.05], ['yellow', 0xffcc00, 5.6], ['green', 0x2ecc71, 5.15]].forEach(function (L) {
      var lm = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), new THREE.MeshBasicMaterial({ color: 0x333333 }));
      lm.position.set(0, L[2], 0.22); g.add(lm); lamps[L[0]] = lm;
    });
    g.position.set(x + RW / 2 + 1.6, 0, z + RW / 2 + 1.6);
    group.add(g);
    trafficLights.push({ x: x, z: z, lamps: lamps, phase: (Math.abs(x + z) % 3) });
  }); });
  // Light cycle: NS green 14s -> yellow 3s -> EW green 14s -> yellow 3s (offset per phase)
  function lightState(tl, t) {
    var cyc = (t + tl.phase * 11) % 34;
    if (cyc < 14) return 'NS';
    if (cyc < 17) return 'Y';
    if (cyc < 31) return 'EW';
    return 'Y';
  }
  function updateLights(t) {
    trafficLights.forEach(function (tl) {
      var st = lightState(tl, t);
      tl.state = st;
      tl.lamps.red.material.color.setHex(st === 'Y' ? 0x552200 : (st === 'NS' || st === 'EW') ? 0x330b09 : 0x333333);
      tl.lamps.red.material.color.setHex(0x3a1512);
      tl.lamps.yellow.material.color.setHex(st === 'Y' ? 0xffcc00 : 0x33301a);
      tl.lamps.green.material.color.setHex(st !== 'Y' ? 0x2ecc71 : 0x14301f);
    });
  }

  // destinations: GARAGE / CAR MARKET / SHOWROOM + petrol pump
  function destMarker(x, z, label, color) {
    var g = new THREE.Group();
    var beam = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 26, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.20, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 13; g.add(beam);
    var ring = new THREE.Mesh(new THREE.RingGeometry(2.2, 3.0, 24),
      new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.06; g.add(ring);
    g.position.set(x, 0, z); group.add(g);
    return { name: label, x: x, z: z, r: 9, group: g };
  }
  var destinations = [
    destMarker(-525, -525, 'GARAGE', 0x3498db),
    destMarker(525, -375, 'CAR MARKET', 0xf39c12),
    destMarker(75, 525, 'SHOWROOM', 0xe74c3c),
    destMarker(-225, 225, 'PETROL PUMP', 0x2ecc71)
  ];

  // petrol pump structure
  (function () {
    var px = -225, pz = 225;
    var base = new THREE.Mesh(new THREE.BoxGeometry(16, 0.3, 12), M.foot);
    base.position.set(px, 0.15, pz); group.add(base);
    var canopy = new THREE.Mesh(new THREE.BoxGeometry(17, 0.6, 13),
      new THREE.MeshStandardMaterial({ color: 0xe67e22, roughness: 0.6 }));
    canopy.position.set(px, 5.4, pz); canopy.castShadow = true; group.add(canopy);
    [[-6, -4], [6, -4], [-6, 4], [6, 4]].forEach(function (o) {
      var pil = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 5.2, 8), poleM);
      pil.position.set(px + o[0], 2.6, pz + o[1]); group.add(pil);
    });
    [-3.5, 3.5].forEach(function (o) {
      var pump = new THREE.Mesh(new THREE.BoxGeometry(1, 1.7, 0.7),
        new THREE.MeshStandardMaterial({ color: 0xc0392b, roughness: 0.5 }));
      pump.position.set(px + o, 1.0, pz); group.add(pump);
    });
    colliders.push({ x: px, z: pz - 5.5, hw: 8, hd: 0.8 });
  })();

  // ---- DRAG STRIP: x=75 wali vertical road, Showroom (z=525) ke paas start,
  //      400m straight z=505 -> z=105. Start line + finish gantry + lane paint.
  var DRAG = { x: 75, zStart: 505, zFinish: 105, laneA: 75 - RW / 4, laneB: 75 + RW / 4 };
  (function () {
    var stripeM = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (var sx = -5; sx <= 5; sx++) { // start line chequers
      var st = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), (sx % 2 === 0) ? stripeM : M.road);
      st.rotation.x = -Math.PI / 2; st.position.set(DRAG.x + sx * 1.3, 0.03, DRAG.zStart); group.add(st);
      var fn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.6), (sx % 2 === 0) ? M.road : stripeM);
      fn.rotation.x = -Math.PI / 2; fn.position.set(DRAG.x + sx * 1.3, 0.03, DRAG.zFinish); group.add(fn);
    }
    // finish gantry
    var gm = new THREE.MeshStandardMaterial({ color: 0x1f6fb2, roughness: 0.5, metalness: 0.3 });
    [-8, 8].forEach(function (o) {
      var post = new THREE.Mesh(new THREE.BoxGeometry(0.6, 7, 0.6), gm);
      post.position.set(DRAG.x + o, 3.5, DRAG.zFinish); group.add(post);
      colliders.push({ x: DRAG.x + o, z: DRAG.zFinish, hw: 0.5, hd: 0.5 });
    });
    var beam = new THREE.Mesh(new THREE.BoxGeometry(17, 1.4, 0.5), gm);
    beam.position.set(DRAG.x, 6.8, DRAG.zFinish); group.add(beam);
    // start-line christmas tree pole (visual; drag logic in page)
    var tree = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 3.4, 6), poleM);
    tree.position.set(DRAG.x, 1.7, DRAG.zStart + 3); group.add(tree);
  })();

  scene.add(group);
  var elapsed = 0;
  return {
    group: group, colliders: colliders, trafficLights: trafficLights,
    destinations: destinations, drag: DRAG,
    roads: { lines: LINES, width: RW, extent: EXT },
    lightStateAt: function (x, z, dirIsNS) { // nearest light state for a direction
      var best = null, bd = 1e9;
      trafficLights.forEach(function (tl) { var d = (tl.x - x) * (tl.x - x) + (tl.z - z) * (tl.z - z); if (d < bd) { bd = d; best = tl; } });
      if (!best) return 'NS';
      return dirIsNS ? (best.state === 'NS' ? 'GO' : (best.state === 'Y' ? 'SLOW' : 'STOP'))
                     : (best.state === 'EW' ? 'GO' : (best.state === 'Y' ? 'SLOW' : 'STOP'));
    },
    update: function (dt) { elapsed += dt; updateLights(elapsed); }
  };
}

function mulberry(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* ====================== DRIVABLE CAR + PHYSICS ====================== */
// specs: { weight(kg), bhp, topSpeed(kmh), drivetrain:'FWD'|'RWD'|'AWD',
//          brake (0..1 strength mult, default 1), length, width }
// condition: { engine:0..100, brakes:0..100 } via setCondition()
export function createDrivableCar(THREE, modelGroup, specs) {
  specs = specs || {};
  var S = {
    weight: specs.weight || 1200,
    bhp: specs.bhp || 110,
    topSpeed: specs.topSpeed || 165,
    drivetrain: specs.drivetrain || 'FWD',
    brake: specs.brake || 1,
    length: specs.length || 4.2,
    width: specs.width || 1.8
  };
  // wrapper: group (position/heading) -> bodyTilt (roll/pitch) -> model
  var group = new THREE.Group();
  var body = new THREE.Group();
  group.add(body); body.add(modelGroup);

  // find wheel meshes (named nodes), fallback: none (visual only)
  var wheels = [];
  modelGroup.traverse(function (o) {
    if (o.isMesh && /wheel|tyre|tire/i.test(o.name || '')) wheels.push(o);
  });
  // classify wheels by local position (after model placed in body space)
  var fl = null, fr = null, rl = null, rr = null;
  if (wheels.length) {
    var wp = wheels.map(function (w) {
      var p = new THREE.Vector3(); w.getWorldPosition(p);
      return { m: w, p: modelGroup.worldToLocal(p.clone()) };
    });
    var zs = wp.map(function (w) { return w.p.z; });
    var zMin = Math.min.apply(null, zs), zMax = Math.max.apply(null, zs);
    wp.forEach(function (w) {
      var front = Math.abs(w.p.z - zMin) < Math.abs(w.p.z - zMax); // front = smaller z (model faces -Z after normalize)
      if (front && w.p.x < 0) fl = w.m; else if (front) fr = w.m;
      else if (w.p.x < 0) rl = w.m; else rr = w.m;
    });
  }

  var car = {
    group: group, body: body, model: modelGroup, specs: S,
    wheels: { fl: fl, fr: fr, rl: rl, rr: rr, all: wheels },
    heading: 0,                 // radians, 0 = -Z direction
    speed: 0,                   // m/s forward
    latVel: 0,                  // lateral slide velocity (drift)
    yawRate: 0,
    steerVis: 0, wheelSpin: 0,
    roll: 0, pitch: 0,
    fuel: 1,                    // 0..1
    condition: { engine: 100, brakes: 100 },
    damageTotal: 0,
    onDamage: null,             // fn(amountPct, speedKmh)
    drifting: false, smokeLevel: 0,
    setCondition: function (c) { if (c) { if (c.engine != null) this.condition.engine = c.engine; if (c.brakes != null) this.condition.brakes = c.brakes; } },
    getSpeedKmh: function () { return Math.abs(this.speed) * 3.6; },
    reset: function (x, z, heading) {
      this.group.position.set(x, 0, z); this.heading = heading || 0;
      this.speed = 0; this.latVel = 0; this.yawRate = 0; this.damageTotal = 0;
    }
  };
  return car;
}

// input: { steer:-1..1, throttle:0..1, brake:0..1, handbrake:bool }
// world: { colliders, bounds (half extent), traffic:[cars with pos/radius] }
export function stepVehicle(THREE, car, input, dt, world) {
  dt = Math.min(dt, 0.05);
  var S = car.specs;
  var engC = car.condition.engine / 100;          // 1 = perfect
  var brkC = 0.35 + 0.65 * (car.condition.brakes / 100);
  var power = S.bhp * (0.35 + 0.65 * engC);        // kharab engine = kam power
  var topMs = (S.topSpeed * (0.45 + 0.55 * engC)) / 3.6;
  var mass = S.weight;

  // --- longitudinal ---
  var accel = 0;
  var gearCurve = 1 / (1 + Math.abs(car.speed) / (topMs * 0.55)); // gear-ish taper
  if (input.throttle > 0 && car.fuel > 0) {
    accel += (power * 95 / mass) * 3.1 * gearCurve * input.throttle; // tuned arcade force
    car.fuel = Math.max(0, car.fuel - dt * 0.004 * (0.4 + input.throttle));
  }
  if (input.brake > 0) {
    if (car.speed > 0.6) accel -= 9.5 * S.brake * brkC * input.brake;      // brakes
    else accel -= 3.2 * input.brake;                                          // reverse
  }
  // drag + rolling resistance + engine braking
  accel -= car.speed * 0.28 + Math.sign(car.speed) * Math.min(Math.abs(car.speed), 0.35);
  car.speed += accel * dt;
  var revTop = -8; // m/s reverse cap
  if (car.speed > topMs) car.speed = topMs + (car.speed - topMs) * 0.9;
  if (car.speed < revTop) car.speed = revTop;
  if (Math.abs(car.speed) < 0.04 && !input.throttle && !input.brake) car.speed = 0;

  // --- steering / yaw ---
  var spd = Math.abs(car.speed);
  var steerMax = 0.62 / (1 + spd * 0.055);              // tightens at speed
  var steerTarget = -input.steer * steerMax * Math.sign(car.speed >= 0 ? 1 : -1);
  car.steerVis += (steerTarget - car.steerVis) * Math.min(1, dt * 8);
  var gripLat = input.handbrake ? 2.1 : 7.5;            // handbrake = rear loses grip
  var yawTarget = (car.speed / 2.7) * Math.tan(car.steerVis) * (input.handbrake ? 1.25 : 1);
  car.yawRate += (yawTarget - car.yawRate) * Math.min(1, dt * (input.handbrake ? 5 : 7));
  car.heading += car.yawRate * dt;

  // lateral slide: builds up when yaw outruns direction, killed by grip
  var latAccel = -car.yawRate * car.speed * 0.42;
  car.latVel += latAccel * dt * (input.handbrake ? 1.6 : 1);
  car.latVel -= car.latVel * Math.min(1, gripLat * dt * (spd > 0.5 ? 1 : 3));
  car.drifting = Math.abs(car.latVel) > 2.2 && spd > 6;

  // wheelspin (burnout): FWD front, RWD rear, AWD all — visual flag
  var drivenSlip = (input.throttle > 0.6 && spd < 4) || car.drifting;
  car.smokeLevel = car.drifting || drivenSlip ? Math.min(1, (car.smokeLevel || 0) + dt * 3)
    : Math.max(0, (car.smokeLevel || 0) - dt * 2.5);
  if (engC < 0.45 && input.throttle > 0.3) car.smokeLevel = Math.max(car.smokeLevel, 0.45); // engine smoke

  // --- integrate position ---
  var fx = -Math.sin(car.heading), fz = -Math.cos(car.heading);
  var rx = Math.cos(car.heading), rz = -Math.sin(car.heading);
  var vx = fx * car.speed + rx * car.latVel;
  var vz = fz * car.speed + rz * car.latVel;
  var nx = car.group.position.x + vx * dt;
  var nz = car.group.position.z + vz * dt;

  // --- collisions ---
  var R = S.length * 0.32;
  var hit = false, hitSpeed = Math.abs(car.speed);
  if (world) {
    var B = world.bounds || 615;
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
        hit = true;
        var d = Math.sqrt(d2);
        nx = tp.x + ddx / d * rr2; nz = tp.z + ddz / d * rr2;
      }
    }
  }
  if (hit) {
    if (hitSpeed > 3) {
      var dmg = Math.min(18, (hitSpeed - 2.5) * 1.1);
      car.damageTotal += dmg;
      if (car.onDamage) car.onDamage(dmg, hitSpeed * 3.6);
    }
    car.speed *= -0.22;           // bounce
    car.latVel *= 0.3;
  }
  car.group.position.x = nx; car.group.position.z = nz;
  car.group.rotation.y = car.heading;

  // --- body roll / pitch (suspension feel) ---
  var rollT = THREE.MathUtils.clamp(car.yawRate * car.speed * 0.012, -0.09, 0.09);
  var pitchT = THREE.MathUtils.clamp(-accel * 0.006, -0.05, 0.06);
  car.roll += (rollT - car.roll) * Math.min(1, dt * 6);
  car.pitch += (pitchT - car.pitch) * Math.min(1, dt * 6);
  car.body.rotation.z = car.roll;
  car.body.rotation.x = car.pitch;
  // drift visual yaw offset
  car.body.rotation.y = THREE.MathUtils.clamp(-car.latVel * 0.03, -0.3, 0.3);

  // --- wheels visual ---
  car.wheelSpin += (car.speed / 0.33) * dt;
  var spin = car.wheelSpin, steer = car.steerVis;
  [car.wheels.fl, car.wheels.fr].forEach(function (w) { if (w) { w.rotation.y = steer; } });
  car.wheels.all.forEach(function (w) {
    // spin around local X if the wheel node axis allows; safe additive
    w.rotation.x = spin;
  });
  return car;
}

/* ========================= TRAFFIC (AI) ========================= */
// Simple grid drivers: follow lanes, random turns, stop at red, slow near player.
export function createTraffic(THREE, scene, city, opts) {
  opts = opts || {};
  var count = opts.count || 8;
  var lines = city.roads.lines, RW = city.roads.width;
  var laneOff = RW / 4; // right-hand lane offset
  var cars = [];
  var cols = [0xc0392b, 0x2471a3, 0xf1c40f, 0xecf0f1, 0x27ae60, 0x8e44ad, 0xe67e22, 0x95a5a6];
  var bodyG = new THREE.BoxGeometry(1.8, 0.62, 4.3);
  var cabG = new THREE.BoxGeometry(1.6, 0.55, 2.1);
  var wheelG = new THREE.CylinderGeometry(0.34, 0.34, 0.25, 10);
  var wheelM = new THREE.MeshStandardMaterial({ color: 0x15181c, roughness: 0.9 });

  function spawn(i) {
    var g = new THREE.Group();
    var mat = new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: 0.35, metalness: 0.25 });
    var b = new THREE.Mesh(bodyG, mat); b.position.y = 0.55; b.castShadow = true; g.add(b);
    var cab = new THREE.Mesh(cabG, new THREE.MeshStandardMaterial({ color: 0x223140, roughness: 0.25, metalness: 0.3 }));
    cab.position.set(0, 1.1, -0.2); g.add(cab);
    [[-0.85, -1.45], [0.85, -1.45], [-0.85, 1.45], [0.85, 1.45]].forEach(function (o) {
      var w = new THREE.Mesh(wheelG, wheelM); w.rotation.z = Math.PI / 2;
      w.position.set(o[0], 0.34, o[1]); g.add(w);
    });
    scene.add(g);
    // start on a random road segment
    var horiz = Math.random() < 0.5;
    var line = lines[Math.floor(Math.random() * lines.length)];
    var along = -560 + Math.random() * 1120;
    var c = { group: g, radius: 2.4, horiz: horiz, line: line, along: along,
      dir: Math.random() < 0.5 ? 1 : -1, speed: 0, cruise: 8 + Math.random() * 4, heading: 0 };
    place(c); cars.push(c); return c;
  }
  function place(c) {
    // right-hand traffic: offset lane by direction
    if (c.horiz) { // moving along X at z = line
      c.group.position.set(c.along, 0, c.line + (c.dir > 0 ? -laneOff : laneOff));
      c.heading = c.dir > 0 ? -Math.PI / 2 : Math.PI / 2; // forward -Z rotated
    } else {       // moving along Z at x = line
      c.group.position.set(c.line + (c.dir > 0 ? laneOff : -laneOff), 0, c.along);
      c.heading = c.dir > 0 ? Math.PI : 0;
    }
    c.group.rotation.y = c.heading;
  }
  for (var i = 0; i < count; i++) spawn(i);

  function update(dt, playerPos) {
    cars.forEach(function (c) {
      // next intersection ahead
      var target = c.cruise;
      // traffic light check: approaching an intersection within 16m
      var ahead = c.along + c.dir * 18;
      for (var li = 0; li < lines.length; li++) {
        var L = lines[li];
        if ((c.dir > 0 && c.along < L && ahead >= L) || (c.dir < 0 && c.along > L && ahead <= L)) {
          var px = c.horiz ? L : c.line, pz = c.horiz ? c.line : L;
          var st = city.lightStateAt(px, pz, !c.horiz);
          if (st === 'STOP') target = 0; else if (st === 'SLOW') target = Math.min(target, 3);
          break;
        }
      }
      // player ahead? slow/stop
      if (playerPos) {
        var fwdX = c.horiz ? c.dir : 0, fwdZ = c.horiz ? 0 : c.dir;
        var dx = playerPos.x - c.group.position.x, dz = playerPos.z - c.group.position.z;
        var aheadD = dx * fwdX + dz * fwdZ, sideD = Math.abs(dx * fwdZ - dz * fwdX);
        if (aheadD > 0 && aheadD < 11 && sideD < 2.4) target = aheadD < 6 ? 0 : Math.min(target, 2.5);
      }
      c.speed += (target - c.speed) * Math.min(1, dt * (target < c.speed ? 3.2 : 1.1));
      c.along += c.dir * c.speed * dt;
      if (c.along > 580 || c.along < -580) { // wrap to other end
        c.along = c.along > 0 ? -579 : 579;
      }
      // random turn at intersections (snap when crossing a line)
      for (var k = 0; k < lines.length; k++) {
        if (Math.abs(c.along - lines[k]) < Math.abs(c.speed * dt) + 0.01 && c.speed > 1 && Math.random() < 0.012) {
          var nl = lines[k];
          c.along = c.line; c.line = nl; c.horiz = !c.horiz;
          if (Math.random() < 0.5) c.dir = -c.dir;
          break;
        }
      }
      place(c);
    });
  }
  return { cars: cars, update: update };
}

/* ========================= CONTROLS ========================= */
// Touch buttons + keyboard. container = element to append buttons to (CSS in page).
// Returns { input, destroy } — input mutated live: {steer, throttle, brake, handbrake}
export function DriveControls(container, opts) {
  opts = opts || {};
  var input = { steer: 0, throttle: 0, brake: 0, handbrake: false };
  var keys = {};
  var btns = {};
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
  function updSteer() { input.steer = steerR - steerL; }
  if (!opts.noTouch) {
    btns.left = mkBtn('dc-left', '◀', function () { steerL = 1; updSteer(); }, function () { steerL = 0; updSteer(); });
    btns.right = mkBtn('dc-right', '▶', function () { steerR = 1; updSteer(); }, function () { steerR = 0; updSteer(); });
    btns.gas = mkBtn('dc-gas', 'RACE', function () { input.throttle = 1; }, function () { input.throttle = 0; });
    btns.brk = mkBtn('dc-brk', 'BRAKE', function () { input.brake = 1; }, function () { input.brake = 0; });
    btns.hb = mkBtn('dc-hb', 'DRIFT', function () { input.handbrake = true; }, function () { input.handbrake = false; });
  }
  function kd(e) {
    keys[e.code] = true; syncKeys();
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].indexOf(e.code) >= 0) e.preventDefault();
  }
  function ku(e) { keys[e.code] = false; syncKeys(); }
  function syncKeys() {
    if (keys.ArrowLeft || keys.KeyA) { steerL = 1; } else if (!btns.left || !btns.left.classList.contains('on')) steerL = 0;
    if (keys.ArrowRight || keys.KeyD) { steerR = 1; } else if (!btns.right || !btns.right.classList.contains('on')) steerR = 0;
    updSteer();
    input.throttle = (keys.ArrowUp || keys.KeyW) ? 1 : (btns.gas && btns.gas.classList.contains('on') ? 1 : 0);
    input.brake = (keys.ArrowDown || keys.KeyS) ? 1 : (btns.brk && btns.brk.classList.contains('on') ? 1 : 0);
    input.handbrake = !!keys.Space || (btns.hb && btns.hb.classList.contains('on'));
  }
  window.addEventListener('keydown', kd); window.addEventListener('keyup', ku);
  return {
    input: input,
    destroy: function () {
      window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku);
      Object.keys(btns).forEach(function (k) { btns[k].remove(); });
    }
  };
}

/* ========================= DRAG RACE ========================= */
// 1/4-mile (400m) drag on city.drag strip. Player drives playerCar; opponent is
// another drivable car with simple AI (reaction delay + throttle, lane-keep steer).
// States: idle -> countdown (3 ambers, 0.55s apart) -> GO -> finished.
// False start (throttle before GO) = player loses. Callbacks: onLight(stage),
// onFinish({playerTime, oppTime, winner:'player'|'opponent'|'foul', playerTrapKmh, oppTrapKmh})
export function createDragRace(THREE, city, playerCar, oppCar, cbs) {
  cbs = cbs || {};
  var D = city.drag;
  var state = 'idle', t = 0, raceTime = 0;
  var oppReaction = 0.25 + Math.random() * 0.45;
  var oppSkill = 0.9 + Math.random() * 0.16;      // AI car/driver variance
  var pTime = null, oTime = null, pTrap = 0, oTrap = 0, foul = false;

  function stage() {
    playerCar.reset(D.laneA, D.zStart + 6, 0);     // heading 0 = -Z (towards finish)
    oppCar.reset(D.laneB, D.zStart + 6, 0);
    playerCar.speed = 0; oppCar.speed = 0;
    pTime = oTime = null; foul = false; state = 'countdown'; t = 0;
    if (cbs.onLight) cbs.onLight(0);
  }
  function update(dt, playerInput) {
    if (state === 'countdown') {
      t += dt;
      var stageIdx = Math.floor(t / 0.55);         // 0,1,2 ambers then GO at 3
      if (cbs.onLight) cbs.onLight(Math.min(3, stageIdx));
      if (playerInput && playerInput.throttle > 0.1) { foul = true; }
      if (stageIdx >= 3) {
        state = 'racing'; raceTime = 0;
        if (foul) finish();
      }
      return state;
    }
    if (state === 'racing') {
      raceTime += dt;
      // opponent AI input
      var ot = raceTime > oppReaction ? 1 : 0;
      var laneErr = D.laneB - oppCar.group.position.x;
      var oInput = { steer: THREE.MathUtils.clamp(-laneErr * 0.06, -0.4, 0.4),
        throttle: ot ? Math.min(1, oppSkill) : 0, brake: 0, handbrake: false };
      stepVehicle(THREE, oppCar, oInput, dt, null);
      // finish checks (z decreasing towards zFinish)
      if (pTime === null && playerCar.group.position.z <= D.zFinish) {
        pTime = raceTime; pTrap = playerCar.getSpeedKmh();
      }
      if (oTime === null && oppCar.group.position.z <= D.zFinish) {
        oTime = raceTime; oTrap = oppCar.getSpeedKmh();
      }
      if (pTime !== null && oTime !== null) finish();
      if (raceTime > 60) finish(); // timeout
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
  return {
    stage: stage, update: update,
    getState: function () { return state; },
    reset: function () { state = 'idle'; }
  };
}

/* ========================= MINIMAP ========================= */
export function createMinimap(canvas, city) {
  var ctx = canvas.getContext('2d');
  var EXT = city.roads.extent, lines = city.roads.lines;
  function draw(playerPos, heading, traffic) {
    var W = canvas.width, H = canvas.height, sc = W / (EXT * 2 + 40);
    ctx.fillStyle = 'rgba(16,24,20,0.88)'; ctx.fillRect(0, 0, W, H);
    function X(x) { return (x + EXT + 20) * sc; } function Z(z) { return (z + EXT + 20) * sc; }
    ctx.strokeStyle = '#4a5560'; ctx.lineWidth = Math.max(2, city.roads.width * sc);
    lines.forEach(function (c) {
      ctx.beginPath(); ctx.moveTo(X(c), Z(-EXT)); ctx.lineTo(X(c), Z(EXT)); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(X(-EXT), Z(c)); ctx.lineTo(X(EXT), Z(c)); ctx.stroke();
    });
    city.destinations.forEach(function (d) {
      ctx.fillStyle = d.name === 'GARAGE' ? '#3498db' : d.name === 'CAR MARKET' ? '#f39c12' : d.name === 'SHOWROOM' ? '#e74c3c' : '#2ecc71';
      ctx.beginPath(); ctx.arc(X(d.x), Z(d.z), 4, 0, 7); ctx.fill();
    });
    if (traffic) traffic.forEach(function (t) {
      ctx.fillStyle = '#cbd5e0'; ctx.fillRect(X(t.group.position.x) - 1.5, Z(t.group.position.z) - 1.5, 3, 3);
    });
    // player arrow
    ctx.save(); ctx.translate(X(playerPos.x), Z(playerPos.z)); ctx.rotate(-heading || 0);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4, 5); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  return { draw: draw };
}
