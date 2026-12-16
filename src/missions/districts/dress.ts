import type { BuildingDef, RoofStyle } from '../../sim/types';
import type { House } from './types';

// How a shared parcel is built on one map. Geometry stays in the block; the
// dress is the local architecture: mass, roof, and wall.
export interface Dress {
  style: BuildingDef['style'];
  wallColor: string;
  roofColor: string;
  roof: RoofStyle;
  roofMaterial: NonNullable<BuildingDef['roofMaterial']>;
  wallMaterial: NonNullable<BuildingDef['wallMaterial']>;
  wallHeight: number;
}

const tenement = (wallHeight = 5, roof: RoofStyle = 'hip'): Dress => ({
  style: 'mietskaserne',
  wallColor: '#7d5646',
  roofColor: '#3c4450',
  roof,
  roofMaterial: 'slate',
  wallMaterial: 'brick',
  wallHeight,
});

const shed = (wallColor: string, roofMaterial: Dress['roofMaterial'], wallHeight: number): Dress => ({
  style: 'rail_shed',
  wallColor,
  roofColor: roofMaterial === 'corrugated' ? '#5a5348' : '#6a4030',
  roof: 'gable',
  roofMaterial,
  wallMaterial: 'brick',
  wallHeight,
});

const civic = (wallHeight: number): Dress => ({
  style: 'civic_block',
  wallColor: '#e4dccb',
  roofColor: '#3a424c',
  roof: 'hip',
  roofMaterial: 'slate',
  wallMaterial: 'plaster',
  wallHeight,
});

const timber = (wallHeight: number, roofMaterial: Dress['roofMaterial'] = 'tiles'): Dress => ({
  style: 'guardhouse',
  wallColor: '#a68458',
  roofColor: roofMaterial === 'corrugated' ? '#6a6560' : '#6b4a32',
  roof: 'gable',
  roofMaterial,
  wallMaterial: 'planks',
  wallHeight,
});

const shopfront = (): Dress => ({
  style: 'guardhouse',
  wallColor: '#efe4cf',
  roofColor: '#8d4a38',
  roof: 'hip',
  roofMaterial: 'tiles',
  wallMaterial: 'plaster',
  wallHeight: 3.6,
});

const yard = (parcel: string, house: House): Dress | null => {
  const industrial = house === 'hangar' || house === 'shed';
  if (parcel === 'Rolling Mill') return industrial ? shed('#4e3832', 'corrugated', 6.2) : tenement(4.2, 'gable');
  if (parcel === 'Canal Depot') return industrial ? shed('#5e4036', 'tiles', house === 'hangar' ? 5.8 : 4.6) : house === 'hut' ? timber(3) : tenement(4, 'gable');
  if (parcel === 'Tram Works' || parcel === 'Cable Yard' || parcel === 'Switch House' || parcel === 'Boxcar Siding') {
    if (industrial) return shed('#6a4538', 'tiles', house === 'hangar' ? 5.8 : 4.6);
    if (house === 'hut') return timber(3);
    return tenement(4, 'gable');
  }
  return null;
};

// East Berlin, 1952. Brick tenement courts, tram and rail sheds, one pale
// telegraph office, timber only in the park and the allotments.
const berlin = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Tram Works' && index === 0) return shed('#6a4538', 'tiles', 5.8);
  const fromYard = yard(parcel, house);
  if (fromYard) return fromYard;
  if (parcel === 'East Telegraph Office') {
    if (index === 0) return civic(5.6);
    if (house === 'hut') return timber(2.8);
    return tenement(4.2, 'gable');
  }
  if (parcel === 'Wiesenweg' || parcel === 'Brick Court') {
    if (house === 'hut') return timber(2.8);
    return tenement(house === 'shop' ? 4.4 : 5, index % 2 ? 'gable' : 'hip');
  }
  if (parcel === 'Old Brewery') {
    if (index === 0 || house === 'hangar') return shed('#5a342c', 'tiles', 6);
    if (house === 'hut' || house === 'shed') return timber(3.2);
    return tenement(4.6, 'gable');
  }
  if (parcel === 'Sunday Market') {
    if (house === 'hangar' || index === 0) return shed('#7a5344', 'tiles', 5.2);
    return shopfront();
  }
  if (parcel === 'Park Lodge') return timber(index === 0 ? 4.2 : 3.1);
  if (parcel === 'Allotments') {
    if (house === 'hangar' || house === 'shed') return timber(3.6, 'corrugated');
    return timber(house === 'home' ? 3.8 : 2.8);
  }
  if (parcel === 'Night Repair Crew') {
    if (house === 'hangar' || house === 'shed') return shed('#5c4638', 'corrugated', 4.8);
    if (house === 'hut') return timber(3);
    return tenement(3.8, 'gable');
  }
  if (parcel.replace(/[’‘]/g, "'") === "Signalmen's Row") {
    if (house === 'hangar') return shed('#6a4538', 'tiles', 4.4);
    if (house === 'hut') return timber(2.8);
    return tenement(3.8, 'gable');
  }
  return tenement();
};

