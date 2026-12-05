# Phase 4 — Open World + Driving: INTEGRATION GUIDE
### Files: `ow/drive.js` (module) · `ow/city.html` (standalone prototype) · ye file
### Status: prototype TESTED PASS (neeche results). index.html ko haath NAHI lagaya gaya.

---

## 1. Prototype kaise test karein
```
cd game/ && python3 -m http.server 8931
# Browser: http://localhost:8931/ow/city.html
```
- Car picker: Thar / Swift / RX-7 / Supra (GLB models `../models/` se, specs `../cars-data.js` se)
- Chalana: touch buttons (◀ ▶ / DRIFT / BRAKE / RACE) ya keyboard W A S D / arrows, Space = drift
- Camera button: Chase / Far / Bonnet. Condition sliders: engine/brake % ka asar live.
- **DRAG RACE button** (upar right): Showroom wali road (x=75) par 400m strip — countdown
  lights (3 amber → green), green se pehle race = FALSE START = haar. Rival = GR Supra AI.
- Destinations: GARAGE (-525,-525) · CAR MARKET (525,-375) · SHOWROOM (75,525) ·
  PETROL PUMP (-225,225, wahan rukne se fuel bharta hai). Paas jaane par ENTER prompt
  (prototype me sirf toast — asal scene integration step 4 me).

## 2. drive.js API (index.html me yahi lagega)
Importmap pehle se hai (`three` + `three/addons/`) — sirf module import karna hai:
```js
import { createCity, createDrivableCar, stepVehicle, DriveControls,
         createTraffic, createMinimap, createDragRace } from './ow/drive.js';
```
- `createCity(THREE, scene)` → `{ group, colliders, trafficLights, destinations, drag,
  roads, lightStateAt(x,z,dirIsNS), update(dt) }` — city 1.2×1.2 km, grid roads 150m
  spacing, working traffic-light cycle (NS green 14s → yellow 3s → EW 14s → yellow 3s),
  buildings (colliders auto), trees/lights, petrol pump, destination beacons, drag strip.
- `createDrivableCar(THREE, modelGroup, specs)` → car object.
  `specs = { weight, bhp, topSpeed, drivetrain:'FWD'|'RWD'|'AWD', brake, length, width }`
  — ye saare fields `CFS_DATA.MODELS[i]` me ready hain (`weight, bhp, topSpeed, drive, dims.L/W`).
  Car object: `.group` (scene me add karo), `.reset(x,z,heading)`, `.setCondition({engine,brakes})`,
  `.getSpeedKmh()`, `.fuel` (0..1), `.damageTotal`, `.onDamage = fn(pct, kmh)`, `.smokeLevel`, `.drifting`.
- `stepVehicle(THREE, car, input, dt, world)` — har frame.
  `input = { steer:-1..1, throttle:0..1, brake:0..1, handbrake:bool }`
  `world = { colliders: city.colliders, bounds: 612, traffic: [...cars] }`
  Physics: gear-curve acceleration, engine braking, steering speed ke saath tight,
  handbrake drift (lateral slide + counter-steer), body roll/pitch, wheel spin/steer
  visual, collision = bounce + `onDamage` callback (speed>~11 km/h par damage %).
  Condition: engine % → power/top-speed scale + kharab engine par dhuaan (smokeLevel);
  brakes % → stopping distance. Fuel har throttle par ghata hai.
- `DriveControls(containerEl, {})` → `{ input, destroy }` — touch buttons (`.dc-btn`
  CSS page ko deni hai — city.html ki `<style>` se copy) + keyboard apne aap.
- `createTraffic(THREE, scene, city, {count:8})` → `{ cars, update(dt, playerPos) }` —
  grid par chalte hain, red light par rukte hain, player aage ho to slow/stop.
  Inhe `world.traffic` me player ke step me bhi pass karo (takkar = damage).
- `createMinimap(canvasEl, city)` → `.draw(playerPos, heading, trafficCars)`.
- `createDragRace(THREE, city, playerCar, oppCar, { onLight(stage), onFinish(result) })`
  → `.stage()`, `.update(dt, playerInput)` (countdown me player ko brake-input se hold
  rakho, racing me opponent ko ye khud chalata hai; player ko page step kare),
  `.getState()`. Result: `{ playerTime, oppTime, winner, foul, playerTrapKmh, oppTrapKmh }`.
  Timing poora dt-driven hai (performance.now NAHI — fixed-step/test me bhi chalega).

## 3. GLB orientation (zaroori!)
Physics ka front = **-Z**. Models ki asal direction alag-alag hai — city.html ke
`normalize(gltf, targetL, flip)` me verify kiya gaya:
- `jeep.glb` (Thar) → **flip: true** · `rx7.glb` → **flip: true** ·
  `sports2.glb` (Supra) → **flip: true** · `hatch2.glb` (Swift) → **flip: false**
