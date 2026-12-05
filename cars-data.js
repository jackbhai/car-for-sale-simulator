// Car For Sale Simulator — Phase 1 data
// Real Indian model names/specs (text only, no brand logos). Prices in ₹.
window.CFS_DATA = (function () {
  // dims: L,W = body length/width (scene units ~meters), H = total height,
  // cabinL/cabinH = cabin size, wheelR = wheel radius, clearance = body lift
  var MODELS = [
    { id:'alto', name:'Maruti Alto 800', brand:'Maruti Suzuki', type:'Chhoti Hatchback',
      newPrice:320000, engine:'796cc Petrol', bhp:47, mileage:'22 kmpl', fuel:'Petrol/CNG',
      resale:0.95, paintCost:8000,
      dims:{L:3.4,W:1.5,H:1.05,cabinL:1.7,cabinH:0.52,wheelR:0.30,clearance:0.16,cabinBack:0.55} },
    { id:'swift', name:'Maruti Swift', brand:'Maruti Suzuki', type:'Hatchback',
      newPrice:650000, engine:'1197cc Petrol', bhp:83, mileage:'21 kmpl', fuel:'Petrol/Diesel',
      resale:1.06, paintCost:10000,
      dims:{L:3.85,W:1.7,H:1.02,cabinL:1.8,cabinH:0.5,wheelR:0.32,clearance:0.15,cabinBack:0.6} },
    { id:'creta', name:'Hyundai Creta', brand:'Hyundai', type:'Mid SUV',
      newPrice:1100000, engine:'1497cc Petrol', bhp:115, mileage:'17 kmpl', fuel:'Petrol/Diesel',
      resale:1.05, paintCost:14000,
      dims:{L:4.3,W:1.8,H:1.25,cabinL:2.2,cabinH:0.58,wheelR:0.36,clearance:0.22,cabinBack:0.5} },
    { id:'thar', name:'Mahindra Thar', brand:'Mahindra', type:'Boxy 4x4 SUV',
      newPrice:1350000, engine:'2184cc Diesel', bhp:130, mileage:'15 kmpl', fuel:'Diesel/Petrol',
      resale:1.10, paintCost:12000,
      dims:{L:4.0,W:1.85,H:1.45,cabinL:2.3,cabinH:0.72,wheelR:0.40,clearance:0.30,cabinBack:0.42,boxy:true,spare:true} },
    { id:'innova', name:'Toyota Innova', brand:'Toyota', type:'Badi MPV (7-Seater)',
      newPrice:1900000, engine:'2393cc Diesel', bhp:150, mileage:'14 kmpl', fuel:'Diesel',
      resale:1.12, paintCost:18000,
      dims:{L:4.7,W:1.83,H:1.3,cabinL:3.0,cabinH:0.62,wheelR:0.36,clearance:0.20,cabinBack:0.5} },
    { id:'huracan', name:'Lamborghini Huracán', brand:'Lamborghini', type:'Supercar (Locked)',
      newPrice:37000000, engine:'5204cc V10 Petrol', bhp:610, mileage:'8 kmpl', fuel:'Petrol',
      resale:1.0, paintCost:250000, locked:true,
      dims:{L:4.45,W:1.95,H:0.72,cabinL:1.6,cabinH:0.34,wheelR:0.36,clearance:0.10,cabinBack:0.62,sport:true} }
  ];

  // Part definitions: pct = naye part ki keemat car ke book value ke hisaab se,
  // min = kam se kam keemat (₹). group = 3D me clickable hissa.
  var PARTS = [
    { id:'engine',    name:'Engine Block',      pct:0.160, min:18000 },
    { id:'pistons',   name:'Pistons + Rings',   pct:0.055, min:6000 },
    { id:'gearbox',   name:'Gearbox',           pct:0.090, min:9000 },
    { id:'clutch',    name:'Clutch Plate',      pct:0.030, min:3500 },
    { id:'battery',   name:'Battery',           pct:0.012, min:4200 },
    { id:'radiator',  name:'Radiator + Fan',    pct:0.025, min:3800 },
    { id:'brakes',    name:'Brake Discs + Pads',pct:0.028, min:3200 },
    { id:'suspension',name:'Shock Absorbers',   pct:0.040, min:4800 },
    { id:'wheels',    name:'Tyres + Alloys',    pct:0.050, min:8000 },
    { id:'exhaust',   name:'Exhaust + Silencer',pct:0.022, min:2800 },
    { id:'ac',        name:'AC Compressor',     pct:0.035, min:5500 },
    { id:'headlight', name:'Headlights',        pct:0.018, min:2400 },
    { id:'bumper',    name:'Bumpers (Aage+Peeche)', pct:0.026, min:3000 },
    { id:'bonnet',    name:'Bonnet Panel',      pct:0.020, min:2600 },
    { id:'doors',     name:'Darwaze (Panels)',  pct:0.034, min:4000 },
    { id:'boot',      name:'Boot / Dickey',     pct:0.016, min:2200 },
    { id:'seats',     name:'Seats + Upholstery',pct:0.030, min:3600 },
    { id:'steering',  name:'Steering + Rack',   pct:0.024, min:3000 },
    { id:'body',      name:'Body Denting (Shell)', pct:0.045, min:5000 }
  ];

  var PAINTS = [
    { name:'Safed (White)', hex:0xf2f2f0 }, { name:'Kaala (Black)', hex:0x17181c },
    { name:'Silver', hex:0xb9bec6 }, { name:'Laal (Red)', hex:0xb01e24 },
    { name:'Neela (Blue)', hex:0x1d4e9e }, { name:'Hara (Green)', hex:0x1e7a46 },
    { name:'Peela (Yellow)', hex:0xf2b705 }, { name:'Orange', hex:0xe8641b },
    { name:'Brown', hex:0x5b3a26 }, { name:'Gulabi (Pink)', hex:0xd96a9b }
  ];

  var SELLERS = [
    { name:'Ramesh Kabadiwala', type:'kabadi' }, { name:'Suresh (Second-hand Dealer)', type:'dealer' },
    { name:'Vijay Bhai (Majboor Seller)', type:'majboor' }, { name:'Sharma Aunty (Pehli Maalik)', type:'owner' },
    { name:'Imran (Chaalu Seller)', type:'chaalu' }, { name:'Kunal (NRI, Jaldi Nikalna Hai)', type:'nri' }
  ];

  var CUSTOMERS = [
    { name:'Family Wala Gupta Ji', want:'family', lines:['Family ke liye chahiye, safety aur mileage accha ho.','Baccho ko school le jana hai, bharosemand gaadi do.'] },
    { name:'College Ladka Aarav', want:'style', lines:['Dikhne me mast honi chahiye bhaiya, rang chamakta ho!','Dosto ko dikhani hai, style full hona chahiye.'] },
    { name:'Taxi Driver Salim', want:'mileage', lines:['Taxi me chalegi, mileage aur mazbooti sabse upar.','Roz 200 km chalegi, engine pakka hona chahiye.'] },
    { name:'Show-off Rohan', want:'style', lines:['Mohalle me sabse alag dikhni chahiye.','Jo bhi latest look ho, paisa masla nahi — par discount to banta hai.'] },
    { name:'Samajhdar Verma Ji', want:'family', lines:['Har part check karke lunga, condition sahi to daam sahi dunga.','Paper aur condition saaf ho, bas.'] }
  ];

  var FAULT_THEMES = [
    { label:'Engine kamzor', parts:{engine:28,pistons:35,radiator:45} },
    { label:'Aage se accident', parts:{bumper:22,headlight:30,bonnet:35,radiator:50,body:40} },
    { label:'Sirf body damage', parts:{body:30,doors:38,boot:45,bumper:40} },
    { label:'Purani, sab ghisa hua', parts:{tyres:0} },
    { label:'AC + andar kharab', parts:{ac:20,seats:30,steering:45} },
    { label:'Neeche ka kaam (brake/suspension)', parts:{brakes:25,suspension:28,clutch:40,gearbox:50} }
  ];

  // Asli-jaisa depreciation: umar + km + owners + model resale index
  function bookValue(model, year, km, owners) {
    var age = Math.max(0, 2026 - year);
    var v = model.newPrice * Math.pow(0.885, age);
    v = Math.max(v, model.newPrice * 0.10);
    v *= 1 - Math.min(0.28, km / 450000);
    v *= 1 - (owners - 1) * 0.05;
    v *= model.resale;
    return Math.round(v / 500) * 500;
  }
  // Condition ke saath asal bazaar value
  function valueOf(car) {
    var avg = carAvgCondition(car);
    var v = car.book * (0.42 + 0.58 * avg / 100);
    if (car.painted) v *= 1.05;
    if (car.washed) v *= 1.015;
    return Math.round(v / 500) * 500;
  }
  function carAvgCondition(car) {
    var s = 0; for (var k in car.parts) s += car.parts[k];
    return Math.round(s / Object.keys(car.parts).length);
  }
  function partNewCost(car, part) {
    return Math.max(part.min, Math.round(car.book * part.pct / 10) * 10);
  }

  return { MODELS:MODELS, PARTS:PARTS, PAINTS:PAINTS, SELLERS:SELLERS,
           CUSTOMERS:CUSTOMERS, FAULT_THEMES:FAULT_THEMES,
           bookValue:bookValue, valueOf:valueOf, carAvgCondition:carAvgCondition,
           partNewCost:partNewCost };
})();
