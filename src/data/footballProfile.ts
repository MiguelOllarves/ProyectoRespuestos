import type { DemoConfig } from '../types/demo.ts';

export type FootballProgramId =
  | 'ldsdl'
  | 'prensa'
  | 'feminas'
  | 'arbitros'
  | 'selecciones'
  | 'asociados'
  | 'capacitacion';

export interface FootballReachStat {
  value: string;
  label: string;
  sublabel: string;
}

export interface FootballProgram {
  id: FootballProgramId;
  kicker: string;
  title: string;
  description: string;
  tags: string[];
  ctaLabel: string;
  whatsappMessage: string;
  image?: string;
  imageAlt?: string;
}

export type FootballTournamentTone = 'live' | 'open' | 'soon';

export interface FootballTournament {
  id: string;
  shortName: string;
  name: string;
  stage: string;
  category: string;
  status: string;
  tone: FootballTournamentTone;
  description: string;
  dates: string;
  venue: string;
  format: string;
  image: string;
  imageAlt: string;
  includes: string[];
  ctaLabel: string;
  whatsappMessage: string;
}

export interface FootballGalleryPhoto {
  src: string;
  alt: string;
  tag: string;
  title: string;
  caption: string;
}

export interface FootballSupportTier {
  amountUsd: number;
  label: string;
  title: string;
  description: string;
  purposeId: string;
}

export interface FootballSupportPurpose {
  id: string;
  label: string;
  title: string;
  description: string;
}

export interface FootballFaq {
  question: string;
  answer: string;
}

export interface FootballProfileData {
  organizerName: string;
  organizerRole: string;
  legalBadge: string;
  instagramHandle: string;
  instagramUrl: string;
  heroKicker: string;
  heroSubtitle: string;
  heroPrimaryMessage: string;
  heroLocationNote: string;
  reachStats: FootballReachStat[];
  aboutEyebrow: string;
  aboutTitleTop: string;
  aboutTitleAccent: string;
  aboutParagraphs: [string, string];
  aboutBullets: string[];
  aboutQuote: string;
  programs: FootballProgram[];
  tournaments: FootballTournament[];
  gallery: FootballGalleryPhoto[];
  supportEyebrow: string;
  supportTitleTop: string;
  supportTitleAccent: string;
  supportSubtitle: string;
  supportTiers: FootballSupportTier[];
  supportPurposes: FootballSupportPurpose[];
  supportInKind: string[];
  supportNote: string;
  faqs: FootballFaq[];
  interestOptions: string[];
  ageGroups: string[];
}

export const FOOTBALL_DEFAULT_MESSAGE =
  '¡Hola buenos días! Me gustaría saber más información sobre los torneos ⚽';

export const FOOTBALL_IMAGES = {
  hero: '/images/futbol/hero-equipo.jpg',
  champions: '/images/futbol/campeones-confeti.jpg',
  medals: '/images/futbol/equipo-medallas.jpg',
  playoffs: '/images/futbol/copa-playoffs.jpg',
  cupWinners: '/images/futbol/copa-campeones.jpg',
  girlsWarmup: '/images/futbol/femenino-calentamiento.jpg',
  girlsHuddle: '/images/futbol/femenino-equipo.jpg',
  girlsDuel: '/images/futbol/femenino-duelo.jpg',
  girlsCelebrate: '/images/futbol/femenino-festejo.jpg',
  youthTalk: '/images/futbol/entrenamiento-chicos.jpg',
  playerTraining: '/images/futbol/jugador-formacion.jpg',
  referee: '/images/futbol/arbitro.jpg',
  coach: '/images/futbol/capacitacion-coach.jpg',
  teamPhoto: '/images/futbol/cantera-equipo.jpg',
  squad: '/images/futbol/equipo-juvenil.jpg',
  og: '/og/futbol-afem.jpg',
} as const;

const FOOTBALL_AGE_GROUPS = [
  'Sub-8 (6 a 8 años)',
  'Sub-10 (9 a 10 años)',
  'Sub-12 (11 a 12 años)',
  'Sub-14 (13 a 14 años)',
  'Sub-16 (15 a 16 años)',
  'Sub-18 (17 a 18 años)',
  'Sub-20 (19 a 20 años)',
  'Femenino',
  'Arbitraje / Capacitación',
  'Aún no estoy seguro',
];