Baaki models integration ke time ek screenshot se verify karke flip table me jodna.
Paint: city.html ka `paintCar()` body/paint naam wale materials ka rang badalta hai —
main game ka existing paint logic reuse kar sakte ho.

## 4. index.html me merge steps (parent ke liye)
1. Naya view state `drive` banao (garage view ke pattern par). "TEST DRIVE / CITY" button
   garage screen me — selected car ke saath.
2. Drive view khulne par: alag `THREE.Scene` (ya garage scene hide karke) me
   `createCity` ek hi baar banao (cache rakho, dobara mat banao). Player car =
   garage wali hi car ka GLB dobara load karke `createDrivableCar` me wrap karo,
   specs `MODELS` entry se, aur **condition garage save se**:
   `car.setCondition({ engine: parts.engine.cond, brakes: parts.brakes.cond })`
   (carAvgCondition ki jagah per-part engine/brake condition zyada sahi rahega).
3. Frame loop me `city.update(dt)` + `traffic.update(dt, pos)` + `stepVehicle(...)`
   + chase camera (city.html ka camera block copy) + minimap draw.
4. **Save me wapas likhna (persistence):**
   - `car.onDamage = (pct) => { save.me.drivenDamage = (save.me.drivenDamage||0) + pct; }`
     — garage lautne par body/engine condition se drivenDamage % kaato aur repair bill
     me dikhao ("Test drive me lagi chot: ₹X"). Yahi CFS wali feel hai.
   - Fuel: `car.fuel` ko save ki car entry par `fuel` field me rakho; petrol pump
     (destination r=9 ke andar rukna) par paisa kaat kar fuel = 1.
   - Distance: chaaho to odometer — step me `car.group.position` ka delta jod kar
     car.km me add karo (resale value par asar wala purana system use karega).
5. Destination ENTER: prompt par tap → drive view band, sambandhit screen kholo
   (GARAGE → garage, CAR MARKET → market, SHOWROOM → sell). Prototype ka prompt UI
   city.html me ready hai, sirf callback badalna hai.
6. Drag race ko SHOWROOM screen se jodo: rival car = market ki koi sports car;
   jeet = ₹ prize / reputation +, haar = entry fee gayi — economy hooks parent lagaye.
   Strip city me pehle se hai (x=75 road, z 505→105), `city.drag` se coords milte hain.
7. Performance: drive view me pixelRatio cap 2, shadow map 2048 + shadow camera sirf
   player ke aas-paas follow (city.html me hai). Kamzor phone: quality toggle se
   `renderer.shadowMap.enabled=false` + traffic count 5.
8. **Engine sound:** abhi NAHI hai. WebAudio oscillator wala simple RPM sound
   (oscillator frequency = speed/topSpeed se map) baad me jod sakte ho — risky nahi,
   par prototype me skip kiya taaki core pehle pakka ho. INTEGRATION ke time optional.

## 5. Test results (headless Chromium, SwiftShader, 900×700)
- Boot + GLB load: **PASS** — `?test=1` deterministic sim (fixed-dt, rAF par nirbhar nahi):
  Thar full throttle 6s → **130m chali, 106 km/h**, damage 0 (khuli sadak).
- Drag race sim: **PASS** — Thar (130bhp) 15.32s @112 km/h vs Supra AI (387bhp)
  7.22s @264 km/h — sahi natija (Thar ko haarna hi tha); node par barabar cars me
  player 7.50s vs AI 8.10s (AI reaction delay 0.25–0.7s + skill variance).
- Screenshots visually verify: chase cam peeche sahi, Thar/Supra/RX-7 ke **rear view**
  (flip fix ke baad), Swift pehle se sahi; traffic light green, GARAGE beacon,
  minimap par destinations + traffic dots, HUD/controls sab render.
- Console errors: koi JS error nahi mila (sirf headless ke dbus warnings, page se alag).
- Ek bug pakda-fix kiya: drag timing pehle `performance.now()` par tha — single-task
  loop me clock ruk jata tha, opponent kabhi chalta hi nahi tha. Ab poora dt-driven hai.

## 6. Imaandaar limits
- Physics **hamari banayi hui CFS-style arcade feel hai** — gear-curve, drift, body roll
  sab CFS jaisa feel dene ke liye tune hai, lekin Car For Sale ka asal code/physics
  copy NAHI hai (wo Unity game hai, uska code milta bhi nahi, lena bhi nahi chahiye).
- Traffic AI seedha hai: lane follow + light stop + player-avoid. Kabhi-kabhi turn par
  lane snap hota hai (path smoothing nahi). Pedestrians nahi hain.
- Wheel spin/steer visual sirf un GLB par kaam karega jinke wheel nodes naam se milein;
  na milein to car chalti sahi hai, bas pahiye ghumte nahi dikhenge.
- City ke buildings simple boxes hain (window band + shop awning ke saath) — quality
  bar garage jaisi rakhi hai, par ye GTA-jaisi detail nahi hai; phone ke liye jaanboojh kar halka.