const canvasHut = (wallHeight: number): Dress => ({
  style: 'guardhouse',
  wallColor: '#d9d2bc',
  roofColor: '#6d5a3e',
  roof: 'gable',
  roofMaterial: 'tiles',
  wallMaterial: 'plaster',
  wallHeight,
});

const nissen = (wallColor: string): Dress => ({
  style: 'quonset',
  wallColor,
  roofColor: '#6e726c',
  roof: 'none',
  roofMaterial: 'corrugated',
  wallMaterial: 'concrete',
  wallHeight: 3.2,
});

// Panmunjom, July 1953. Canvas huts and Nissen huts around the tents,
// timber farms, a corrugated rations store, and a gravel-cut shed.
const chalk = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Gravel Cut') {
    return {
      style: 'guardhouse',
      wallColor: '#9a9084',
      roofColor: '#5c5854',
      roof: 'gable',
      roofMaterial: 'corrugated',
      wallMaterial: house === 'hut' ? 'planks' : 'concrete',
      wallHeight: house === 'hangar' ? 4.4 : 3.3,
    };
  }
  if (parcel === 'Pine Farm' || parcel === 'Threshing Floor' || parcel === 'Plum Orchard') {
    return timber(house === 'hangar' ? 4 : house === 'home' ? 3.6 : 2.9, house === 'hangar' || house === 'shed' ? 'corrugated' : 'tiles');
  }
  if (parcel === 'Rations Depot' && (house === 'hangar' || house === 'shed' || index === 0)) return nissen('#9aa0a6');
  if (index === 0 && (parcel.endsWith('Camp') || parcel === 'Neutral Delegation' || parcel === 'East Pickets' || parcel === 'Rear Camp')) {
    return nissen('#7d8268');
  }
  if (house === 'hangar') return nissen('#8d9284');
  return canvasHut(house === 'hut' ? 2.7 : index === 0 ? 3.8 : 3.3);
};

const stucco = (wallHeight = 4.8, roof: RoofStyle = 'hip'): Dress => ({
  style: 'ringstrasse',
  wallColor: '#efe4d0',
  roofColor: '#9c3a2c',
  roof,
  roofMaterial: 'tiles',
  wallMaterial: 'plaster',
  wallHeight,
});

const viennaCivic = (wallHeight: number, roofColor: string): Dress => ({
  style: 'ring_hall',
  wallColor: '#f3ecdf',
  roofColor,
  roof: 'hip',
  roofMaterial: 'tiles',
  wallMaterial: 'plaster',
  wallHeight,
});

// Vienna. Stucco blocks and red tile, a clock on the post and the registry,
// a copper-green bath house, a brick coal stage, a timber boathouse.
const vienna = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Postal Hall' && index === 0) return viennaCivic(5.4, '#8d3a2e');
  if (parcel === 'Schwedenplatz Registry' && index === 0) return viennaCivic(5.2, '#8d3a2e');
  if (parcel === 'South Baths' && index === 0) return viennaCivic(4.8, '#3f6b62');
  if ((parcel === 'Coal Stage' || parcel === 'Municipal Stores') && (house === 'hangar' || house === 'shed' || index === 0)) {
    return shed(parcel === 'Coal Stage' ? '#5c4038' : '#6a5348', parcel === 'Coal Stage' ? 'tiles' : 'corrugated', 5.1);
  }
  if (parcel === 'Boathouse') return timber(index === 0 ? 3.8 : 3);
  if (parcel === 'Fish Market' || parcel === 'Nasch Lane' || parcel === 'Ferry Arcade') {
    return {
      style: 'guardhouse',
      wallColor: '#f3ead8',
      roofColor: '#a34534',
      roof: 'hip',
      roofMaterial: 'tiles',
      wallMaterial: 'plaster',
      wallHeight: index === 0 ? 4.4 : 3.5,
    };
  }
  return stucco(house === 'hut' ? 3.2 : 4.8, index % 2 ? 'gable' : 'hip');
};