const FOOTBALL_INTEREST_OPTIONS = [
  'Inscripción a semilleros / Liga de Desarrollo',
  'Inscribir un equipo a un torneo',
  'Féminas · fútbol femenino',
  'Selecciones juveniles',
  'Arbitraje',
  'Capacitación para entrenadores o delegados',
  'Prensa, alianza o patrocinio',
  'Quiero apoyar la cantera',
];

const FOOTBALL_SUPPORT_PURPOSES: FootballSupportPurpose[] = [
  {
    id: 'uniformes',
    label: 'Uniformes y balones',
    title: 'Equipar a la cantera',
    description: 'Uniformes, balones, conos, petos y material para entrenar mejor.',
  },
  {
    id: 'inscripciones',
    label: 'Inscripciones y arbitraje',
    title: 'Abrir la puerta al torneo',
    description: 'Inscripciones de equipos, arbitraje y logística de competencia.',
  },
  {
    id: 'becas',
    label: 'Becas de formación',
    title: 'Que nadie se quede fuera',
    description: 'Apoyo para que un talento pueda entrenar y competir sin barreras.',
  },
  {
    id: 'logistica',
    label: 'Hidratación y logística',
    title: 'Llegar en condiciones',
    description: 'Hidratación, botiquín, transporte y traslados a cada cancha.',
  },
];

const FOOTBALL_SUPPORT_TIERS: FootballSupportTier[] = [
  {
    amountUsd: 5,
    label: '$5',
    title: 'Hidratación',
    description: 'Ayuda a que una jornada de cantera tenga agua e hidratación para jugar.',
    purposeId: 'logistica',
  },
  {
    amountUsd: 10,
    label: '$10',
    title: 'Un balón',
    description: 'Suma un balón de entrenamiento para los semilleros.',
    purposeId: 'uniformes',
  },
  {
    amountUsd: 25,
    label: '$25',
    title: 'Uniforme completo',
    description: 'Ayuda a equipar a un jugador con uniforme para entrenar y competir.',
    purposeId: 'uniformes',
  },
  {
    amountUsd: 50,
    label: '$50',
    title: 'Inscripción a torneo',
    description: 'Contribuye con la inscripción de un equipo juvenil a un torneo formativo.',
    purposeId: 'inscripciones',
  },
  {
    amountUsd: 100,
    label: '$100',
    title: 'Beca de formación',
    description: 'Apoya la formación integral de un talento durante un ciclo de entrenamientos.',
    purposeId: 'becas',
  },
];

const FOOTBALL_SUPPORT_IN_KIND = [
  'Balones, conos y material de entrenamiento',
  'Uniformes y calzado deportivo',
  'Hidratación y botiquín',
  'Transporte y logística de torneos',
  'Servicios profesionales para eventos',
];

const FOOTBALL_FAQS: FootballFaq[] = [
  {
    question: '¿A partir de qué edad pueden participar?',
    answer:
      'Hay categorías desde Sub-8 hasta Sub-20, además de fútbol femenino y programas de arbitraje y capacitación. Escríbenos para confirmar el grupo adecuado según la edad y la experiencia.',
  },
  {
    question: '¿Cómo inscribo a un jugador o equipo?',
    answer:
      'Completa el formulario de esta página o escríbenos por WhatsApp. Te pediremos datos básicos, categoría y ciudad para confirmar cupo, sede y requisitos.',
  },
  {
    question: '¿Dónde se juegan los torneos y entrenamientos?',
    answer:
      'Las actividades se coordinan en canchas y sedes de la ciudad. La ubicación exacta se comparte al confirmar la inscripción o la convocatoria.',
  },
  {
    question: '¿Cómo puedo patrocinar o donar?',
    answer:
      'Elige un aporte referencial en la sección de apoyo o escríbenos indicando si es donación, patrocinio o aporte en especie. Coordinamos el canal oficial por WhatsApp.',
  },
  {
    question: '¿Cómo me postulo como árbitro o entrenador?',
    answer:
      'Selecciona Arbitraje o Capacitación en el formulario y cuéntanos tu experiencia. El equipo de formación te contactará con los próximos pasos.',
  },
];

