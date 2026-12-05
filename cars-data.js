// Car For Sale Simulator — Phase 2 data (v2.0.0)
// Real Indian model names/specs (text only, no brand logos). Prices in ₹.
// DB: base families x variants (fuel x gearbox x trim) — programmatic, 100+ entries.
window.CFS_DATA = (function () {
  // seg -> GLB file (game/models/). dims sirf procedural-fallback ke liye.
  var SEG_GLB = { hatch:'hatch.glb', hatch2:'hatch2.glb', sedan:'sedan.glb', suv:'suv.glb',
    jeep:'jeep.glb', mpv:'van.glb', pickup:'pickup.glb', sports:'sports.glb',
    sports2:'sports2.glb', premium:'rangerover.glb', rx7:'rx7.glb', muscle:'charger.glb',
    conv:'convertible.glb', bike:'bike.glb',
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
    conv:{L:4.0,W:1.78,H:0.85,cabinL:1.6,cabinH:0.3,wheelR:0.33,clearance:0.13,cabinBack:0.62,sport:true},
    bike:{L:2.1,W:0.6,H:0.75,cabinL:0.6,cabinH:0.2,wheelR:0.31,clearance:0.14,cabinBack:0.5,sport:true},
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
    ['supra','Toyota GR Supra (Import)','Toyota','sports2',8500000,2998,387,11,1.12,[[P,A,1,'RZ 3.0 AT']]],
    ['mustang','Ford Mustang GT (Import)','Ford','muscle',7500000,5038,486,9,1.06,[[P,A,1,'GT Fastback']]],
    ['sclass','Mercedes-Benz S-Class','Mercedes-Benz','sedan',11500000,2999,367,13,0.98,[[P,A,1,'S 350d']]],
    ['mx5','Mazda MX-5 Convertible (Import)','Mazda','conv',3800000,1998,181,14,1.04,[[P,M,1,'Roadster']]],
    ['gtr','Nissan GT-R R35 (Import)','Nissan','sports',21200000,3799,565,9,1.14,[[P,A,1,'Premium']], false, null, 'gtr.glb'],
    ['ghost','Rolls-Royce Ghost','Rolls-Royce','sedan',34000000,6592,563,10,1.02,[[P,A,1,'Black Badge']], false, null, 'rolls.glb'],
    ['f40','Ferrari F40 (Classic)','Ferrari','sports',200000000,2936,478,8,1.28,[[P,M,1,'Berlinetta']], false, 'prem', 'f40.glb'],
    ['camaro','Chevrolet Camaro ZL1 (Import)','Chevrolet','muscle',11000000,6162,455,9,1.03,[[P,A,1,'ZL1']], false, null, 'camaro.glb'],
    ['cybertruck','Tesla Cybertruck (EV)','Tesla','pickup',9000000,0,600,0,1.05,[['Electric',A,1,'Dual Motor AWD']], false, null, 'cybertruck.glb'],
    ['p911','Porsche 911 Carrera (Import)','Porsche','sports2',19900000,2981,394,11,1.09,[[P,A,1,'Carrera PDK']]],
    ['taycan','Porsche Taycan (EV)','Porsche','sedan',16100000,0,408,0,1.0,[['Electric',A,1,'4S']]],
    ['urus','Lamborghini Urus','Lamborghini','premium',41800000,3996,650,8,1.04,[[P,A,1,'V8']], false, 'prem'],
    ['ducati','Premium Sports Bike (Import)','Bike Special','bike',2750000,998,180,14,1.06,[[P,M,1,'Superbike']], false, 'prem'],
    ['tarzan','Taarzan — The Wonder Car','Bollywood Special','sports',2500000,1998,165,12,1.3,[[P,M,1,'Film Special (One-Off)']], false, 'prem'],
    ['model3','Tesla Model 3 (EV)','Tesla','sedan',5000000,0,283,0,1.0,[['Electric',A,1,'Long Range']]],
    ['models','Tesla Model S (EV)','Tesla','sedan',9500000,0,670,0,1.02,[['Electric',A,1,'Plaid-class']]],
    ['be6','Mahindra BE 6 (EV)','Mahindra','suv',2690000,0,286,0,1.03,[['Electric',A,1,'Pack Three 79kWh']]],
    ['m4','BMW M4 Competition (Import)','BMW','sports2',15300000,2993,510,10,1.05,[[P,A,1,'Competition']]],
    ['series7','BMW 7 Series','BMW','sedan',18200000,2998,381,12,0.97,[[P,A,1,'740i M Sport']]],
    ['amggt','Mercedes-AMG GT (Import)','Mercedes-Benz','sports2',30000000,3982,585,9,1.03,[[P,A,1,'GT 63']]],
    ['rs6','Audi RS6 Avant (Import)','Audi','sports',20700000,3996,600,9,1.04,[[P,A,1,'Performance']]],
    ['etrongt','Audi e-tron GT (EV)','Audi','sedan',19200000,0,530,0,1.0,[['Electric',A,1,'RS-class']]],
    ['continental','Bentley Continental GT (Import)','Bentley','sports2',60000000,5998,650,9,1.01,[[P,A,1,'W12 Speed']]],
    ['vantage','Aston Martin Vantage (Import)','Aston Martin','sports2',39900000,3982,665,10,1.02,[[P,A,1,'V8']]],
    ['roma','Ferrari Roma (Import)','Ferrari','sports2',37600000,3855,620,10,1.04,[[P,A,1,'V8']]],
    ['mc720','McLaren 720S (Import)','McLaren','sports2',46500000,3994,720,9,1.03,[[P,A,1,'Performance']]],
    ['huracan','Lamborghini Huracán','Lamborghini','sports2',37000000,5204,610,8,1.0,[[P,A,1,'EVO']], true],
    ['chiron','Bugatti Chiron (Import)','Bugatti','sports2',210000000,7993,1500,4,1.05,[[P,A,1,'Sport W16']]],
    ['jesko','Koenigsegg Jesko (Import)','Koenigsegg','sports2',280000000,5032,1600,4,1.02,[[P,A,1,'Absolut']]],
    ['huayra','Pagani Huayra (Import)','Pagani','sports2',180000000,5980,730,5,1.03,[[P,A,1,'BC V12']]],
    ['nevera','Rimac Nevera (EV) (Import)','Rimac','sports2',200000000,0,1914,0,1.0,[['Electric',A,1,'Quad Motor']]],
    ['senna','McLaren Senna (Import)','McLaren','sports2',90000000,3994,800,6,1.06,[[P,A,1,'V8']]],
    ['lt765','McLaren 765LT (Import)','McLaren','sports2',75000000,3994,765,6,1.04,[[P,A,1,'LT']]],
    ['sf90','Ferrari SF90 Stradale','Ferrari','sports2',75000000,3990,1000,9,1.03,[[P,A,1,'Hybrid V8']]],
    ['f812','Ferrari 812 Superfast','Ferrari','sports2',52000000,6496,800,6,1.04,[[P,A,1,'V12']]],
    ['gtb296','Ferrari 296 GTB','Ferrari','sports2',54000000,2992,830,9,1.02,[[P,A,1,'Hybrid V6']]],
    ['revuelto','Lamborghini Revuelto','Lamborghini','sports2',88900000,6498,1015,7,1.03,[[P,A,1,'V12 HPEV']]],
    ['aventador','Lamborghini Aventador SVJ','Lamborghini','sports2',62500000,6498,770,5,1.05,[[P,A,1,'SVJ V12']]],
    ['temerario','Lamborghini Temerario','Lamborghini','sports2',60000000,3995,920,8,1.0,[[P,A,1,'V8 Hybrid']]],
    ['gt3rs','Porsche 911 GT3 RS','Porsche','sports2',35100000,3996,525,7,1.08,[[P,A,1,'GT3 RS PDK']]],
    ['turbos','Porsche 911 Turbo S','Porsche','sports2',33500000,3745,650,8,1.06,[[P,A,1,'Turbo S PDK']]],
    ['taycangt','Porsche Taycan Turbo GT (EV) (Import)','Porsche','sedan',32000000,0,1034,0,0.98,[['Electric',A,1,'Turbo GT']]],
    ['r8','Audi R8 V10','Audi','sports2',27200000,5204,610,6,1.02,[[P,A,1,'V10 Plus']]],
    ['cullinan','Rolls-Royce Cullinan','Rolls-Royce','premium',69500000,6749,571,6,1.03,[[P,A,1,'V12']]],
    ['phantom','Rolls-Royce Phantom','Rolls-Royce','sedan',95000000,6749,563,7,1.0,[[P,A,1,'V12']]],
    ['wraith','Rolls-Royce Wraith (Import)','Rolls-Royce','sports2',50000000,6592,624,7,1.0,[[P,A,1,'Black Badge']]],
    ['bentayga','Bentley Bentayga','Bentley','premium',54000000,3996,550,8,0.99,[[P,A,1,'V8']]],
    ['flyingspur','Bentley Flying Spur','Bentley','sedan',52500000,3996,550,8,0.98,[[P,A,1,'V8']]],
    ['g63','Mercedes-AMG G63','Mercedes-Benz','premium',36000000,3982,585,7,1.1,[[P,A,1,'AMG V8']]],
    ['maybach','Mercedes-Maybach S 680','Mercedes-Benz','sedan',34000000,5980,612,8,0.96,[[P,A,1,'V12']]],
    ['db11','Aston Martin DB11','Aston Martin','sports2',42000000,5204,630,8,1.0,[[P,A,1,'AMR V12']]],
    ['corvette','Chevrolet Corvette C8 (Import)','Chevrolet','sports2',17500000,6162,495,8,1.03,[[P,A,1,'Stingray Z51']]],
    ['fordgt','Ford GT (Import)','Ford','sports2',55000000,3496,660,7,1.07,[[P,A,1,'EcoBoost V6']]],
    ['m8','BMW M8 Competition','BMW','sports2',24400000,4395,625,8,1.0,[[P,A,1,'Competition']]],
    ['xm','BMW XM','BMW','premium',26000000,4395,653,8,0.97,[[P,A,1,'Label Hybrid']]],
    ['i7','BMW i7 (EV)','BMW','sedan',25000000,0,625,0,0.95,[['Electric',A,1,'M70 xDrive']]],
    ['rs7','Audi RS7 Sportback','Audi','sports',22400000,3996,600,8,1.0,[[P,A,1,'Performance']]],
    ['rsq8','Audi RS Q8','Audi','premium',22000000,3996,600,7,1.01,[[P,A,1,'V8']]]
  ];

  // Phase-4 physics helpers: segment ke hisaab se weight base, drivetrain, top-speed cap
  var SEG_WEIGHT = { hatch:920, hatch2:1020, sedan:1220, suv:1520, jeep:1750, mpv:1580, pickup:1750,
    sports:1330, sports2:1380, premium:2150, rx7:1280, muscle:1650, humvee:2600, rally:1250, taxi:1200, truck:3200, conv:1150, bike:200 };
  var SEG_DRIVE = { jeep:'4x4', premium:'AWD', humvee:'4x4', pickup:'4x4', sports:'RWD', sports2:'RWD',
    rx7:'RWD', muscle:'RWD', rally:'AWD', conv:'RWD', bike:'RWD', suv:'FWD' };
  var SEG_TOPCAP = { hatch:175, hatch2:195, sedan:215, suv:205, jeep:180, mpv:180, pickup:170,
    sports:290, sports2:320, premium:250, rx7:250, muscle:290, humvee:160, rally:240, taxi:190, truck:140, conv:220, bike:299 };
  var DRIVE_OVERRIDE = { gtr:'AWD', taycan:'AWD', etrongt:'AWD', rs6:'AWD', continental:'AWD',
    urus:'AWD', be6:'RWD', model3:'RWD', models:'AWD', supra:'RWD', p911:'RWD', m4:'RWD', cybertruck:'AWD', ghost:'AWD',
    chiron:'AWD', nevera:'AWD', sf90:'AWD', revuelto:'AWD', aventador:'AWD', temerario:'AWD',
    turbos:'AWD', taycangt:'AWD', r8:'AWD', m8:'AWD', rs7:'AWD', i7:'AWD', maybach:'AWD', flyingspur:'AWD',
    phantom:'RWD', wraith:'RWD' };

  var MODELS = [];
  FAMILIES.forEach(function (f) {
    f[9].forEach(function (v, i) {
      MODELS.push({
        id: i === 0 ? f[0] : f[0] + '_' + i,
        name: f[1] + (f[9].length > 1 ? ' ' + v[3] : (v[3] ? ' ' + v[3] : '')),
        brand: f[2], type: f[3], seg: f[3],
        glb: f[12] || SEG_GLB[f[3]], dims: SEG_DIMS[f[3]],
        newPrice: Math.round(f[4] * v[2] / 1000) * 1000,
        engine: v[0] === 'Electric' ? 'Electric Motor' : f[5] + 'cc ' + v[0], cc: f[5], bhp: f[6],
        mileage: v[0] === 'Electric' ? 'Full charge range' : f[7] + ' kmpl', kmpl: f[7], fuel: v[0], gear: v[1],
        resale: f[8], paintCost: Math.max(6000, Math.round(f[4] * 0.012 / 500) * 500),
        locked: !!f[10], premOnly: f[11] === 'prem',
        // Phase-4 ready physics data (sirf data hai — driving abhi NAHI hai):
        weight: Math.round((SEG_WEIGHT[f[3]] || 1200) + f[5] * 0.06),
        drive: DRIVE_OVERRIDE[f[0]] || SEG_DRIVE[f[3]] || 'FWD',
        topSpeed: Math.min(SEG_TOPCAP[f[3]] || 240, Math.round(115 + f[6] * 0.38))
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
  // Parts ki 3 categories (Retro Garage pattern): Engine / Chassis / Body
  var PART_CAT = { engine:'engine', pistons:'engine', gearbox:'engine', clutch:'engine',
    battery:'engine', radiator:'engine', exhaust:'engine', ac:'engine',
    brakes:'chassis', suspension:'chassis', wheels:'chassis', steering:'chassis',
    headlight:'body', bumper:'body', bonnet:'body', doors:'body', boot:'body', seats:'body', body:'body' };
  PARTS.forEach(function (p) { p.cat = PART_CAT[p.id] || 'engine'; });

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
    { name:'Pehli Gaadi Wala Nikhil', want:'mileage', pat:0.5, lines:['Meri pehli gaadi hai, sasti aur bharosemand chahiye.','EMI par lunga, zyada mehngi nahi chalegi.'] },
    { name:'Premium Buyer Kapoor Sahab', want:'premium', pat:0.5, lines:['Mujhe best of the best chahiye — daam ki chinta mat karo, quality dikhao.','Gaadi me class honi chahiye, mehmaan-nawazi wali feel.'] },
    { name:'Collector Malhotra Ji', want:'collector', pat:0.65, lines:['Purani aur rare gaadiyon ka shauk hai mujhe, original haalat wali mile to sona.','Collection me ek aur badh jayegi — condition asli honi chahiye.'] },
    { name:'NRI Sharma (Chhutti Par Aaya)', want:'premium', pat:0.4, lines:['Ek mahine ke liye India aaya hoon, acchi gaadi chahiye turant.','Wapas jaane se pehle bech dunga, resale wali lena hai.'] }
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
    sunroof:22000, liftkit:16000, music:10000, turbo:26000, coating:8000,
    goldtrim:38000, goldwheels:52000, goldfull:130000, chrome:15000, diamondcut:20000,
    leather:30000, starlight:24000, ambient:7000, sound:18000 };
  function valueOf(car) {
    var avg = carAvgCondition(car);
    var v = car.book * (0.42 + 0.58 * avg / 100);
    v += modsValue(car) * (0.5 + 0.5 * avg / 100);
    if (car.painted) v *= 1.05;
    if (car.detail === 2) v *= 1.05; else if (car.detail === 1) v *= 1.03; else if (car.washed) v *= 1.015;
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

  /* ============ DIALOGUE ENGINE BANKS (Phase 3) ============
     Combinational generation: har negotiation me opener x compliment x persona-line
     x counter-template x price-reaction x accept/reject lines multiply hote hain.
     Kul unique combinations DLG_COUNT me computed hai (neeche). */
  var DLG = {
    openers: [
      'Namaste bhaiya, gaadi dekhne aaya hoon.','Sunno, ye wali gaadi kitne ki hai aakhir?','Bhaiya, bahut din se aisi gaadi dhoondh raha tha.',
      'Gaadi to door se hi chamak rahi hai, paas aake dekh lu?','Mere dost ne bheja hai, kaha acchi deal milegi yahan.',
      'Time kam hai mere paas, seedhi baat karte hain.','Pehle gaadi ghuma ke dikhao, phir daam ki baat.',
      'Suna hai aapke paas best gaadiyan milti hain.','Budget ready hai, bas gaadi pasand aa jaye.',
      'Kal hi mera purana wala bik gaya, ab ye lene ka mann hai.','Showroom ghumte-ghumte yahan aaya, ye wali ruk gayi nazar me.',
      'Ghar walo ne kaha hai soch ke lena — par ye to dil aa gaya.','Test jaisi feel le lu pehle? Baith ke dekh lu andar?',
      'Aap hi batao, ye gaadi mere layak hai ya nahi?'
    ],
    compliments: [
      '{car} ka rang to kamaal ka hai!','{car} ki shakal dekh ke hi mann bhar gaya.','Is {car} ki awaaz sun ke lagta hai engine jaan-daar hai.',
      '{car} ke tyre bilkul naye jaise lag rahe hain.','Andar baitha to {car} me mehmaan-nawazi wali feel aayi.',
      '{car} ka dashboard bilkul saaf-suthra hai.','Ye {car} mohalle me khadi ho to sabki nazar jayegi.',
      '{car} ki body line bilkul seedhi hai, kahin dent nahi dikha.','Is {car} ki seat itni comfortable — lambi drive ka maza ayega.',
      '{car} ka boot space ghar ke samaan ke liye perfect hai.','Headlight ki roshni dekh ke raat ki chinta khatam.',
      '{car} me baithte hi nayi gaadi wali khushboo aa rahi hai.'
    ],
    faultGripes: [
      'Par ye {part} ki haalat dekh kar dil baith gaya — sirf {cond}% bacha hai.','Ek baat kharab lagi — {part} bas {cond}% hai, ye to kabhi bhi dhoka de sakta hai.',
      'Bhaiya sach batao, {part} {cond}% par hai, iska kharcha kaun dega?','{part} ki ye haalat ({cond}%) dekh ke daam me katauti to banti hai.',
      'Maine notice kiya — {part} kamzor hai, {cond}% se zyada nahi chalega.','Gaadi acchi hai par {part} ka kaam karwana padega, {cond}% hi bacha hai.',
      '{part} wala masla chhupaya nahi ja sakta — {cond}% condition saaf dikh rahi hai.','Agar {part} ({cond}%) raaste me jawab de gaya to?'
    ],
    priceHigh: [
      'Daam sun ke to hosh ud gaye bhaiya!','Itne me to doosri showroom me isse acchi mil jayegi.',
      'Aap to aasman ke daam maang rahe ho.','Meri jeb itni gehri nahi hai bhaiya.',
      'Daam thoda zameen par lao, phir baat banegi.','Itna mehnga? Gaadi hai ya sona?',
      'Online rate check kiya tha maine — wahan kam hai.','Ghar wale sunenge to has padenge is daam par.',
      'Thoda sa to reham karo naye grahak par.','Daam me itna farak — kuch to kam karna padega.'
    ],
    priceFair: [
      'Daam to theek-thaak lagaya hai tumne.','Chalo daam me zyada behes nahi, bas thodi si gunjaish kar do.',
      'Rate bazaar jaisa hi hai, maan gaya.','Daam sun ke laga deal ho sakti hai.',
      'Theek hai, daam wajib hai — bas mera bhi thoda khayal rakho.','Is daam par baat aage badh sakti hai.'
    ],
    priceLow: [
      'Arre wah, daam to bada pyara lagaya hai!','Itne saste me? Kuch gadbad to nahi gaadi me?',
      'Daam sun ke hi mann khush ho gaya.','Ye rate to doston wala hai, shukriya bhaiya.'
    ],
    counters: [
      'Meri taraf se {amt} — abhi cash deta hoon, pakka bolo.','{amt} de deta hoon, isse ek paisa upar nahi ja paunga.',
      'Chalo beech ka raasta — {amt}, na tumhara na mera.','{amt} final samjho meri taraf se, haath milao.',
      'Jeb khaali karke {amt} tak aa sakta hoon.','{amt} — aur gaadi ki ek dhulai meri taraf se mat maangna phir!',
      'Dekho, {amt} de raha hoon dil se. Maan jao.','{amt} me do to abhi kagaz banwao.',
      'Meri aakhri koshish — {amt}. Iske aage kadam nahi badhega.','{amt} sun lo, soch ke batao — mai chai peeke aata hoon.',
      'Thoda sa aur dil bada kiya maine — {amt}, ab bolo.','{amt} me deal lock karte hain, zyada khichatani acchi nahi.',
      'Ghar phone karke pooch liya — {amt} tak ki chhoot mili hai.','{amt} — isme tumhara bhi fayda hai, mera bhi.'
    ],
    accepts: [
      'Chalo deal pakki! {amt} me gaadi meri.','Haath milao bhaiya — {amt} final!',
      'Maan gaya tumhari baat — {amt} me le jata hoon.','Dil khush kar diya — {amt} me pakka!',
      'Theek hai, {amt} — kagaz lao, sign karta hoon.','Chalo, behes khatam — {amt} me deal done.',
      'Tum jeete bhaiya, {amt} me final.','Is daam par mana karna bewakoofi hogi — {amt} pakka!',
      'Gaadi bhi pasand, daam bhi manzoor — {amt}!','Chalo aaj ka din shubh hai — {amt} me le chala.'
    ],
    rejects: [
      'Nahi bhaiya, itne me baat nahi banegi.','Mera budget yahan khatm hota hai, chalta hoon.',
      'Sochna padega — itna upar nahi ja sakta.','Dil to hai par jeb mana kar rahi hai.',
      'Koi aur gaadi dikhao isse sasti wali.','Abhi nahi — daam ghato to wapas aaunga.',
      'Maza nahi aaya daam me, rehne do.','Ghar walo se pooch ke aata hoon (shayad hi aau).'
    ],
    walkaways: [
      'Bas, mera sabr jawab de gaya. Chalta hoon.','Itni behes ke baad bhi nahi — deal khatam.',
      'Time barbad ho gaya mera. Ram Ram.','Tum apni gaadi rakho, mai chala.'
    ],
    persona: {
      family: ['Family ke liye chahiye — safety sabse pehle.','Baccho ke school aur ghumne ka kaam hai.','Biwi ne kaha hai bharosemand gaadi lena.','Boot me poora samaan aana chahiye.','Mileage accha ho to ghar ka budget bacha rahega.','Airbag aur brake pakke hone chahiye.','Dadi ko bhi baithna hai — seat aaram-dayak ho.','Har mahine gaon jana hota hai, mazboot gaadi chahiye.'],
      mileage: ['Taxi me chalegi — mileage hi sab kuch hai.','Roz 200 km ka hisaab hai, engine pakka chahiye.','CNG jaisi kamai wali gaadi banao.','Permit aur paper saaf hone chahiye.','Maintenance sasta pade to hi kamai bachegi.','Tyre aur brake mazboot — sawari ki jaan ka sawal hai.','AC chalna chahiye, sawari khush to rating khush.','Raat ki duty bhi hoti hai — light pakki honi chahiye.'],
      style: ['Dikhne me full attitude hona chahiye!','Dost log dekh ke jal jaye aisi gaadi do.','Rang chamakta ho, photo me mast aaye.','Music system dum-daar hona chahiye.','Alloy aur look hi to sab hai mere liye.','College me entry maarni hai is gaadi se.','Purani ho par purani lage nahi.','Neeche wali light (neon) lagi ho to aur maza.'],
      premium: ['Mujhe class chahiye, sasta sauda nahi.','Gaadi me woh baat ho jo bheed me alag dikhe.','Interior ki quality par koi compromise nahi.','Gold jaisi finishing ho to dil khush.','Mere mehmano ko impress karna hai.','Daam zyada ho par cheez rajaon wali ho.','Service record saaf ho — premium gaadi, premium hisaab.','Ye gaadi meri image se match honi chahiye.'],
      collector: ['Original haalat wali gaadi ki keemat samajhta hoon mai.','Ye model ab milta kahan hai — rare cheez hai.','Collection me ye khaali jagah bharegi.','Purane zamane ki shaan hai is gaadi me.','Engine number matching ho to daam aur dunga.','Isko sambhal ke rakhunga — museum jaisi dekhbhal hogi.','Saal purani hai isiliye to khaas hai.','Aisi gaadi dobara nahi milegi, ye mai jaanta hoon.'],
      dealer: ['Mai bhi isi line me hoon — dealer ko dealer wala rate do.','Aage bechna hai mujhe, margin rakho thoda.','Wholesale rate lagega to do gaadi le lu.','Condition jo hai so hai, daam usi hisaab ka.']
    },
    sellerOpen: [
      'Ye lo gaadi, {theme} hai bas. Daam {ask}, lena hai to bolo.','Gaadi saamne khadi hai, dekh lo pehle — daam {ask}.',
      'Bhai, {ask} se ek rupya kam nahi socha tha maine.','Purani hai par dil ki hai — {ask} me de raha hoon.',
      'Jaldi nikaalni hai gaadi, {ask} lagaya hai.','Dekho pehle test karke, daam {ask} baad me behes karna.',
      'Gaadi ki haalat jo hai saamne hai — {ask} final jaisa hi hai.','Do log aur dekh ke gaye hain, {ask} me jo pehle de de uski.',
      'Kabadi to {ask} se kam de raha tha, tum grahak ho isliye bata raha hoon.','{ask} — isme mera bhi dil dukha hai itna kam lagate hue.'
    ],
    sellerCounter: [
      'Itna kam nahi hoga bhai, {amt} de do, pakka deal.','Dekho gaadi dekh lo pehle, {amt} last samjho.',
      'Arre itne me to mai khud rakh lu. {amt} karo, baat khatam.','Dil par patthar rakh ke {amt} — isse neeche mat girao.',
      'Tum grahak acche lage, isliye {amt} tak aaya hoon.','{amt} me de dunga, par ek shart — abhi cash.',
      'Behen-bhai wala rate — {amt}, ab zyada mat khicho.','{amt} sun ke mera mann to nahi, par deal ke liye maan raha hoon.',
      'Aakhri daam {amt} — iske baad mai chup ho jaunga.','{amt} karo aur gaadi le jao, khush raho.',
      'Maine bhi loan chukana hai — {amt} se kam me ghaata hoga.','Chalo tumhare liye khaas — {amt} final.'
    ],
    sellerAccept: [
      'Chalo, tumne dil se kaha — {amt} me pakka!','Theek hai, {amt} me le jao. Khush raho!',
      'Deal! {amt} — paisa do, gaadi tumhari.','Tumhari kismat acchi hai, {amt} me maan gaya mai.',
      'Chalo grahak khush to hum khush — {amt} final.','{amt} me de di — ab iski dekhbhal acche se karna.'
    ],
    sellerReject: [
      'Nahi bhai, itne me to kabadi bhi zyada dega.','Ye daam sun ke dil dukhta hai, kuch aur badhao.',
      'Mazak kar rahe ho kya? Gaadi ki keemat samjho.','Itne me to sirf tyre aayenge iske.',
      'Tum time-pass karne aaye ho lagta hai.','Daam thoda izzat wala lagao phir baat karte hain.'
    ],
    auction: [
      'Boli garam ho rahi hai!','Ye wala peeche hatne wala nahi lagta!','Waah, do bidders me jung chhid gayi!',
      'Hammer girne wala hai…','Is gaadi par to sabki nazar hai!','Boli aasman chhoo rahi hai!',
      'Ek aur boli — kaun dega zyada?','Jeb dhili ho rahi hai bidders ki!','Aakhri mauka, boli badhao!',
      'Collector sahab chup baithe hain — bada daav khelenge lagta hai.','Ye boli to record tod degi!','Sannata chha gaya — sab saans roke baithe hain.'
    ],
    tarzan: [
      'Arre! Ye to wahi Taarzan wali gaadi hai! Film wali!','Bachpan ki yaadein taaza ho gayi — ye wahi wonder car hai!',
      'Ye gaadi to khud chalti thi film me! Asli me dekh ke dil khush.','Taarzan! Iske liye to mai kuch bhi de du, ye sirf gaadi nahi, jazbaat hai.',
      'Mere bacche is gaadi ke deewane hain — ye wahi wali hai na?'
    ],
    reviews: [
      'Gaadi jaisi boli thi waisi hi nikli — 5 star dealer!','Daam me thoda khicha gaya par gaadi solid hai.',
      'Dealer ne saari kharabiyaan pehle hi bata di thi, imaandaar banda.','Gaadi leke ghar gaya, sab khush hain. Shukriya!',
      'Ek part jald kharab ho gaya, par dealer ne baat suni.','Agli gaadi bhi yahin se lunga, bharosa ban gaya.',
      'Behes bahut hui par ant me deal acchi mili.','Gaadi ki condition photo se bhi acchi nikli!'
    ]
  };
  // Unique combination count (ek aam 3-round negotiation ke saare sambhav raaste):
  var DLG_COUNT = DLG.openers.length * DLG.compliments.length * 8 /*persona avg*/ *
    DLG.counters.length * (DLG.priceHigh.length + DLG.priceFair.length + DLG.priceLow.length) *
    (DLG.accepts.length + DLG.rejects.length);

  return { MODELS:MODELS, PARTS:PARTS, PAINTS:PAINTS, SELLERS:SELLERS, DLG:DLG, DLG_COUNT:DLG_COUNT,
           CUSTOMERS:CUSTOMERS, FAULT_THEMES:FAULT_THEMES, XR_EXTRA:XR_EXTRA,
           bookValue:bookValue, valueOf:valueOf, carAvgCondition:carAvgCondition,
           partNewCost:partNewCost, diagnose:diagnose, MOD_VALUE:MOD_VALUE };
})();