const tongLau = (wallHeight = 4.2): Dress => ({
  style: 'colonial_shophouse',
  wallColor: '#e6d3b0',
  roofColor: '#8d3a2c',
  roof: 'hip',
  roofMaterial: 'tiles',
  wallMaterial: 'plaster',
  wallHeight,
});

const godown = (wallHeight = 5.6): Dress => ({
  style: 'harbour_warehouse',
  wallColor: '#7a5a44',
  roofColor: '#3a342c',
  roof: 'gable',
  roofMaterial: 'corrugated',
  wallMaterial: 'brick',
  wallHeight,
});

const casemate = (): Dress => ({
  style: 'coastal_casemate',
  wallColor: '#5e6a6d',
  roofColor: '#2c3538',
  roof: 'flat',
  roofMaterial: 'concrete',
  wallMaterial: 'concrete',
  wallHeight: 4.2,
});

// Kowloon, 1956. Tong lau on the lanes, brick godowns on the piers, a casemate at the pilot house.
const hongKong = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Pilot House' && index === 0) return casemate();
  if (house === 'hangar' || house === 'shed' || parcel === 'Tea Wharf' || parcel === 'Salt Pier' || parcel === 'Slipway' || parcel === 'Ropewalk') {
    return godown(house === 'hut' ? 3.4 : house === 'hangar' || index === 0 ? 5.8 : 4.6);
  }
  return tongLau(index === 0 ? 4.6 : 3.8);
};

const desertFlat = (wallHeight: number, wallColor = '#c4b49a', wallMaterial: Dress['wallMaterial'] = 'concrete'): Dress => ({
  style: 'concrete_bloc',
  wallColor,
  roofColor: '#8a7d6c',
  roof: 'flat',
  roofMaterial: 'concrete',
  wallMaterial,
  wallHeight,
});

const pumpHall = (wallHeight: number): Dress => ({
  style: 'pump_hall',
  wallColor: '#cabbab',
  roofColor: '#8a7b68',
  roof: 'flat',
  roofMaterial: 'concrete',
  wallMaterial: 'concrete',
  wallHeight,
});

// Syrian pumping station. Pipe halls and a stack, plaster courts, Nissen huts for the drillers.
const jackIron = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Date Garden' || parcel === 'Olive Grove' || parcel === 'Caravanserai') {
    return desertFlat(index === 0 ? 4.2 : 3.2, '#e4d2b0', 'plaster');
  }
  if (parcel === 'Survey Camp' || parcel === 'Drillers Camp') {
    return index === 0 || house === 'hangar' ? nissen('#c2b48a') : desertFlat(3.1, '#b7a88e', 'concrete');
  }
  if (parcel === 'Salt Quarry' || parcel === 'West Cut') {
    return { ...desertFlat(house === 'hangar' ? 4.2 : 3.2, '#b3a48c'), roofMaterial: 'corrugated', roofColor: '#6e6860' };
  }
  return pumpHall(parcel === 'Meter House' && index === 0 ? 5.2 : house === 'hangar' ? 5.6 : 4);
};

const casbahHouse = (wallHeight = 3.8): Dress => ({
  style: 'casbah',
  wallColor: '#f4ecdc',
  roofColor: '#f4efe4',
  roof: 'flat',
  roofMaterial: 'concrete',
  wallMaterial: 'plaster',
  wallHeight,
});

// Algiers casbah, 1957. White flat roofs and high small windows. Nothing pitched.
const limeRoof = (parcel: string, _house: House, index: number): Dress => {
  if (parcel === 'Lime Kilns' || parcel === 'Tanners Row') return casbahHouse(index === 0 ? 4.4 : 3.2);
  if ((parcel === 'Court of Cisterns' || parcel === 'Lower Gate' || parcel === 'East Bindery') && index === 0) return casbahHouse(4.8);
  return casbahHouse(index === 0 ? 4.2 : 3.5);
};

const slab = (wallHeight = 4.6, wallColor = '#b7b3ac'): Dress => ({
  style: 'plattenbau',
  wallColor,
  roofColor: '#8d9298',
  roof: 'flat',
  roofMaterial: 'concrete',
  wallMaterial: 'concrete',
  wallHeight,
});

const plant = (wallHeight: number): Dress => ({
  style: 'concrete_bloc',
  wallColor: '#9aa3a8',
  roofColor: '#7e878c',
  roof: 'flat',
  roofMaterial: 'concrete',
  wallMaterial: 'concrete',
  wallHeight,
});