const FOOTBALL_GALLERY: FootballGalleryPhoto[] = [
  {
    src: FOOTBALL_IMAGES.hero,
    alt: 'Jugadores juveniles celebrando un gol en la cancha',
    tag: 'En cancha',
    title: 'La alegría del gol',
    caption:
      'Cada gol empieza mucho antes: en el entrenamiento, la confianza y el esfuerzo compartido.',
  },
  {
    src: FOOTBALL_IMAGES.girlsWarmup,
    alt: 'Equipo femenino juvenil de fútbol trotando en la cancha',
    tag: 'Féminas',
    title: 'Fútbol femenino con espacio propio',
    caption: 'Entrenamiento, competencia y comunidad para niñas, adolescentes y mujeres.',
  },
  {
    src: FOOTBALL_IMAGES.champions,
    alt: 'Niños futbolistas festejando un campeonato con confeti y trofeo',
    tag: 'Campeones',
    title: 'Celebrar también se entrena',
    caption: 'El esfuerzo compartido se convierte en recuerdo y en motivación para seguir.',
  },
  {
    src: FOOTBALL_IMAGES.medals,
    alt: 'Jóvenes futbolistas con medallas junto a un trofeo',
    tag: 'Esfuerzo',
    title: 'El premio de la constancia',
    caption: 'Medallas que hablan de disciplina, compañerismo y ganas de superarse.',
  },
  {
    src: FOOTBALL_IMAGES.playoffs,
    alt: 'Equipo juvenil celebrando con el trofeo entre humo de colores',
    tag: 'Torneos',
    title: 'Momentos de playoffs',
    caption: 'Fases finales que ponen a prueba todo lo aprendido durante la temporada.',
  },
  {
    src: FOOTBALL_IMAGES.youthTalk,
    alt: 'Entrenador conversando con un grupo de niños futbolistas en la cancha',
    tag: 'Formación',
    title: 'Escuchar, aprender, jugar',
    caption: 'La técnica crece cuando también se trabaja la cabeza y el corazón.',
  },
  {
    src: FOOTBALL_IMAGES.girlsDuel,
    alt: 'Niñas practicando fútbol con conos de entrenamiento',
    tag: 'Cantera',
    title: 'Primeros toques, grandes sueños',
    caption: 'Semilleros donde se aprenden hábitos, coordinación y amor por el juego.',
  },
  {
    src: FOOTBALL_IMAGES.referee,
    alt: 'Árbitro de fútbol con camiseta amarilla haciendo sonar el silbato',
    tag: 'Arbitraje',
    title: 'También se juega con criterio',
    caption: 'La formación de árbitros garantiza partidos justos y seguros.',
  },
  {
    src: FOOTBALL_IMAGES.cupWinners,
    alt: 'Equipo juvenil levantando el trofeo de campeón',
    tag: 'Liga de Desarrollo',
    title: 'Una familia llamada equipo',
    caption: 'Cuerpo técnico, jugadores y familias remando hacia el mismo sueño.',
  },
];

interface BuildFootballProfileOptions {
  organizerName: string;
  cityLabel: string;
  addressLabel: string;
  instagramHandle: string;
  instagramUrl: string;
  legalBadge: string;
  organizerRole: string;
  heroKicker: string;
  defaultMessage: string;
  reachStats: FootballReachStat[];
  featuredCupName?: string;
}

