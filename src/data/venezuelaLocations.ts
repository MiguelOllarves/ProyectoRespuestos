export type VenezuelaRegion =
  | 'Capital y Central'
  | 'Occidente'
  | 'Andes'
  | 'Oriente e Insular'
  | 'Guayana'
  | 'Llanos';

export interface VenezuelaState {
  id: string;
  name: string;
  shortName: string;
  capital: string;
  region: VenezuelaRegion;
  lat: number;
  lng: number;
  cities: string[];
}

export const VENEZUELA_REGIONS: VenezuelaRegion[] = [
  'Capital y Central',
  'Occidente',
  'Andes',
  'Oriente e Insular',
  'Guayana',
  'Llanos',
];

export const VENEZUELA_STATES: VenezuelaState[] = [
  {
    id: 'distrito-capital',
    name: 'Distrito Capital',
    shortName: 'Distrito Capital',
    capital: 'Caracas',
    region: 'Capital y Central',
    lat: 10.4806,
    lng: -66.9036,
    cities: [
      'Caracas',
      'Sabana Grande',
      'La Candelaria',
      'El Paraíso',
      'Av. Roosevelt',
      'Av. Victoria',
      'El Valle',
      'Fuerte Tiuna',
      'Catia',
      'San Bernardino',
      'El Recreo',
      'Montalbán',
      'Caricuao',
      'San Martín',
      '23 de Enero',
    ],
  },
  {
    id: 'miranda',
    name: 'Miranda',
    shortName: 'Edo. Miranda',
    capital: 'Los Teques',
    region: 'Capital y Central',
    lat: 10.3444,
    lng: -67.0432,
    cities: [
      'Chacao',
      'Altamira',
      'Los Palos Grandes',
      'Las Mercedes',
      'El Rosal',
      'Baruta',
      'El Hatillo',
      'La Castellana',
      'Bello Monte',
      'Los Dos Caminos',
      'La California',
      'Boleíta',
      'Petare',
      'Guarenas',
      'Guatire',
      'Los Teques',
      'San Antonio de los Altos',
      'Charallave',
      'Cúa',
      'Ocumare del Tuy',
      'Higuerote',
      'Río Chico',
    ],
  },
  {
    id: 'la-guaira',
    name: 'La Guaira',
    shortName: 'Edo. La Guaira',
    capital: 'La Guaira',
    region: 'Capital y Central',
    lat: 10.599,
    lng: -66.9332,
    cities: [
      'La Guaira',
      'Maiquetía',
      'Catia La Mar',
      'Macuto',
      'Caraballeda',
      'Naiguatá',
      'Carayaca',
    ],
  },
  {
    id: 'carabobo',
    name: 'Carabobo',
    shortName: 'Edo. Carabobo',
    capital: 'Valencia',
    region: 'Capital y Central',
    lat: 10.162,
    lng: -68.0077,
    cities: [
      'Valencia',
      'Guacara',
      'Ciudad Alianza',
      'San Diego',
      'Naguanagua',
      'Los Guayos',
      'Puerto Cabello',
      'Tocuyito',
      'Mariara',
      'San Joaquín',
      'Bejuma',
      'Güigüe',
      'Montalbán',
    ],
  },
  {
    id: 'aragua',
    name: 'Aragua',
    shortName: 'Edo. Aragua',
    capital: 'Maracay',
    region: 'Capital y Central',
    lat: 10.2469,
    lng: -67.5958,
    cities: [
      'Maracay',
      'Turmero',
      'Cagua',
      'La Victoria',
      'El Limón',
      'Palo Negro',
      'Santa Cruz',
      'Villa de Cura',
      'Colonia Tovar',
      'San Mateo',
      'Ocumare de la Costa',
    ],
  },
  {
    id: 'zulia',
    name: 'Zulia',
    shortName: 'Edo. Zulia',
    capital: 'Maracaibo',
    region: 'Occidente',
    lat: 10.6545,
    lng: -71.6406,
    cities: [
      'Maracaibo',
      'San Francisco',
      'Cabimas',
      'Ciudad Ojeda',
      'Lagunillas',
      'Santa Bárbara del Zulia',
      'Machiques',
      'Los Puertos de Altagracia',
      'La Villa del Rosario',
      'Caja Seca',
    ],
  },
  {
    id: 'lara',
    name: 'Lara',
    shortName: 'Edo. Lara',
    capital: 'Barquisimeto',
    region: 'Occidente',
    lat: 10.0678,
    lng: -69.3474,
    cities: [
      'Barquisimeto',
      'Cabudare',
      'Carora',
      'El Tocuyo',
      'Quíbor',
      'Duaca',
      'Sarare',
    ],
  },
  {
    id: 'falcon',
    name: 'Falcón',
    shortName: 'Edo. Falcón',
    capital: 'Coro',
    region: 'Occidente',
    lat: 11.4045,
    lng: -69.6734,
    cities: [
      'Punto Fijo',
      'Coro',
      'Tucacas',
      'Chichiriviche',
      'Dabajuro',
      'Churuguara',
      'Pueblo Nuevo',
    ],
  },
  {
    id: 'yaracuy',
    name: 'Yaracuy',
    shortName: 'Edo. Yaracuy',
    capital: 'San Felipe',
    region: 'Occidente',
    lat: 10.3399,
    lng: -68.7425,
    cities: [
      'San Felipe',
      'Yaritagua',
      'Chivacoa',
      'Nirgua',
      'Cocorote',
      'Aroa',
    ],
  },
  {
    id: 'tachira',
    name: 'Táchira',
    shortName: 'Edo. Táchira',
    capital: 'San Cristóbal',
    region: 'Andes',
    lat: 7.7669,
    lng: -72.225,
    cities: [
      'San Cristóbal',
      'Táriba',
      'Rubio',
      'San Antonio del Táchira',
      'Ureña',
      'La Fría',
      'La Grita',
      'Michelena',
      'Colón',
    ],
  },
  {
    id: 'merida',
    name: 'Mérida',
    shortName: 'Edo. Mérida',
    capital: 'Mérida',
    region: 'Andes',
    lat: 8.5897,
    lng: -71.1561,
    cities: [
      'Mérida',
      'El Vigía',
      'Ejido',
      'Tovar',
      'Mucuchíes',
      'Lagunillas',
      'Bailadores',
    ],
  },
  {
    id: 'trujillo',
    name: 'Trujillo',
    shortName: 'Edo. Trujillo',
    capital: 'Trujillo',
    region: 'Andes',
    lat: 9.3667,
    lng: -70.4369,
    cities: [
      'Valera',
      'Trujillo',
      'Boconó',
      'Sabana de Mendoza',
      'Escuque',
      'Carvajal',
    ],
  },
  {
    id: 'anzoategui',
    name: 'Anzoátegui',
    shortName: 'Edo. Anzoátegui',
    capital: 'Barcelona',
    region: 'Oriente e Insular',
    lat: 10.1362,
    lng: -64.6862,
    cities: [
      'Lechería',
      'Barcelona',
      'Puerto La Cruz',
      'Guanta',
      'El Tigre',
      'Anaco',
      'Cantaura',
      'Clarines',
      'Puerto Píritu',
    ],
  },
  {
    id: 'monagas',
    name: 'Monagas',
    shortName: 'Edo. Monagas',
    capital: 'Maturín',
    region: 'Oriente e Insular',
    lat: 9.7457,
    lng: -63.1832,
    cities: [
      'Maturín',
      'Punta de Mata',
      'Caripe',
      'Caripito',
      'Temblador',
      'Aguasay',
    ],
  },
  {
    id: 'sucre',
    name: 'Sucre',
    shortName: 'Edo. Sucre',
    capital: 'Cumaná',
    region: 'Oriente e Insular',
    lat: 10.4539,
    lng: -64.1783,
    cities: [
      'Cumaná',
      'Carúpano',
      'Güiria',
      'Cumanacoa',
      'Río Caribe',
      'Araya',
    ],
  },
  {
    id: 'nueva-esparta',
    name: 'Nueva Esparta',
    shortName: 'Edo. Nueva Esparta',
    capital: 'La Asunción',
    region: 'Oriente e Insular',
    lat: 11.0333,
    lng: -63.8628,
    cities: [
      'Porlamar',
      'Pampatar',
      'La Asunción',
      'Juan Griego',
      'El Valle del Espíritu Santo',
      'Boca del Río',
      'Isla de Coche',
    ],
  },
  {
    id: 'bolivar',
    name: 'Bolívar',
    shortName: 'Edo. Bolívar',
    capital: 'Ciudad Bolívar',
    region: 'Guayana',
    lat: 8.1292,
    lng: -63.5409,
    cities: [
      'Puerto Ordaz',
      'Ciudad Guayana',
      'San Félix',
      'Ciudad Bolívar',
      'Upata',
      'Santa Elena de Uairén',
      'Caicara del Orinoco',
      'Tumeremo',
    ],
  },
  {
    id: 'amazonas',
    name: 'Amazonas',
    shortName: 'Edo. Amazonas',
    capital: 'Puerto Ayacucho',
    region: 'Guayana',
    lat: 5.6639,
    lng: -67.6236,
    cities: [
      'Puerto Ayacucho',
      'San Fernando de Atabapo',
      'Maroa',
      'San Carlos de Río Negro',
    ],
  },
  {
    id: 'delta-amacuro',
    name: 'Delta Amacuro',
    shortName: 'Edo. Delta Amacuro',
    capital: 'Tucupita',
    region: 'Guayana',
    lat: 9.0622,
    lng: -62.05,
    cities: ['Tucupita', 'Pedernales', 'Curiapo', 'Sierra Imataca'],
  },
  {
    id: 'barinas',
    name: 'Barinas',
    shortName: 'Edo. Barinas',
    capital: 'Barinas',
    region: 'Llanos',
    lat: 8.6226,
    lng: -70.2075,
    cities: [
      'Barinas',
      'Socopó',
      'Barinitas',
      'Santa Bárbara de Barinas',
      'Sabaneta',
      'Ciudad Bolivia',
    ],
  },
  {
    id: 'portuguesa',
    name: 'Portuguesa',
    shortName: 'Edo. Portuguesa',
    capital: 'Guanare',
    region: 'Llanos',
    lat: 9.0418,
    lng: -69.742,
    cities: [
      'Acarigua',
      'Araure',
      'Guanare',
      'Turén',
      'Ospino',
      'Biscucuy',
    ],
  },
  {
    id: 'guarico',
    name: 'Guárico',
    shortName: 'Edo. Guárico',
    capital: 'San Juan de los Morros',
    region: 'Llanos',
    lat: 9.9115,
    lng: -67.3538,
    cities: [
      'San Juan de los Morros',
      'Calabozo',
      'Valle de la Pascua',
      'Zaraza',
      'Altagracia de Orituco',
      'Tucupido',
    ],
  },
  {
    id: 'cojedes',
    name: 'Cojedes',
    shortName: 'Edo. Cojedes',
    capital: 'San Carlos',
    region: 'Llanos',
    lat: 9.6612,
    lng: -68.5827,
    cities: ['San Carlos', 'Tinaquillo', 'Tinaco', 'El Baúl', 'Macapo'],
  },
  {
    id: 'apure',
    name: 'Apure',
    shortName: 'Edo. Apure',
    capital: 'San Fernando de Apure',
    region: 'Llanos',
    lat: 7.8878,
    lng: -67.4724,
    cities: [
      'San Fernando de Apure',
      'Guasdualito',
      'Achaguas',
      'Biruaca',
      'Elorza',
    ],
  },
];