const damHall = (wallHeight: number): Dress => ({
  style: 'dam_hall',
  wallColor: '#8b9498',
  roofColor: '#6e787c',
  roof: 'flat',
  roofMaterial: 'concrete',
  wallMaterial: 'concrete',
  wallHeight,
});

// Bratsk cofferdam. A hoist frame on the plant halls, a timber ferry hut, Nissen huts at the camp.
const coffer = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Woodcutters' || parcel === 'Ferry Hut') return { ...timber(index === 0 ? 3.6 : 2.9), roof: 'gable' };
  if (parcel === 'Dish Watch' || parcel === 'Shingle Camp') return index === 0 ? nissen('#9aa3a6') : plant(3.2);
  return damHall(house === 'hangar' || index === 0 ? 6.2 : 4.4);
};

const bunker = (wallHeight = 3.4): Dress => ({
  style: 'arctic_bunker',
  wallColor: '#8e99a3',
  roofColor: '#d5dde4',
  roof: 'flat_snow',
  roofMaterial: 'concrete',
  wallMaterial: 'concrete',
  wallHeight,
});

// Severny station. Bunkers, Nissen huts, and a few snow-roofed timber huts.
const arctic = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Weather Huts' || parcel === 'Tide Gauge') return { ...timber(index === 0 ? 3.4 : 2.8), roof: 'flat_snow', roofMaterial: 'concrete', roofColor: '#e4edf4' };
  if (parcel === 'Snowcat Shed' || parcel === 'Store Floe' || parcel === 'Ice Station' || parcel === 'Winter Anchorage') {
    return house === 'hangar' || house === 'shed' || index === 0 ? nissen('#d5dde6') : bunker(3.2);
  }
  if (parcel === 'Ice School' || parcel === 'Rescue Camp') return index === 0 ? nissen('#c5d0da') : bunker();
  return bunker(house === 'office' || index === 0 ? 3.8 : 3.2);
};

const stalinist = (wallHeight = 5, wallColor = '#d2cdc2'): Dress => ({
  style: 'stalinist',
  wallColor,
  roofColor: '#6e4a3a',
  roof: 'hip',
  roofMaterial: 'tiles',
  wallMaterial: 'plaster',
  wallHeight,
});

// Moscow, May Day 1960. Pale pilaster blocks and a tile roof, grey plant sheds behind them.
const moscow = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Engine Shop' || parcel === 'Repair Shed' || parcel === 'Tram Depot' || parcel === 'Freight Yard' || parcel === 'Parcel Office' || parcel === 'Paint Stores' || parcel === 'Transfer Hall' || parcel === 'East Barracks') {
    return plant(house === 'hangar' || index === 0 ? 5.6 : 4);
  }
  return stalinist(index === 0 ? 5.8 : 4.8, parcel === 'Pioneer Hall' || parcel === 'Cinema' ? '#e6e0d2' : '#d2cdc2');
};

const tropicalHouse = (wallHeight: number): Dress => ({
  style: 'guardhouse',
  wallColor: '#f0e2c4',
  roofColor: '#8d4030',
  roof: 'hip',
  roofMaterial: 'tiles',
  wallMaterial: 'plaster',
  wallHeight,
});

// Sagua la Grande. A brick sugar mill, tile-roof houses, and field huts in the cane.
const cane = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Sugar Mill' || parcel === 'Molasses Stores') {
    return {
      style: 'sugar_mill',
      wallColor: '#7a5344',
      roofColor: '#5a5348',
      roof: 'gable',
      roofMaterial: 'corrugated',
      wallMaterial: 'brick',
      wallHeight: house === 'hangar' || index === 0 ? 6.4 : 4.6,
    };
  }
  if (parcel === 'Limestone Cut') return { ...plant(3.4), roofMaterial: 'corrugated', roofColor: '#6e6860', wallColor: '#c8bfa8' };
  if (parcel === 'West Clearing' || parcel === 'Field Camp') return index === 0 || house === 'hangar' ? nissen('#c2b48a') : canvasHut(2.8);
  if (parcel === 'Hillside Villa' || parcel === 'River House') return tropicalHouse(index === 0 ? 4.4 : 3.4);
  if (parcel === 'Weigh House') return plant(index === 0 ? 4.6 : 3.4);
  if (parcel === 'Radio Farm' || parcel === 'Hilltop Post') return plant(3.2);
  return tropicalHouse(house === 'home' ? 3.8 : 3.1);
};