function buildFootballPrograms(organizerName: string, cityLabel: string): FootballProgram[] {
  return [
    {
      id: 'ldsdl',
      kicker: 'LDSDL · Liga de Desarrollo',
      title: 'Competir para crecer',
      description: `La Liga de Desarrollo integra a academias, clubes y selecciones de ${cityLabel} en un calendario formativo por categorías, con seguimiento y proyección para cada jugador.`,
      tags: ['Sub-8 a Sub-20', 'Jornadas por categoría', 'Proyección deportiva'],
      ctaLabel: 'Inscribir un equipo',
      whatsappMessage: `Hola ${organizerName} ⚽ Quiero información para inscribir un equipo o jugador en la Liga de Desarrollo (LDSDL).`,
      image: FOOTBALL_IMAGES.squad,
      imageAlt: 'Equipo juvenil de fútbol posando en la cancha',
    },
    {
      id: 'prensa',
      kicker: 'Prensa y difusión',
      title: 'La historia también se juega fuera de la cancha',
      description: `Resultados, entrevistas y contenido para dar visibilidad a los talentos, clubes y patrocinadores del fútbol de ${cityLabel}.`,
      tags: ['Cobertura de torneos', 'Entrevistas', 'Redes sociales'],
      ctaLabel: 'Compartir mi historia',
      whatsappMessage: `Hola ${organizerName} 📰 Quiero compartir una historia, resultado o propuesta para la sección de Prensa.`,
    },
    {
      id: 'feminas',
      kicker: 'Fútbol femenino',
      title: 'Féminas: espacio, cancha y futuro',
      description:
        'Entrenamientos, torneos y acompañamiento para niñas, adolescentes y mujeres que quieren jugar, competir y liderar dentro y fuera de la cancha.',
      tags: ['Sub-14', 'Sub-16', 'Libre'],
      ctaLabel: 'Quiero jugar o sumar',
      whatsappMessage: `Hola ${organizerName} ⚽ Me gustaría recibir información sobre el programa de Féminas.`,
      image: FOOTBALL_IMAGES.girlsCelebrate,
      imageAlt: 'Equipo femenino juvenil de fútbol celebrando en la cancha',
    },
    {
      id: 'arbitros',
      kicker: 'Arbitraje',
      title: 'Árbitros con criterio y presencia',
      description: `Formación reglamentaria, preparación física y acompañamiento en cancha para la nueva generación de árbitros de ${cityLabel}.`,
      tags: ['Reglamento', 'Práctica en cancha'],
      ctaLabel: 'Postularme como árbitro',
      whatsappMessage: `Hola ${organizerName} 🟨 Quiero información para formarme como árbitro.`,
    },
    {
      id: 'selecciones',
      kicker: 'Selecciones',
      title: 'Representar a la ciudad es un orgullo',
      description: `Detección y preparación de jóvenes talentos para defender los colores de ${cityLabel} en competencias y eventos regionales.`,
      tags: ['Detección de talento', 'Competencia regional'],
      ctaLabel: 'Quiero ser observado',
      whatsappMessage: `Hola ${organizerName} 🛡️ Quiero información sobre las convocatorias de selecciones juveniles.`,
    },
    {
      id: 'asociados',
      kicker: 'Asociados',
      title: 'Una red que hace crecer el fútbol',
      description: `Academias, clubes, árbitros y aliados que trabajan juntos por un ecosistema deportivo más fuerte en ${cityLabel}.`,
      tags: ['Clubes y academias', 'Alianzas'],
      ctaLabel: 'Quiero afiliarme',
      whatsappMessage: `Hola ${organizerName} 🤝 Quiero información para asociarme como club, academia o aliado.`,
    },
    {
      id: 'capacitacion',
      kicker: 'Capacitación',
      title: 'Aprender hoy para liderar mañana',
      description:
        'Clínicas y talleres para entrenadores, árbitros, delegados y familias: metodología, reglamento, gestión deportiva y formación integral.',
      tags: ['Talleres', 'Clínicas', 'Certificación interna'],
      ctaLabel: 'Ver próximas cohortes',
      whatsappMessage: `Hola ${organizerName} 🎓 Quiero información sobre los talleres y cursos de capacitación.`,
      image: FOOTBALL_IMAGES.coach,
      imageAlt: 'Entrenador de fútbol con silbato dirigiendo una práctica',
    },
  ];
}

