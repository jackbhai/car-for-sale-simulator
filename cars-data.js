// Car For Sale Simulator — Phase 2 data (v2.0.0)
// Real Indian model names/specs (text only, no brand logos). Prices in ₹.
// DB: base families x variants (fuel x gearbox x trim) — programmatic, 100+ entries.
window.CFS_DATA = (function () {
  // seg -> GLB file (game/models/). dims sirf procedural-fallback ke liye.
  var SEG_GLB = { hatch:'hatch.glb', hatch2:'hatch2.glb', sedan:'sedan.glb', suv:'suv.glb',
    jeep:'jeep.glb', mpv:'van.glb', pickup:'pickup.glb', sports:'sports.glb',
    sports2:'sports2.glb', premium:'rangerover.glb', rx7:'rx7.glb', muscle:'charger.glb',
    humvee:'humvee.glb', rally:'rally1.glb', taxi:'taxi.glb', truck:'truck.glb' };
  var SEG_DIMS = {
    hatch:{L:3.6,W:1.6,H:1.05,cabinL:1.75,cabinH:0.5,wheelR:0.31,clearance:0.16,cabinBack:0.58},
    hatch2:{L:3.8,W:1.68,H:1.03,cabinL:1.8,cabinH:0.5,wheelR:0.32,clearance:0.15,cabinBack:0.6},
    sedan:{L:4.45,W:1.72,H:1.0,cabinL:2.1,cabinH:0.48,wheelR:0.33,clearance:0.15,cabinBack:0.52},
    suv:{L:4.3,W:1.8,H:1.25,cabinL:2.2,cabinH:0.58,wheelR:0.36,clearance:0.22,cabinBack:0.5},
    jeep:{L:4.0,W:1.85,H:1.45,cabinL:2.3,cabinH:0.72,wheelR:0.40,clearance:0.30,cabinBack:0.42,boxy:true,spare:true},
    mpv:{L:4.6,W:1.8,H:1.28,cabinL:2.9,cabinH:0.6,wheelR:0.35,clearance:0.19,cabinBack:0.5},
    pickup:{L:4.9,W:1.8,H:1.3,cabinL:1.6,cabinH:0.55,wheelR:0.38,clearance:0.26,cabinBack:0.35},
    sports:{L:4.35,W:1.9,H:0.78,cabinL:1.7,cabinH:0.36,wheelR:0.35,clearance:0.11,cabinBack:0.6,sport:true},
    sports2:{L:4.4,W:1.92,H:0.8,cabinL:1.7,cabinH:0.37,wheelR:0.36,clearance:0.11,cabinBack:0.6,sport:true},
    premium:{L:4.9,W:1.95,H:1.35,cabinL:2.6,cabinH:0.6,wheelR:0.39,clearance:0.24,cabinBack:0.48},
    rx7:{L:4.3,W:1.78,H:0.82,cabinL:1.65,cabinH:0.36,wheelR:0.34,clearance:0.12,cabinBack:0.6,sport:true},
    muscle:{L:4.9,W:1.9,H:0.95,cabinL:2.0,cabinH:0.44,wheelR:0.37,clearance:0.14,cabinBack:0.55},
    humvee:{L:4.7,W:2.1,H:1.5,cabinL:2.4,cabinH:0.7,wheelR:0.44,clearance:0.35,cabinBack:0.45,boxy:true},
    rally:{L:4.2,W:1.8,H:1.05,cabinL:1.9,cabinH:0.5,wheelR:0.34,clearance:0.18,cabinBack:0.55,sport:true},
    taxi:{L:4.4,W:1.72,H:1.02,cabinL:2.1,cabinH:0.48,wheelR:0.33,clearance:0.15,cabinBack:0.52},
    truck:{L:5.4,W:2.0,H:1.7,cabinL:1.4,cabinH:0.6,wheelR:0.42,clearance:0.3,cabinBack:0.3,boxy:true}
  };

  // FAMILIES: [id, name, brand, seg, newPrice(₹), cc, bhp, kmpl, resale, variants]
  // variants: [fuel, gearbox, priceMult, trimSuffix] — pehla variant ka id = family id
  var P='Petrol', Ds='Diesel', M='Manual', A='Automatic';
  var FAMILIES = [
    ['alto','Maruti Alto 800','Maruti Suzuki','hatch',320000,796,47,22,0.95,[[P,M,1,'LXi'],['CNG',M,1.06,'LXi CNG']]],
    ['celerio','Maruti Celerio','Maruti Suzuki','hatch',530000,998,67,25,0.97,[[P,M,1,'VXi'],[P,'AMT',1.07,'VXi AMT']]],
    ['wagonr','Maruti Wagon R','Maruti Suzuki','hatch',550000,998,67,24,1.0,[[P,M,1,'LXi'],['CNG',M,1.08,'LXi CNG'],[P,'AMT',1.09,'VXi AMT']]],
    ['swift','Maruti Swift','Maruti Suzuki','hatch2',650000,1197,89,22,1.07,[[P,M,1,'VXi'],[P,'AMT',1.08,'ZXi AMT'],[Ds,M,1.06,'VDi']]],
    ['baleno','Maruti Baleno','Maruti Suzuki','hatch2',750000,1197,89,22,1.04,[[P,M,1,'Delta'],[P,'CVT',1.12,'Alpha CVT']]],
    ['ignis','Maruti Ignis','Maruti Suzuki','hatch2',600000,1197,83,21,0.94,[[P,M,1,'Sigma'],[P,'AMT',1.08,'Zeta AMT']]],
    ['dzire','Maruti Dzire','Maruti Suzuki','sedan',700000,1197,89,24,1.05,[['Petrol',M,1,'VXi'],['CNG',M,1.07,'VXi CNG'],[Ds,M,1.05,'VDi']]],
    ['brezza','Maruti Brezza','Maruti Suzuki','suv',1000000,1462,103,17,1.06,[[P,M,1,'LXi'],[P,A,1.12,'ZXi+ AT']]],
    ['fronx','Maruti Fronx','Maruti Suzuki','hatch2',800000,1197,89,21,1.0,[[P,M,1,'Sigma'],[P,A,1.14,'Alpha Turbo AT']]],
    ['ertiga','Maruti Ertiga','Maruti Suzuki','mpv',900000,1462,103,20,1.08,[[P,M,1,'VXi'],['CNG',M,1.06,'VXi CNG']]],
    ['gypsy','Maruti Gypsy','Maruti Suzuki','jeep',650000,1298,80,12,1.02,[[P,M,1,'King 4x4']]],
    ['jimny','Maruti Jimny','Maruti Suzuki','jeep',1280000,1462,105,16,1.05,[[P,M,1,'Zeta 4x4'],[P,A,1.09,'Alpha AT']]],
    ['grandvitara','Maruti Grand Vitara','Maruti Suzuki','suv',1190000,1462,103,20,1.03,[[P,M,1,'Sigma'],['Hybrid',A,1.28,'Alpha+ Hybrid']]],
    ['omni','Maruti Omni','Maruti Suzuki','mpv',300000,796,34,16,0.9,[[P,M,1,'8-Seater']]],
    ['santro','Hyundai Santro','Hyundai','hatch',450000,1086,69,20,0.9,[[P,M,1,'Magna'],['CNG',M,1.07,'Magna CNG']]],
    ['grandi10','Hyundai Grand i10 Nios','Hyundai','hatch',580000,1197,83,20,0.97,[[P,M,1,'Magna'],[P,'AMT',1.08,'Sportz AMT']]],
    ['i20','Hyundai i20','Hyundai','hatch2',750000,1197,88,20,1.0,[[P,M,1,'Magna'],[P,'CVT',1.13,'Asta(O) IVT']]],
    ['aura','Hyundai Aura','Hyundai','sedan',650000,1197,83,20,0.96,[[P,M,1,'S'],['CNG',M,1.07,'S CNG']]],
    ['verna','Hyundai Verna','Hyundai','sedan',1100000,1497,115,19,0.98,[[P,M,1,'S'],[P,'CVT',1.12,'SX(O) IVT']]],
    ['creta','Hyundai Creta','Hyundai','suv',1100000,1497,115,17,1.06,[[P,M,1,'EX'],[Ds,A,1.2,'SX(O) Diesel AT']]],
    ['venue','Hyundai Venue','Hyundai','suv',850000,1197,83,18,1.02,[[P,M,1,'S'],[P,'DCT',1.16,'SX(O) Turbo DCT']]],
    ['alcazar','Hyundai Alcazar','Hyundai','suv',1700000,1497,115,15,1.0,[[P,M,1,'Prestige 7S'],[Ds,A,1.12,'Signature Diesel AT']]],
    ['exter','Hyundai Exter','Hyundai','suv',650000,1197,83,19,1.0,[[P,M,1,'S'],['CNG',M,1.08,'S CNG']]],
    ['tiago','Tata Tiago','Tata','hatch',550000,1199,86,20,0.95,[[P,M,1,'XT'],['CNG',M,1.08,'XT CNG']]],
    ['altroz','Tata Altroz','Tata','hatch2',700000,1199,88,19,0.97,[[P,M,1,'XT'],[Ds,M,1.1,'XZ Diesel']]],
    ['nano','Tata Nano','Tata','hatch',250000,624,38,23,0.8,[[P,M,1,'XT']]],
    ['indica','Tata Indica','Tata','hatch',400000,1405,54,16,0.78,[[Ds,M,1,'LS']]],
    ['tigor','Tata Tigor','Tata','sedan',650000,1199,86,19,0.93,[[P,M,1,'XM'],['CNG',M,1.08,'XM CNG']]],
    ['nexon','Tata Nexon','Tata','suv',900000,1199,120,19,1.04,[[P,M,1,'Smart'],[Ds,M,1.12,'Creative Diesel'],['Electric',A,1.35,'EV Fearless']]],
    ['punch','Tata Punch','Tata','suv',650000,1199,88,19,1.03,[[P,M,1,'Pure'],['CNG',M,1.09,'Adventure CNG']]],
    ['harrier','Tata Harrier','Tata','suv',1600000,1956,170,15,1.02,[[Ds,M,1,'Smart'],[Ds,A,1.14,'Fearless AT']]],
    ['safari','Tata Safari','Tata','suv',1700000,1956,170,14,1.0,[[Ds,M,1,'Smart 7S'],[Ds,A,1.13,'Accomplished AT']]],
    ['thar','Mahindra Thar','Mahindra','jeep',1350000,2184,130,15,1.11,[[Ds,M,1,'LX 4x4'],[P,A,1.08,'LX Petrol AT']]],
    ['scorpio','Mahindra Scorpio-N','Mahindra','suv',1400000,2184,130,14,1.09,[[Ds,M,1,'Z4'],[Ds,A,1.15,'Z8L AT']]],
    ['bolero','Mahindra Bolero','Mahindra','jeep',950000,1493,75,16,1.05,[[Ds,M,1,'B6']]],
    ['xuv700','Mahindra XUV700','Mahindra','premium',1550000,2198,197,15,1.05,[[P,M,1,'MX'],[Ds,A,1.22,'AX7L Diesel AT']]],
    ['xuv300','Mahindra XUV 3XO','Mahindra','suv',850000,1197,110,18,1.0,[[P,M,1,'MX2'],[P,A,1.14,'AX7 AT']]],
    ['marazzo','Mahindra Marazzo','Mahindra','mpv',1300000,1497,121,17,0.9,[[Ds,M,1,'M4']]],
    ['innova','Toyota Innova Crysta','Toyota','mpv',1900000,2393,150,14,1.13,[[Ds,M,1,'GX 7S'],[Ds,A,1.12,'ZX AT']]],
    ['fortuner','Toyota Fortuner','Toyota','premium',3300000,2755,204,12,1.12,[[Ds,M,1,'4x2'],[Ds,A,1.1,'Legender 4x4 AT']]],
    ['glanza','Toyota Glanza','Toyota','hatch2',750000,1197,89,22,1.02,[[P,M,1,'G'],[P,'AMT',1.08,'V AMT']]],
    ['hyryder','Toyota Hyryder','Toyota','suv',1100000,1462,103,20,1.03,[[P,M,1,'S'],['Hybrid',A,1.25,'V Hybrid']]],
    ['corolla','Toyota Corolla Altis','Toyota','sedan',1800000,1798,140,14,0.92,[[P,M,1,'GL'],[P,'CVT',1.08,'VL CVT']]],
    ['qualis','Toyota Qualis','Toyota','mpv',700000,2446,75,12,0.85,[[Ds,M,1,'FS']]],
    ['city','Honda City','Honda','sedan',1200000,1498,121,18,1.0,[[P,M,1,'VX'],[P,'CVT',1.1,'ZX CVT']]],
    ['amaze','Honda Amaze','Honda','sedan',750000,1199,90,19,1.01,[[P,M,1,'VX'],[P,'CVT',1.09,'VX CVT']]],
    ['jazz','Honda Jazz','Honda','hatch2',800000,1199,90,18,0.94,[[P,M,1,'VX'],[P,'CVT',1.09,'ZX CVT']]],
    ['brio','Honda Brio','Honda','hatch',550000,1198,88,19,0.88,[[P,M,1,'VX']]],
    ['seltos','Kia Seltos','Kia','suv',1200000,1497,115,17,1.04,[[P,M,1,'HTK'],[Ds,A,1.18,'GTX+ Diesel AT']]],
    ['sonet','Kia Sonet','Kia','suv',800000,1197,83,18,1.02,[[P,M,1,'HTK'],[P,'DCT',1.18,'GTX+ Turbo DCT']]],
    ['carens','Kia Carens','Kia','mpv',1100000,1497,115,16,1.02,[[P,M,1,'Premium 7S'],[Ds,M,1.1,'Luxury Diesel']]],
    ['slavia','Skoda Slavia','Skoda','sedan',1100000,999,115,19,0.97,[[P,M,1,'Ambition'],[P,A,1.15,'Style AT']]],
    ['kushaq','Skoda Kushaq','Skoda','suv',1100000,999,115,17,0.97,[[P,M,1,'Ambition'],[P,A,1.16,'Style AT']]],
    ['octavia','Skoda Octavia','Skoda','sedan',2700000,1984,190,15,0.95,[[P,A,1,'L&K AT']]],
    ['ecosport','Ford EcoSport','Ford','suv',900000,1497,123,17,0.94,[[P,M,1,'Titanium'],[Ds,M,1.06,'Titanium Diesel']]],
    ['figo','Ford Figo','Ford','hatch',600000,1197,96,19,0.9,[[P,M,1,'Titanium']]],
    ['endeavour','Ford Endeavour','Ford','premium',3000000,1996,170,12,1.04,[[Ds,A,1,'Titanium+ AT']]],
    ['kwid','Renault Kwid','Renault','hatch',480000,999,68,22,0.93,[[P,M,1,'RXT'],[P,'AMT',1.07,'Climber AMT']]],
    ['triber','Renault Triber','Renault','mpv',650000,999,72,19,0.98,[[P,M,1,'RXT'],[P,'AMT',1.07,'RXZ AMT']]],
    ['duster','Renault Duster','Renault','suv',1000000,1330,156,15,0.92,[[P,M,1,'RXZ Turbo'],[Ds,M,0.95,'RXS Diesel']]],
    ['magnite','Nissan Magnite','Nissan','suv',650000,999,100,18,0.99,[[P,M,1,'XV'],[P,'CVT',1.12,'XV Turbo CVT']]],
    ['padmini','Premier Padmini','Premier','sedan',150000,1089,48,13,0.85,[[P,M,1,'Deluxe (Classic)']]],
    ['ambassador','Hindustan Ambassador','Hindustan Motors','sedan',350000,1817,75,12,0.9,[[Ds,M,1,'Grand (Classic)']]],
    ['rx7','Mazda RX-7 (Import)','Mazda','rx7',2500000,1308,280,9,1.15,[[P,M,1,'Spirit R']]],
    ['charger','Dodge Charger (Import)','Dodge','muscle',6000000,5698,370,8,1.05,[[P,A,1,'R/T HEMI']]],
    ['humvee','Hummer H1 (Import)','Hummer','humvee',9000000,6596,205,7,1.0,[[Ds,A,1,'Alpha']]],
    ['rangerover','Range Rover (Import)','Land Rover','premium',8500000,2995,340,10,1.02,[[P,A,1,'HSE']]],
    ['rallygt','Rally Champion GT (Import)','Import Special','rally',2200000,1998,300,11,1.08,[[P,M,1,'WRC Spec']]],
    ['huracan','Lamborghini Huracán','Lamborghini','sports2',37000000,5204,610,8,1.0,[[P,A,1,'EVO']], true]
  ];

  var MODELS = [];
  FAMILIES.forEach(function (f) {
    f[9].forEach(function (v, i) {
      MODELS.push({
        id: i === 0 ? f[0] : f[0] + '_' + i,
        name: f[1] + (f[9].length > 1 ? ' ' + v[3] : (v[3] ? ' ' + v[3] : '')),
        brand: f[2], type: f[3], seg: f[3],
        glb: SEG_GLB[f[3]], dims: SEG_DIMS[f[3]],
        newPrice: Math.round(f[4] * v[2] / 1000) * 1000,
        engine: f[5] + 'cc ' + v[0], cc: f[5], bhp: f[6],
        mileage: f[7] + ' kmpl', kmpl: f[7], fuel: v[0], gear: v[1],
        resale: f[8], paintCost: Math.max(6000, Math.round(f[4] * 0.012 / 500) * 500),
        locked: !!f[10]
      });
    });
  });

  // PARTS: pct/min = naye part ki keemat; fault = Hinglish dikkat; xr = X-ray GLB (parts/)
  var PARTS = [
    { id:'engine',    name:'Engine Block',       pct:0.160, min:18000, fault:'Piston ring ghise hue — dhuaan nikalta hai, power kam', xr:null },
    { id:'pistons',   name:'Pistons + Rings',    pct:0.055, min:6000,  fault:'Piston me kharabi — engine khad-khad awaaz karta hai', xr:null },
    { id:'gearbox',   name:'Gearbox',            pct:0.090, min:9000,  fault:'Gear phasta hai — synchro ring ghis gayi', xr:'cambio' },
    { id:'clutch',    name:'Clutch Plate',       pct:0.030, min:3500,  fault:'Clutch plate ghisi — gaadi race par phisalti hai', xr:'embreagem' },
    { id:'battery',   name:'Battery',            pct:0.012, min:4200,  fault:'Battery down — self (starter) nahi leti', xr:null },
    { id:'radiator',  name:'Radiator + Fan',     pct:0.025, min:3800,  fault:'Radiator leak — engine jaldi garam hota hai', xr:'radiador' },
    { id:'brakes',    name:'Brake Discs + Pads', pct:0.028, min:3200,  fault:'Brake pad khatm — cheekh awaaz, brake kamzor', xr:'discos' },
    { id:'suspension',name:'Shock Absorbers',    pct:0.040, min:4800,  fault:'Shocker leak — gaadi gaddho me uchhalti hai', xr:'amortecedores' },
    { id:'wheels',    name:'Tyres + Alloys',     pct:0.050, min:8000,  fault:'Tyre ghise hue — grip khatm, phisalne ka dar', xr:null },
    { id:'exhaust',   name:'Exhaust + Silencer', pct:0.022, min:2800,  fault:'Silencer me chhed — awaaz tez, mileage gira', xr:'escape' },
    { id:'ac',        name:'AC Compressor',      pct:0.035, min:5500,  fault:'AC compressor kamzor — cabin thanda nahi hota', xr:'compressor' },
    { id:'headlight', name:'Headlights',         pct:0.018, min:2400,  fault:'Headlight matte/fuse — raat me roshni kam', xr:null },
    { id:'bumper',    name:'Bumpers (Aage+Peeche)', pct:0.026, min:3000, fault:'Bumper toota-latka hua — look kharab', xr:'para_choque' },
    { id:'bonnet',    name:'Bonnet Panel',       pct:0.020, min:2600,  fault:'Bonnet par dent, rang ukhda hua', xr:null },
    { id:'doors',     name:'Darwaze (Panels)',   pct:0.034, min:4000,  fault:'Darwazo me dent aur jung (rust) lagi', xr:null },
    { id:'boot',      name:'Boot / Dickey',      pct:0.016, min:2200,  fault:'Boot lock kharab, panel me dent', xr:null },
    { id:'seats',     name:'Seats + Upholstery', pct:0.030, min:3600,  fault:'Seat phate hue — andar badbu aati hai', xr:null },
    { id:'steering',  name:'Steering + Rack',    pct:0.024, min:3000,  fault:'Steering me play — rack ghis gaya', xr:null },
    { id:'body',      name:'Body Denting (Shell)', pct:0.045, min:5000, fault:'Body me jung aur bade-bade dent', xr:null }
  ];
  // X-Ray extra visual parts (condition kisi PART se judti hai)
  var XR_EXTRA = [
    { glb:'turbo', part:'engine', label:'Turbo' },
    { glb:'filtro_ar', part:'engine', label:'Air Filter' },
    { glb:'carter', part:'engine', label:'Oil Sump' },
    { glb:'diferencial', part:'gearbox', label:'Differential' },
    { glb:'semieixos', part:'gearbox', label:'Axle Shafts' },
    { glb:'intercooler', part:'radiator', label:'Intercooler' },
    { glb:'molas', part:'suspension', label:'Coil Springs' },
    { glb:'pastilhas', part:'brakes', label:'Brake Pads' },
    { glb:'ecu', part:'battery', label:'ECU Computer' }
  ];

  var PAINTS = [
    { name:'Safed (White)', hex:0xf2f2f0 }, { name:'Kaala (Black)', hex:0x17181c },
    { name:'Silver', hex:0xb9bec6 }, { name:'Laal (Red)', hex:0xb01e24 },
    { name:'Neela (Blue)', hex:0x1d4e9e }, { name:'Hara (Green)', hex:0x1e7a46 },
    { name:'Peela (Yellow)', hex:0xf2b705 }, { name:'Orange', hex:0xe8641b },
    { name:'Brown', hex:0x5b3a26 }, { name:'Gulabi (Pink)', hex:0xd96a9b },
    { name:'Gehra Mor (Purple)', hex:0x4b2a7a }, { name:'Cyan Chamkeela', hex:0x1595a8 }
  ];

  var SELLERS = [
    { name:'Ramesh Kabadiwala', type:'kabadi', pat:0.5 },
    { name:'Suresh (Second-hand Dealer)', type:'dealer', pat:0.85 },
    { name:'Vijay Bhai (Majboor Seller)', type:'majboor', pat:0.35 },
    { name:'Sharma Aunty (Pehli Maalik)', type:'owner', pat:0.6 },
    { name:'Imran (Chaalu Seller)', type:'chaalu', pat:0.9 },
    { name:'Kunal (NRI, Jaldi Nikalna Hai)', type:'nri', pat:0.3 }
  ];

  var CUSTOMERS = [
    { name:'Family Wala Gupta Ji', want:'family', pat:0.55, lines:['Family ke liye chahiye, safety aur mileage accha ho.','Baccho ko school le jana hai, bharosemand gaadi do.'] },
    { name:'College Ladka Aarav', want:'style', pat:0.45, lines:['Dikhne me mast honi chahiye bhaiya, rang chamakta ho!','Dosto ko dikhani hai, style full hona chahiye.'] },
    { name:'Taxi Driver Salim', want:'mileage', pat:0.7, lines:['Taxi me chalegi, mileage aur mazbooti sabse upar.','Roz 200 km chalegi, engine pakka hona chahiye.'] },
    { name:'Show-off Rohan', want:'style', pat:0.35, lines:['Mohalle me sabse alag dikhni chahiye.','Paisa masla nahi — par discount to banta hai.'] },
    { name:'Samajhdar Verma Ji', want:'family', pat:0.8, lines:['Har part check karke lunga, condition sahi to daam sahi dunga.','Paper aur condition saaf ho, bas.'] },
    { name:'Pehli Gaadi Wala Nikhil', want:'mileage', pat:0.5, lines:['Meri pehli gaadi hai, sasti aur bharosemand chahiye.','EMI par lunga, zyada mehngi nahi chalegi.'] }
  ];

  var FAULT_THEMES = [
    { label:'Engine kamzor', parts:{engine:28,pistons:35,radiator:45} },
    { label:'Aage se accident', parts:{bumper:22,headlight:30,bonnet:35,radiator:50,body:40} },
    { label:'Sirf body damage', parts:{body:30,doors:38,boot:45,bumper:40} },
    { label:'Purani, sab ghisa hua', parts:{} },
    { label:'AC + andar kharab', parts:{ac:20,seats:30,steering:45} },
    { label:'Neeche ka kaam (brake/suspension)', parts:{brakes:25,suspension:28,clutch:40,gearbox:50} }
  ];

  function bookValue(model, year, km, owners) {
    var age = Math.max(0, 2026 - year);
    var v = model.newPrice * Math.pow(0.885, age);
    v = Math.max(v, model.newPrice * 0.10);
    v *= 1 - Math.min(0.28, km / 450000);
    v *= 1 - (owners - 1) * 0.05;
    v *= model.resale;
    return Math.round(v / 500) * 500;
  }
  function carAvgCondition(car) {
    var s = 0, n = 0;
    PARTS.forEach(function (p) { var c = car.parts[p.id]; s += (typeof c === 'number' ? c : 80); n++; });
    return Math.round(s / n);
  }
  function modsValue(car) {
    var v = 0; (car.mods || []).forEach(function (id) { v += (MOD_VALUE[id] || 4000); });
    return v;
  }
  var MOD_VALUE = { alloys:9000, spoiler:6000, neon:5000, exhaust:11000, seats:12000,
    sunroof:22000, liftkit:16000, music:10000, turbo:26000, coating:8000 };
  function valueOf(car) {
    var avg = carAvgCondition(car);
    var v = car.book * (0.42 + 0.58 * avg / 100);
    v += modsValue(car) * (0.5 + 0.5 * avg / 100);
    if (car.painted) v *= 1.05;
    if (car.washed) v *= 1.015;
    return Math.round(v / 500) * 500;
  }
  function partNewCost(car, part) {
    return Math.max(part.min, Math.round(car.book * part.pct / 10) * 10);
  }
  // Diagnose: sabse kharab parts pehle (condition ascending), fault text ke saath
  function diagnose(car) {
    return PARTS.map(function (p) {
      var c = car.parts[p.id]; if (typeof c !== 'number') c = 80;
      return { part:p, cond:c, cost:partNewCost(car, p) };
    }).sort(function (a, b) { return a.cond - b.cond; });
  }

  return { MODELS:MODELS, PARTS:PARTS, PAINTS:PAINTS, SELLERS:SELLERS,
           CUSTOMERS:CUSTOMERS, FAULT_THEMES:FAULT_THEMES, XR_EXTRA:XR_EXTRA,
           bookValue:bookValue, valueOf:valueOf, carAvgCondition:carAvgCondition,
           partNewCost:partNewCost, diagnose:diagnose, MOD_VALUE:MOD_VALUE };
})();