const ochre = (wallHeight = 4.4, roof: RoofStyle = 'hip'): Dress => ({
  style: 'calle',
  wallColor: '#e4c48a',
  roofColor: '#9c3a2c',
  roof,
  roofMaterial: 'tiles',
  wallMaterial: 'plaster',
  wallHeight,
});

// Venice in flood. Ochre calle houses, a brick arsenal gate, timber boatyards.
const venice = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Arsenal Gate' && index === 0) return { ...tenement(5.2, 'gable'), wallColor: '#7a5344' };
  if (parcel === 'Music School' && index === 0) return { ...viennaCivic(5, '#8d3a2e'), wallColor: '#f3e6d0' };
  if (parcel === 'Theatre' && index === 0) return viennaCivic(4.8, '#6e2e38');
  if (parcel === 'Old Ferry' || parcel === 'Boatbuilders' || parcel === 'Salt Quay' || parcel === 'Shipwrights') {
    return house === 'hangar' || house === 'shed' || index === 0 ? godown(4.8) : timber(3.2);
  }
  return ochre(house === 'hut' ? 3.2 : index === 0 ? 4.8 : 4.2, index % 2 ? 'gable' : 'hip');
};

// Chop gauge-change yard. Brick engine sheds and a timber orchard. No tenement courts.
const chop = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Orchards') return timber(house === 'home' ? 3.6 : 3, house === 'hangar' || house === 'shed' ? 'corrugated' : 'tiles');
  if (parcel === 'Track Gang') return index === 0 ? nissen('#8d9284') : canvasHut(2.8);
  if (parcel === 'Signal Lodge' || parcel === 'Line Relay' || parcel === 'Yard Telephone') {
    return {
      style: 'guardhouse',
      wallColor: '#7a5344',
      roofColor: '#5c4034',
      roof: 'gable',
      roofMaterial: 'tiles',
      wallMaterial: 'brick',
      wallHeight: index === 0 ? 3.8 : 3.2,
    };
  }
  if (parcel === 'Ballast Pit') return { ...plant(3.4), roofMaterial: 'corrugated', roofColor: '#5c5854', wallColor: '#9a9084' };
  return {
    style: 'pit_shed',
    wallColor: '#6a4538',
    roofColor: '#5c4034',
    roof: 'gable',
    roofMaterial: 'tiles',
    wallMaterial: 'brick',
    wallHeight: house === 'hangar' || index === 0 ? 5.6 : 4.2,
  };
};

// Bornholmer Strasse, 1989. Panel flats and a slab post office, not the 1952 tenements.
const opening = (parcel: string, house: House, index: number): Dress => {
  if (parcel === 'Allotment Hall') return timber(index === 0 ? 3.8 : 3.1);
  if (parcel === 'Coach Yard') return plant(house === 'hangar' || index === 0 ? 5.2 : 3.8);
  if (parcel === 'Tram Loop' || parcel === 'Flea Market' || parcel === 'Bread Shops' || parcel === 'Laundry Lane') {
    return plant(index === 0 ? 4.2 : 3.4);
  }
  return slab(parcel === 'Post Office' || parcel === 'Pool Hall' ? 5.4 : index === 0 ? 5 : 4.4, parcel === 'Kastanien Dressmakers' ? '#c8c2b4' : '#b7b3ac');
};

export const dressBuilding = (missionId: string, parcel: string, house: House, index: number): Dress | null => {
  if (missionId === 'm1_berlin_1952') return berlin(parcel, house, index);
  if (missionId === 'm_chalk_line') return chalk(parcel, house, index);
  if (missionId === 'm_sector_coin') return vienna(parcel, house, index);
  if (missionId === 'm2_hong_kong_1956') return hongKong(parcel, house, index);
  if (missionId === 'm_jack_iron') return jackIron(parcel, house, index);
  if (missionId === 'm_lime_roof') return limeRoof(parcel, house, index);
  if (missionId === 'm_coffer_pit') return coffer(parcel, house, index);
  if (missionId === 'm3_arctic_1959') return arctic(parcel, house, index);
  if (missionId === 'm_diesel_hall') return moscow(parcel, house, index);
  if (missionId === 'm_cane_reel') return cane(parcel, house, index);
  if (missionId === 'm_tide_step') return venice(parcel, house, index);
  if (missionId === 'm_gauge_pit') return chop(parcel, house, index);
  if (missionId === 'm_the_opening') return opening(parcel, house, index);
  return null;
};