function buildFootballTournaments(
  organizerName: string,
  cityLabel: string,
  featuredCupName?: string
): FootballTournament[] {
  const cupShort = featuredCupName ?? `${cityLabel} Cup`;

  return [
    {
      id: 'merida-cup',
      shortName: cupShort,
      name: `${cupShort} · Playoffs`,
      stage: 'Fase Final · Playoffs',
      category: 'Sub-14 · Sub-16 · Sub-18',
      status: 'En juego',
      tone: 'live',
      description: `La fiesta grande del fútbol formativo: los mejores equipos de la temporada se miden en la fase final de la ${cupShort}.`,
      dates: 'Temporada 2026',
      venue: `${cityLabel}, Venezuela`,
      format: 'Fase regular + playoffs',
      image: FOOTBALL_IMAGES.playoffs,
      imageAlt: `Equipo juvenil celebrando con el trofeo de la ${cupShort}`,
      includes: [
        'Categorías Sub-14, Sub-16 y Sub-18',
        'Sedes y horarios coordinados por la organización',
        'Cobertura de prensa y premiación',
      ],
      ctaLabel: `Pedir informes de ${cupShort}`,
      whatsappMessage: `Hola ${organizerName} ⚽ Quiero información sobre la ${cupShort} · Playoffs.`,
    },
    {
      id: 'ldsdl',
      shortName: 'LDSDL · Liga de Desarrollo',
      name: 'LDSDL · Torneo Clausura',
      stage: 'Clausura',
      category: 'Sub-8 a Sub-20',
      status: 'Inscripciones abiertas',
      tone: 'open',
      description: `Competencia formativa para clubes y academias de ${cityLabel}: jornadas por categoría y un calendario pensado para que cada equipo compita y crezca.`,
      dates: 'Inscripciones de temporada',
      venue: `Canchas de ${cityLabel}, Venezuela`,
      format: 'Liga regular por categorías',
      image: FOOTBALL_IMAGES.teamPhoto,
      imageAlt: 'Equipo juvenil de fútbol posando junto a su entrenador',
      includes: [
        'Categorías desde Sub-8 hasta Sub-20',
        'Calendario de jornadas por grupo',
        'Acompañamiento de delegados y cuerpo técnico',
      ],
      ctaLabel: 'Inscribir un equipo en LDSDL',
      whatsappMessage: `Hola ${organizerName} ⚽ Quiero inscribir un equipo en LDSDL (Liga de Desarrollo).`,
    },
    {
      id: 'copa-femenina',
      shortName: 'Copa Féminas',
      name: 'Copa Féminas · Fútbol femenino',
      stage: 'Torneo femenino',
      category: 'Sub-14 · Sub-16 · Libre',
      status: 'Cupos abiertos',
      tone: 'open',
      description:
        'Un torneo para jugar, competir y seguir abriendo puertas: encuentros por categorías femeninas con acompañamiento técnico y un entorno seguro.',
      dates: 'Próxima edición',
      venue: `${cityLabel}, Venezuela`,
      format: 'Encuentros por categoría',
      image: FOOTBALL_IMAGES.girlsHuddle,
      imageAlt: 'Equipo femenino de fútbol reunido en círculo antes de un partido',
      includes: [
        'Categorías Sub-14, Sub-16 y Libre',
        'Equipos invitados de la región',
        'Medallería y reconocimiento al juego limpio',
      ],
      ctaLabel: 'Inscribir equipo femenino',
      whatsappMessage: `Hola ${organizerName} ⚽ Quiero información para inscribir un equipo en la Copa Féminas.`,
    },
    {
      id: 'capacitacion',
      shortName: 'Clínica de Arbitraje y Capacitación',
      name: 'Clínica de Arbitraje y Capacitación',
      stage: 'Formación',
      category: 'Árbitros · Entrenadores · Delegados',
      status: 'Nueva cohorte',
      tone: 'soon',
      description:
        'Sesiones teórico-prácticas para actualizar reglamento, metodología de entrenamiento y gestión de competencias con acompañamiento de formadores.',
      dates: 'Próximas cohortes',
      venue: `${cityLabel}, Venezuela`,
      format: 'Talleres teórico-prácticos',
      image: FOOTBALL_IMAGES.coach,
      imageAlt: 'Entrenador de fútbol dando indicaciones con silbato en la cancha',
      includes: [
        'Módulos de reglamento y criterio arbitral',
        'Herramientas de liderazgo y gestión deportiva',
        'Constancia de participación',
      ],
      ctaLabel: 'Pedir información de la clínica',
      whatsappMessage: `Hola ${organizerName} 🎓 Quiero información sobre la Clínica de Arbitraje y Capacitación.`,
    },
  ];
}