export const TOP_QUICK_LOCATIONS: Array<{
  label: string;
  stateId: string;
  city: string;
}> = [
  { label: 'Caracas', stateId: 'distrito-capital', city: 'Caracas' },
  { label: 'Chacao', stateId: 'miranda', city: 'Chacao' },
  { label: 'Valencia', stateId: 'carabobo', city: 'Valencia' },
  { label: 'Guacara', stateId: 'carabobo', city: 'Guacara' },
  { label: 'Maracay', stateId: 'aragua', city: 'Maracay' },
  { label: 'Barquisimeto', stateId: 'lara', city: 'Barquisimeto' },
  { label: 'Maracaibo', stateId: 'zulia', city: 'Maracaibo' },
  { label: 'Lechería', stateId: 'anzoategui', city: 'Lechería' },
  { label: 'Porlamar', stateId: 'nueva-esparta', city: 'Porlamar' },
  { label: 'Puerto Ordaz', stateId: 'bolivar', city: 'Puerto Ordaz' },
];

export function normalizeGeoText(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getVenezuelaStateById(stateId: string): VenezuelaState {
  return (
    VENEZUELA_STATES.find((st) => st.id === stateId) ??
    VENEZUELA_STATES[0]
  );
}

export function formatVenezuelaZone(
  stateIdOrName: string,
  city: string,
  sector = ''
): string {
  const byId = VENEZUELA_STATES.find(
    (st) => st.id === stateIdOrName || st.name === stateIdOrName || st.shortName === stateIdOrName
  );
  const stateLabel = byId ? byId.shortName : stateIdOrName.trim();
  const cleanCity = city.trim();
  const cleanSector = sector.trim();

  if (!cleanCity || normalizeGeoText(cleanCity) === 'todo el estado') {
    const core = byId ? byId.name : stateLabel;
    return cleanSector ? `${cleanSector}, ${core}` : core;
  }

  const parts: string[] = [];
  if (cleanSector) {
    parts.push(cleanSector);
  }
  parts.push(cleanCity);

  const normCity = normalizeGeoText(cleanCity);
  const normState = normalizeGeoText(stateLabel);
  if (
    stateLabel &&
    !normCity.includes(normState) &&
    !(normCity === 'caracas' && normState.includes('distrito capital'))
  ) {
    parts.push(stateLabel);
  } else if (normCity === 'caracas' && stateLabel) {
    parts.push(stateLabel);
  }

  return parts.join(', ');
}

export function parseZoneToVenezuelaSelection(rawZone: string): {
  stateId: string;
  city: string;
  sector: string;
} {
  const trimmed = (rawZone || '').trim();
  if (!trimmed) {
    return {
      stateId: 'distrito-capital',
      city: 'Caracas',
      sector: '',
    };
  }

  const norm = normalizeGeoText(trimmed);
  const parts = trimmed
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  let matchedState: VenezuelaState | undefined;
  let matchedCity = '';

  for (const st of VENEZUELA_STATES) {
    const cityHit = st.cities.find((c) => {
      const nc = normalizeGeoText(c);
      return parts.some((p) => normalizeGeoText(p) === nc) || norm.includes(nc);
    });
    if (cityHit) {
      matchedState = st;
      matchedCity = cityHit;
      break;
    }
  }

  if (!matchedState) {
    matchedState = VENEZUELA_STATES.find((st) => {
      const ns = normalizeGeoText(st.name);
      const nShort = normalizeGeoText(st.shortName);
      const nCap = normalizeGeoText(st.capital);
      return norm.includes(ns) || norm.includes(nShort) || norm.includes(nCap);
    });
  }

  if (!matchedState) {
    return {
      stateId: 'distrito-capital',
      city: 'Todo el estado',
      sector: trimmed,
    };
  }

  const cityResult =
    matchedCity ||
    (norm.includes('todo el estado') ? 'Todo el estado' : matchedState.cities[0]);

  const leftoverParts = parts.filter((part) => {
    const np = normalizeGeoText(part);
    return (
      np !== normalizeGeoText(cityResult) &&
      np !== normalizeGeoText(matchedState.name) &&
      np !== normalizeGeoText(matchedState.shortName) &&
      np !== `estado ${normalizeGeoText(matchedState.name)}` &&
      np !== `edo ${normalizeGeoText(matchedState.name)}` &&
      np !== `edo. ${normalizeGeoText(matchedState.name)}`
    );
  });

  return {
    stateId: matchedState.id,
    city: cityResult,
    sector: leftoverParts.join(', '),
  };
}

export function buildVenezuelaMapsEmbedUrl(query: string, zoom = 13): string {
  const clean = query.trim();
  const fullQuery = /venezuela/i.test(clean) ? clean : `${clean}, Venezuela`;
  return `https://maps.google.com/maps?q=${encodeURIComponent(fullQuery)}&t=&z=${zoom}&ie=UTF8&iwloc=&output=embed`;
}

export function buildVenezuelaMapsSearchUrl(query: string): string {
  const clean = query.trim();
  const fullQuery = /venezuela/i.test(clean) ? clean : `${clean}, Venezuela`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullQuery)}`;
}
