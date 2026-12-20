import type { ParsedProspect } from './googleMapsParser.ts';

export type BusinessSize = 'pequeno' | 'mediano' | 'grande';
export type BusinessSizeFilter = 'pyme' | 'pequeno' | 'mediano' | 'all';

export const BUSINESS_SIZE_META: Record<
  BusinessSize,
  { label: string; shortLabel: string; badgeClass: string }
> = {
  pequeno: {
    label: 'Negocio Pequeño',
    shortLabel: 'Pequeño',
    badgeClass:
      'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-500/35 dark:bg-teal-500/15 dark:text-teal-300',
  },
  mediano: {
    label: 'Negocio Mediano',
    shortLabel: 'Mediano',
    badgeClass:
      'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-500/35 dark:bg-violet-500/15 dark:text-violet-300',
  },
  grande: {
    label: 'Cadena / Grande',
    shortLabel: 'Grande / Cadena',
    badgeClass:
      'border-slate-300 bg-slate-200/80 text-slate-700 dark:border-white/20 dark:bg-white/10 dark:text-slate-300',
  },
};

export const BIG_CHAIN_OR_CORP_RE =
  /\b(?:mcdonald'?s|burger king|kfc|subway|starbucks|pizza hut|domino'?s|wendy'?s|taco bell|dunkin'?|baskin[- ]robbins|cinnabon|chili'?s|applebee'?s|hard rock|popeyes|five guys|chipotle|panera|walmart|costco|target|home depot|best buy|carrefour|lidl|aldi|alcampo|mercadona|el corte ingl[eé]s|ikea|leroy merlin|mediamarkt|decathlon|zara|h&m|bershka|pull\s*&\s*bear|stradivarius|mango|nike|adidas|puma|apple store|samsung store|xiaomi|huawei|multimax|daka|ivoo|traki|beco|canguro|epa\b|ferreter[ií]a epa|excelsior gama|gama\b|central madeirense|plaza'?s|plan su[aá]rez|farmatodo|locatel|farmavalue|cruz verde|farmacia san pablo|walgreens|cvs\b|arturo'?s|church'?s chicken|banesco|mercantil|provincial|bbva|santander|caixabank|bancamiga|bnc\b|banco de venezuela|bdv\b|bicentenario|bancaribe|exterior|scotiabank|citibank|bank of america|chase\b|wells fargo|digitel|movistar|movilnet|cantv|telef[oó]nica|claro\b|tigo\b|vodafone|orange\b|pdvsa|shell\b|chevron|repsol|dhl\b|fedex|ups\b|mrw\b|zoom\b|tealca|liverpool|coppel|elektra|falabella|ripley|[eé]xito\b|jumbo\b|oxxo|7[- ]?eleven|coca[- ]?cola|pepsi|empresas polar|sambil|mall\b|hipermercado|universidad|ministerio|alcald[ií]a|gobernaci[oó]n|embajada|hospital universitario|seguro social|ivss|seniat|saime|inss|polic[ií]a)\b/i;

const MEDIUM_BUSINESS_NAME_RE =
  /\b(?:cl[ií]nica|centro m[eé]dico|centro odontol[oó]gico|centro automotriz|instituto|academia|colegio|grupo|corporaci[oó]n|distribuidora|importadora|exportadora|comercializadora|constructora|inmobiliaria|hotel|posada|resort|supermercado|automercado|mayorista|concesionario|laboratorio|seguros|bufete|despacho|consultora|agencia|inversiones|c\.?\s?a\.?|s\.?\s?a\.?|s\.?\s?r\.?\s?l\.?|llc\b|inc\b|corp\b|s\.?\s?l\.?\b)\b/i;

const SMALL_BUSINESS_NAME_RE =
  /\b(?:barber[ií]a|barber\s*shop|peluquer[ií]a|sal[oó]n|u[ñn]as|nails?|lashes|cejas|pesta[ñn]as|est[eé]tica|spa\b|masajes|panader[ií]a|pasteler[ií]a|reposter[ií]a|galletas|cookies?|tortas|dulcer[ií]a|caf[eé]|cafeter[ií]a|arepera|empanadas|pizzer[ií]a|hamburgues|comida|tasca|bodeg[oó]n|bodega|kiosco|abasto|taller|electroauto|repuestos|cauchos|autolavado|cerrajer[ií]a|refrigeraci[oó]n|t[eé]cnico|plomer[ií]a|electricista|carpinter[ií]a|herrer[ií]a|costura|sastrer[ií]a|florister[ií]a|vivero|lavander[ií]a|tintorer[ií]a|veterinaria|pet\s*shop|fundaci[oó]n|ong\b|refugio|papel[eé]r[ií]a|librer[ií]a)\b/i;

export function isBigChainOrCorp(name: string): boolean {
  return BIG_CHAIN_OR_CORP_RE.test(name.trim());
}

export function classifyBusinessSize(
  lead: Pick<ParsedProspect, 'name' | 'isChain' | 'hasWebsite' | 'reviewsCount' | 'email' | 'linkedinUrl' | 'categoryLabel' | 'detectedNiche'>,
  brandFrequency = 1
): BusinessSize {
  if (lead.isChain || isBigChainOrCorp(lead.name) || brandFrequency >= 3) {
    return 'grande';
  }

  const combinedText = `${lead.name} ${lead.categoryLabel ?? ''}`;
  const reviewsNum = Number.parseInt((lead.reviewsCount || '0').replace(/\D/g, ''), 10) || 0;

  if (reviewsNum >= 250 && lead.hasWebsite) {
    return 'grande';
  }

  let mediumSignals = 0;
  if (MEDIUM_BUSINESS_NAME_RE.test(combinedText)) mediumSignals += 2;
  if (lead.hasWebsite) mediumSignals += 1;
  if (reviewsNum >= 40) mediumSignals += 1;
  if (lead.email) mediumSignals += 1;
  if (lead.linkedinUrl) mediumSignals += 1;

  if (mediumSignals >= 2) {
    return 'mediano';
  }

  if (SMALL_BUSINESS_NAME_RE.test(combinedText) || reviewsNum < 40) {
    return 'pequeno';
  }

  return 'mediano';
}

export function matchesBusinessSizeFilter(
  size: BusinessSize,
  filter: BusinessSizeFilter
): boolean {
  if (filter === 'all') return true;
  if (filter === 'pyme') return size === 'pequeno' || size === 'mediano';
  return size === filter;
}