function buildFootballProfile(options: BuildFootballProfileOptions): FootballProfileData {
  const {
    organizerName,
    cityLabel,
    addressLabel,
    instagramHandle,
    instagramUrl,
    legalBadge,
    organizerRole,
    heroKicker,
    defaultMessage,
    reachStats,
    featuredCupName,
  } = options;

  return {
    organizerName,
    organizerRole,
    legalBadge,
    instagramHandle,
    instagramUrl,
    heroKicker,
    heroSubtitle: `Semilleros, torneos, selecciones y fútbol femenino para que cada niño y adolescente de ${cityLabel} tenga una cancha, un equipo y una oportunidad.`,
    heroPrimaryMessage: defaultMessage,
    heroLocationNote: addressLabel,
    reachStats,
    aboutEyebrow: 'Nuestra cantera',
    aboutTitleTop: 'Más que fútbol,',
    aboutTitleAccent: 'una escuela de vida.',
    aboutParagraphs: [
      `En ${organizerName} creemos que la cancha es el mejor aula: ahí se aprenden disciplina, respeto, constancia y trabajo en equipo. Acompañamos a niños, niñas y jóvenes de ${cityLabel} desde sus primeros toques hasta la competencia juvenil.`,
      'A través de la Liga de Desarrollo, las selecciones, el fútbol femenino, el arbitraje y la capacitación, construimos un ecosistema donde cada talento encuentra un lugar para crecer.',
    ],
    aboutBullets: [
      'Formación integral dentro y fuera de la cancha',
      'Competencia organizada por categorías',
      'Fútbol femenino con espacio propio',
      'Arbitraje y capacitación para todo el ecosistema',
    ],
    aboutQuote: 'Trabajamos en equipo para alcanzar la grandeza del fútbol.',
    programs: buildFootballPrograms(organizerName, cityLabel),
    tournaments: buildFootballTournaments(organizerName, cityLabel, featuredCupName),
    gallery: FOOTBALL_GALLERY,
    supportEyebrow: 'Apoya el talento',
    supportTitleTop: 'El talento necesita',
    supportTitleAccent: 'más que ganas.',
    supportSubtitle: `Tu apoyo, tu empresa o tu tiempo pueden convertirse en balones, uniformes, inscripciones y becas para que más niños y jóvenes de ${cityLabel} sigan jugando.`,
    supportTiers: FOOTBALL_SUPPORT_TIERS,
    supportPurposes: FOOTBALL_SUPPORT_PURPOSES,
    supportInKind: FOOTBALL_SUPPORT_IN_KIND,
    supportNote:
      'Los montos son referenciales y se coordinan por WhatsApp. No compartimos datos bancarios en esta vista: el equipo confirma el canal oficial antes de recibir tu aporte.',
    faqs: FOOTBALL_FAQS,
    interestOptions: FOOTBALL_INTEREST_OPTIONS,
    ageGroups: FOOTBALL_AGE_GROUPS,
  };
}

export const AFEM_FOOTBALL_PROFILE: FootballProfileData = buildFootballProfile({
  organizerName: 'A.F.E.M',
  cityLabel: 'Mérida',
  addressLabel: 'Mérida, Estado Mérida · Venezuela',
  instagramHandle: '@afemerida',
  instagramUrl: 'https://www.instagram.com/afemerida/',
  legalBadge: 'Asociación de Fútbol del Estado Mérida',
  organizerRole: 'Asociación de fútbol y formación juvenil',
  heroKicker: 'Fútbol formativo · Estado Mérida',
  defaultMessage: FOOTBALL_DEFAULT_MESSAGE,
  reachStats: [
    { value: '16 mil', label: 'Comunidad en IG', sublabel: '@afemerida' },
    { value: '2.422', label: 'Publicaciones', sublabel: 'Historia y cantera' },
    { value: '7', label: 'Líneas de trabajo', sublabel: 'Cancha y formación' },
    { value: 'Sub-8 a 20', label: 'Categorías', sublabel: 'Formación integral' },
  ],
  featuredCupName: 'Mérida Cup',
});

const AFEM_NAME_REGEX =
  /a\.?\s*f\.?\s*e\.?\s*m\b|asociaci[oó]n de f[uú]tbol(?: del estado)? m[eé]rida|afemerida/i;

export function getFootballProfile(demo: DemoConfig, isPreview = false): FootballProfileData {
  if (!isPreview && (demo.slug === 'afem-merida' || AFEM_NAME_REGEX.test(demo.identity.brandName))) {
    return AFEM_FOOTBALL_PROFILE;
  }

  const cityLabel = demo.identity.address.split(/[,\-–|]/)[0]?.trim() || 'tu ciudad';
  const handle = demo.slug.replace(/[^a-z0-9]/gi, '').toLowerCase() || 'academia';

  return buildFootballProfile({
    organizerName: demo.identity.brandName,
    cityLabel,
    addressLabel: demo.identity.address,
    instagramHandle: `@${handle}`,
    instagramUrl: `https://www.instagram.com/${handle}/`,
    legalBadge: demo.identity.category || 'Fútbol formativo y desarrollo juvenil',
    organizerRole: 'Escuela de fútbol y formación juvenil',
    heroKicker: `Fútbol formativo · ${cityLabel}`,
    defaultMessage: `Hola ${demo.identity.brandName} ⚽ Quiero información sobre los torneos y las inscripciones.`,
    reachStats: [
      { value: 'Sub-8 a 20', label: 'Categorías', sublabel: 'Cantera y proyección' },
      { value: '7', label: 'Líneas de trabajo', sublabel: 'Cancha y formación' },
      { value: '100%', label: 'Enfoque formativo', sublabel: 'Valores y disciplina' },
      { value: 'Local', label: 'Sede y comunidad', sublabel: cityLabel },
    ],
  });
}
