import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Compass, ExternalLink, MapPin, Navigation, Search } from 'lucide-react';
import {
  TOP_QUICK_LOCATIONS,
  VENEZUELA_REGIONS,
  VENEZUELA_STATES,
  buildVenezuelaMapsEmbedUrl,
  buildVenezuelaMapsSearchUrl,
  formatVenezuelaZone,
  getVenezuelaStateById,
  normalizeGeoText,
  parseZoneToVenezuelaSelection,
} from '../data/venezuelaLocations';

interface VenezuelaLocationPickerProps {
  idPrefix: string;
  value: string;
  onChange: (zone: string) => void;
  title?: string;
  nicheSearchTerm?: string;
  nicheLabel?: string;
  defaultMapOpen?: boolean;
}

function findNearestStateByCoords(lat: number, lng: number) {
  let best = VENEZUELA_STATES[0];
  let bestDist = Infinity;
  for (const st of VENEZUELA_STATES) {
    const dLat = st.lat - lat;
    const dLng = st.lng - lng;
    const dist = dLat * dLat + dLng * dLng;
    if (dist < bestDist) {
      bestDist = dist;
      best = st;
    }
  }
  return best;
}

export function VenezuelaLocationPicker({
  idPrefix,
  value,
  onChange,
  title = 'Estado, Ciudad y Mapa en Venezuela (24 Estados)',
  nicheSearchTerm,
  nicheLabel,
  defaultMapOpen = true,
}: VenezuelaLocationPickerProps) {
  const initial = parseZoneToVenezuelaSelection(value);
  const [stateId, setStateId] = useState<string>(initial.stateId);
  const [city, setCity] = useState<string>(initial.city);
  const [sector, setSector] = useState<string>(initial.sector);
  const [mapOpen, setMapOpen] = useState<boolean>(defaultMapOpen);
  const [mapMode, setMapMode] = useState<'zone' | 'niche'>('zone');
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'locating' | 'ready' | 'error'>('idle');
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | null>(null);

  const activeState = useMemo(() => getVenezuelaStateById(stateId), [stateId]);

  const formattedZone = useMemo(
    () => formatVenezuelaZone(activeState.id, city, sector),
    [activeState.id, city, sector]
  );

  const handleStateChange = (nextStateId: string) => {
    const nextState = getVenezuelaStateById(nextStateId);
    const nextCity = nextState.cities[0] ?? 'Todo el estado';
    setStateId(nextState.id);
    setCity(nextCity);
    setSector('');
    setGpsCoords(null);
    onChange(formatVenezuelaZone(nextState.id, nextCity, ''));
  };

  const handleCityChange = (nextCity: string) => {
    setCity(nextCity);
    setGpsCoords(null);
    onChange(formatVenezuelaZone(activeState.id, nextCity, sector));
  };

  const handleSectorChange = (nextSector: string) => {
    setSector(nextSector);
    setGpsCoords(null);
    onChange(formatVenezuelaZone(activeState.id, city, nextSector));
  };

  const handleQuickPick = (pickStateId: string, pickCity: string) => {
    setStateId(pickStateId);
    setCity(pickCity);
    setSector('');
    setGpsCoords(null);
    onChange(formatVenezuelaZone(pickStateId, pickCity, ''));
  };

  const handleUseMyGps = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsStatus('error');
      return;
    }
    setGpsStatus('locating');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        const nearest = findNearestStateByCoords(lat, lng);
        const nextCity = nearest.cities[0] ?? nearest.capital;
        setGpsCoords({ lat, lng });
        setStateId(nearest.id);
        setCity(nextCity);
        setSector('');
        setGpsStatus('ready');
        setMapOpen(true);
        setMapMode('zone');
        onChange(formatVenezuelaZone(nearest.id, nextCity, ''));
      },
      () => {
        setGpsStatus('error');
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 120000 }
    );
  };

  const activeMapQuery = useMemo(() => {
    if (mapMode === 'niche' && nicheSearchTerm) {
      return `${nicheSearchTerm} en ${formattedZone}, Venezuela`;
    }
    if (gpsCoords) {
      return `${gpsCoords.lat.toFixed(5)},${gpsCoords.lng.toFixed(5)}`;
    }
    return `${formattedZone}, Venezuela`;
  }, [formattedZone, gpsCoords, mapMode, nicheSearchTerm]);

  const mapZoom =
    mapMode === 'niche'
      ? 13
      : gpsCoords
        ? 15
        : sector.trim()
          ? 15
          : normalizeGeoText(city) === 'todo el estado'
            ? 9
            : 13;

  const embedUrl = useMemo(() => {
    if (gpsCoords && mapMode === 'zone') {
      return `https://maps.google.com/maps?q=${gpsCoords.lat},${gpsCoords.lng}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }
    return buildVenezuelaMapsEmbedUrl(activeMapQuery, mapZoom);
  }, [activeMapQuery, gpsCoords, mapMode, mapZoom]);

  const externalMapUrl = useMemo(() => {
    if (gpsCoords && mapMode === 'zone') {
      return `https://www.google.com/maps/search/?api=1&query=${gpsCoords.lat},${gpsCoords.lng}`;
    }
    return buildVenezuelaMapsSearchUrl(activeMapQuery);
  }, [activeMapQuery, gpsCoords, mapMode]);

  return (
    <div className="min-w-0 w-full max-w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/90 p-3.5 sm:p-4 dark:border-white/10 dark:bg-[#0E1219]/90">
      {/* Top Bar: Title + GPS + Toggle Map */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-extrabold tracking-wide text-slate-700 uppercase dark:text-slate-200">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#EB0A1E]" />
            <span className="truncate">{title}</span>
          </p>
          <p className="mt-0.5 truncate text-[11px] font-semibold text-sky-700 dark:text-sky-300">
            Zona activa: <strong>{formattedZone}</strong>
            {gpsStatus === 'ready' && ' · Ubicación GPS detectada'}
            {gpsStatus === 'error' && ' · Sin permiso GPS (elige tu estado manualmente)'}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleUseMyGps}
            disabled={gpsStatus === 'locating'}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-extrabold transition-colors ${
              gpsStatus === 'locating'
                ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-white/10 dark:bg-white/5'
                : 'cursor-pointer border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 dark:border-emerald-500/35 dark:bg-emerald-500/15 dark:text-emerald-200'
            }`}
          >
            <Navigation className="h-3 w-3 shrink-0" />
            <span>{gpsStatus === 'locating' ? 'Ubicando...' : 'Mi GPS'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMapOpen((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-xl border border-sky-300 bg-white px-2.5 py-1.5 text-[11px] font-extrabold text-sky-800 shadow-xs transition-colors hover:bg-sky-50 dark:border-sky-500/35 dark:bg-[#141820] dark:text-sky-300"
          >
            <Compass className="h-3 w-3 shrink-0" />
            <span>{mapOpen ? 'Ocultar Mapa' : 'Ver Mapa'}</span>
            {mapOpen ? (
              <ChevronUp className="h-3 w-3 shrink-0" />
            ) : (
              <ChevronDown className="h-3 w-3 shrink-0" />
            )}
          </button>
        </div>
      </div>

      {/* Swipeable Quick Popular Hubs */}
      <div className="no-scrollbar mt-2.5 flex w-full max-w-full flex-nowrap gap-1.5 overflow-x-auto pb-1">
        {TOP_QUICK_LOCATIONS.map((hub) => {
          const active =
            stateId === hub.stateId && normalizeGeoText(city) === normalizeGeoText(hub.city);
          return (
            <button
              key={`${hub.stateId}-${hub.city}`}
              type="button"
              onClick={() => handleQuickPick(hub.stateId, hub.city)}
              className={`shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-sky-400 hover:text-sky-700 dark:border-white/10 dark:bg-[#141820] dark:text-slate-300 dark:hover:text-white'
              }`}
            >
              {hub.label}
            </button>
          );
        })}
      </div>

      {/* 3-Column Selector: All 24 States + Dynamic City/Zone + Sector */}
      <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-3">
        <div className="min-w-0">
          <label
            htmlFor={`${idPrefix}-state`}
            className="mb-1 block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
          >
            Estado (24 de Venezuela)
          </label>
          <select
            id={`${idPrefix}-state`}
            value={stateId}
            onChange={(e) => handleStateChange(e.target.value)}
            className="prospector-input w-full rounded-xl px-3 py-2.5 text-xs font-bold sm:text-sm"
          >
            {VENEZUELA_REGIONS.map((region) => (
              <optgroup key={region} label={`— ${region} —`}>
                {VENEZUELA_STATES.filter((st) => st.region === region).map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div className="min-w-0">
          <label
            htmlFor={`${idPrefix}-city`}
            className="mb-1 block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
          >
            Ciudad / Municipio
          </label>
          <select
            id={`${idPrefix}-city`}
            value={city}
            onChange={(e) => handleCityChange(e.target.value)}
            className="prospector-input w-full rounded-xl px-3 py-2.5 text-xs font-bold sm:text-sm"
          >
            {activeState.cities.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="Todo el estado">Todo el estado ({activeState.name})</option>
          </select>
        </div>

        <div className="min-w-0">
          <label
            htmlFor={`${idPrefix}-sector`}
            className="mb-1 block text-[10px] font-extrabold tracking-wider text-slate-500 uppercase dark:text-slate-400"
          >
            Sector / Av. (opcional)
          </label>
          <input
            id={`${idPrefix}-sector`}
            type="text"
            value={sector}
            onChange={(e) => handleSectorChange(e.target.value)}
            placeholder="Ej. Av. Bolívar, C.C. Sambil..."
            className="prospector-input w-full rounded-xl px-3 py-2.5 text-xs font-bold sm:text-sm"
          />
        </div>
      </div>

      {/* Interactive Embedded Google Map */}
      {mapOpen && (
        <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-white/10 dark:bg-[#141820]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-3 py-2 dark:border-white/10 dark:bg-[#10151E]">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMapMode('zone')}
                className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                  mapMode === 'zone'
                    ? 'bg-sky-600 text-white'
                    : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-white/10 dark:text-slate-300'
                }`}
              >
                <MapPin className="h-3 w-3 shrink-0" />
                <span>Mapa de la Zona</span>
              </button>

              {nicheSearchTerm && (
                <button
                  type="button"
                  onClick={() => setMapMode('niche')}
                  className={`inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                    mapMode === 'niche'
                      ? 'bg-[#EB0A1E] text-white'
                      : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-white/10 dark:text-slate-300'
                  }`}
                >
                  <Search className="h-3 w-3 shrink-0" />
                  <span>Ver {nicheLabel ?? 'negocios'} aquí</span>
                </button>
              )}
            </div>

            <a
              href={externalMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] font-extrabold text-sky-700 hover:underline dark:text-sky-300"
            >
              <span>Abrir Google Maps</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>

          <iframe
            title={`Mapa interactivo de ${activeMapQuery}`}
            src={embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-56 w-full border-0 sm:h-64"
          />
        </div>
      )}
    </div>
  );
}
