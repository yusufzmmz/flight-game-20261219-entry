// Otterwing Atlas data: every aircraft, sortie, airfield, refit and feat is named,
// so the scale the title promises is the scale the hangar board actually lists.
export const TITLE = 'OTTERWING ATLAS';
export const TAGLINE = '8 aircraft · 12 sorties · 74 rings · 6 airfields · 4 modes';

export const AIRCRAFT = [
  { name: 'Otter Pup', role: 'trainer', speed: 118, turn: 1.15, climb: 1.0, fuel: 70, hull: 80, cargo: 2, color: '#e8b13c', trim: '#8c3b1d', unlock: 0 },
  { name: 'Kestrel Post', role: 'mail runner', speed: 142, turn: 1.05, climb: 1.1, fuel: 85, hull: 85, cargo: 3, color: '#d94f30', trim: '#f4e3c1', unlock: 0 },
  { name: 'Mole Cargo', role: 'heavy hauler', speed: 108, turn: 0.78, climb: 0.82, fuel: 130, hull: 140, cargo: 8, color: '#5d7d4f', trim: '#e9e2c8', unlock: 3 },
  { name: 'Heron Medic', role: 'rescue floatplane', speed: 126, turn: 0.95, climb: 1.05, fuel: 100, hull: 105, cargo: 4, color: '#eef2f0', trim: '#c22f3d', unlock: 6 },
  { name: 'Falcon Relay', role: 'ring racer', speed: 178, turn: 1.3, climb: 1.25, fuel: 75, hull: 70, cargo: 1, color: '#27548f', trim: '#f2c94c', unlock: 9 },
  { name: 'Badger Survey', role: 'storm mapper', speed: 134, turn: 0.9, climb: 1.15, fuel: 150, hull: 125, cargo: 5, color: '#6b4f8f', trim: '#ffd166', unlock: 12 },
  { name: 'Albatross Longhaul', role: 'coast freighter', speed: 152, turn: 0.82, climb: 0.95, fuel: 190, hull: 150, cargo: 10, color: '#2a9d8f', trim: '#f4f1de', unlock: 16 },
  { name: 'Nightjar Ace', role: 'dusk interceptor', speed: 196, turn: 1.45, climb: 1.4, fuel: 95, hull: 90, cargo: 2, color: '#232946', trim: '#eebbc3', unlock: 20 },
];

export const AIRFIELDS = [
  { name: 'Bramble Field', x: 0, y: 0, biome: 'farmland' },
  { name: 'Saltmarsh Strip', x: 4200, y: -2600, biome: 'coast' },
  { name: 'Copperpine Camp', x: -5200, y: -3800, biome: 'pine forest' },
  { name: 'Lantern Quay', x: 6800, y: 2400, biome: 'harbour town' },
  { name: 'Violet Mesa', x: -6400, y: 4200, biome: 'mesa desert' },
  { name: 'Frostbell Lake', x: 900, y: 7600, biome: 'lake ice' },
];

// type: rings | delivery | rescue | landing | storm | race
export const SORTIES = [
  { name: 'First Post over Bramble', from: 0, to: 0, type: 'rings', rings: 6, cargo: 0, wind: 4, storm: 0, reward: 220, par: 95, brief: 'Thread 6 gold rings, then land home.' },
  { name: 'Saltmarsh Medicine Run', from: 0, to: 1, type: 'delivery', rings: 3, cargo: 3, wind: 8, storm: 0, reward: 340, par: 130, brief: 'Drop 3 medicine crates on the marsh target.' },
  { name: 'Copperpine Timber Survey', from: 0, to: 2, type: 'rings', rings: 8, cargo: 0, wind: 10, storm: 0, reward: 420, par: 150, brief: 'Survey 8 canopy rings above the pines.' },
  { name: 'Lantern Quay Letter Drop', from: 1, to: 3, type: 'delivery', rings: 4, cargo: 4, wind: 12, storm: 1, reward: 560, par: 160, brief: 'Four letter sacks onto the quay, squall rising.' },
  { name: 'Frostbell Rescue Flare', from: 3, to: 5, type: 'rescue', rings: 3, cargo: 2, wind: 14, storm: 1, reward: 680, par: 170, brief: 'Mark the stranded sled team with 2 flares.' },
  { name: 'Violet Mesa Crosswind School', from: 2, to: 4, type: 'landing', rings: 4, cargo: 0, wind: 22, storm: 0, reward: 640, par: 150, brief: 'Crab into a 22 kt crosswind and grease it.' },
  { name: 'Storm Front: Glass Squall', from: 4, to: 1, type: 'storm', rings: 7, cargo: 2, wind: 26, storm: 2, reward: 900, par: 190, brief: 'Outrun the Glass Squall front to the coast.' },
  { name: 'Harbour Ring Regatta', from: 3, to: 3, type: 'race', rings: 10, cargo: 0, wind: 9, storm: 0, reward: 820, par: 140, brief: 'Ten harbour rings against the clock.' },
  { name: 'Night Post to Frostbell', from: 0, to: 5, type: 'delivery', rings: 5, cargo: 5, wind: 16, storm: 1, reward: 980, par: 210, brief: 'Five night parcels, lit instruments only.' },
  { name: 'Mesa–Quay Heavy Haul', from: 4, to: 3, type: 'delivery', rings: 4, cargo: 8, wind: 15, storm: 0, reward: 1100, par: 220, brief: 'Eight copper crates: heavy means slow turns.' },
  { name: 'Storm Front: Iron Hail', from: 5, to: 0, type: 'storm', rings: 8, cargo: 3, wind: 32, storm: 3, reward: 1400, par: 230, brief: 'Iron Hail is closing the valley. Divert or land.' },
  { name: 'Atlas Crown: Six Fields', from: 0, to: 0, type: 'race', rings: 12, cargo: 4, wind: 18, storm: 2, reward: 2000, par: 300, brief: 'The crown route: every field, every skill.' },
];

export const MODES = [
  { name: 'Career Sorties', key: '1', note: '12 named sorties, stars unlock 8 aircraft' },
  { name: 'Ring Trial', key: '2', note: '12-ring trial, pure throttle-and-turn discipline' },
  { name: 'Storm Rescue', key: '3', note: 'named storm fronts, flares, hull at risk' },
  { name: 'Landing School', key: '4', note: 'crosswind finals scored on centreline' },
];

export const REFITS = [
  'Brass Compass', 'Long-Range Tank', 'Reinforced Spar', 'Cargo Sling',
  'Storm Glass', 'Feather Prop', 'Ice Skis', 'Rescue Winch',
  'Night Lamps', 'Crab Rudder', 'Survey Camera', 'Otter Paint',
];

export const FEATS = [
  'Ring Streak x5', 'Greased Landing', 'Storm Divert', 'Perfect Drop',
  'Low Pass 40 ft', 'No-Scratch Sortie', 'Tailwind Ace', 'Night Owl',
  'Heavy Hauler', 'Crosswind Crab', 'Flare on Target', 'Atlas Crown',
];

export const STORM_FRONTS = ['Lantern Gale', 'Glass Squall', 'Iron Hail'];
