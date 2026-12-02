export const DIFFICULTIES = [
  { id: 'facil', label: 'Fácil' },
  { id: 'media', label: 'Media' },
  { id: 'dificil', label: 'Difícil' },
]

export const EXAM_BLOCKS = [
  {
    id: 'unit-1',
    order: 1,
    title: 'Dinámica de la partícula',
    shortTitle: 'Unidad 1',
    topics: [
      {
        id: 'mechanical-units',
        title: 'Sistema de unidades mecánicas',
        shortTitle: 'Unidades mecánicas',
        order: 1,
        pages: [
          { from: 2, to: 6 },
          { from: 10, to: 10 },
        ],
        concepts: [
          { id: 'mechanical-units-system', title: 'Sistema de unidades mecánicas' },
        ],
      },
      {
        id: 'force-and-mass',
        title: 'Fuerza y masa',
        shortTitle: 'Fuerza y masa',
        order: 2,
        pages: [{ from: 100, to: 116 }],
        concepts: [
          { id: 'contact-forces', title: 'Fuerza de contacto' },
          { id: 'inertial-noninertial-frames', title: 'Sistemas inerciales y no inerciales' },
          { id: 'newton-first-law', title: 'Primera ley de Newton' },
          { id: 'newton-second-law', title: 'Segunda ley de Newton' },
          { id: 'newton-third-law', title: 'Tercera ley de Newton' },
          { id: 'weight-and-mass', title: 'Peso y masa' },
        ],
      },
      {
        id: 'friction',
        title: 'Fuerza de rozamiento',
        shortTitle: 'Rozamiento',
        order: 3,
        pages: [{ from: 119, to: 124 }],
        concepts: [
          { id: 'friction-force', title: 'Fuerza de rozamiento' },
        ],
      },
      {
        id: 'uniform-circular-dynamics',
        title: 'Dinámica del movimiento circular uniforme',
        shortTitle: 'Dinámica circular uniforme',
        order: 4,
        pages: [
          { from: 84, to: 85 },
          { from: 137, to: 138 },
          { from: 140, to: 142 },
        ],
        concepts: [
          { id: 'uniform-circular-dynamics', title: 'Dinámica del movimiento circular uniforme' },
        ],
      },
    ],
  },
  {
    id: 'unit-2',
    order: 2,
    title: 'Trabajo y energía',
    shortTitle: 'Unidad 2',
    topics: [
      {
        id: 'constant-force-work',
        title: 'Trabajo realizado por una fuerza constante',
        shortTitle: 'Trabajo constante',
        order: 1,
        pages: [{ from: 163, to: 170 }],
        concepts: [
          { id: 'constant-force-work', title: 'Trabajo realizado por una fuerza constante' },
        ],
      },
      {
        id: 'power-units',
        title: 'Potencia, unidades',
        shortTitle: 'Potencia',
        order: 2,
        pages: [{ from: 213, to: 215 }],
        concepts: [
          { id: 'power-units', title: 'Potencia, unidades' },
        ],
      },
      {
        id: 'work-kinetic-energy',
        title: 'Teorema de la energía cinética',
        shortTitle: 'Energía cinética',
        order: 3,
        pages: [{ from: 174, to: 180 }],
        concepts: [
          { id: 'work-kinetic-energy-theorem', title: 'Teorema de la energía cinética' },
        ],
      },
      {
        id: 'conservative-nonconservative-forces',
        title: 'Fuerzas conservativas y no conservativas',
        shortTitle: 'Fuerzas conservativas',
        order: 4,
        pages: [{ from: 181, to: 184 }],
        concepts: [
          { id: 'conservative-nonconservative-forces', title: 'Fuerzas conservativas y no conservativas' },
        ],
      },
      {
        id: 'potential-energy',
        title: 'Energía potencial',
        shortTitle: 'Energía potencial',
        order: 5,
        pages: [{ from: 181, to: 184 }],
        concepts: [
          { id: 'potential-energy', title: 'Energía potencial' },
        ],
      },
      {
        id: 'mechanical-energy-conservation',
        title: 'Conservación de la energía mecánica',
        shortTitle: 'Conservación energía mecánica',
        order: 6,
        pages: [
          { from: 195, to: 202 },
          { from: 204, to: 207 },
        ],
        concepts: [
          { id: 'mechanical-energy-conservation', title: 'Conservación de la energía mecánica' },
        ],
      },
      {
        id: 'energy-conservation-law',
        title: 'Ley de conservación de la energía',
        shortTitle: 'Conservación de energía',
        order: 7,
        pages: [
          { from: 195, to: 202 },
          { from: 204, to: 207 },
        ],
        concepts: [
          { id: 'energy-conservation-law', title: 'Ley de conservación de la energía' },
        ],
      },
    ],
  },
  {
    id: 'unit-3',
    order: 3,
    title: 'Dinámica de un sistema de partículas',
    shortTitle: 'Unidad 3',
    topics: [
      {
        id: 'center-of-mass',
        title: 'Centro de masa',
        shortTitle: 'Centro de masa',
        order: 1,
        pages: [{ from: 245, to: 251 }],
        concepts: [
          { id: 'center-of-mass', title: 'Centro de masa' },
          { id: 'center-of-mass-motion', title: 'Movimiento del centro de masa' },
        ],
      },
      {
        id: 'particle-momentum',
        title: 'Cantidad de movimiento de una partícula',
        shortTitle: 'Cantidad de movimiento',
        order: 2,
        pages: [{ from: 227, to: 238 }],
        concepts: [
          { id: 'particle-momentum', title: 'Cantidad de movimiento de una partícula' },
          { id: 'momentum-conservation', title: 'Conservación de la cantidad de movimiento' },
          { id: 'impulse', title: 'Impulso' },
          { id: 'elastic-inelastic-collisions', title: 'Colisiones elásticas e inelásticas' },
        ],
      },
    ],
  },
  {
    id: 'unit-4',
    order: 4,
    title: 'Cinemática de rotación',
    shortTitle: 'Unidad 4',
    topics: [
      {
        id: 'rotational-motion',
        title: 'Movimiento de rotación',
        shortTitle: 'Movimiento de rotación',
        order: 1,
        pages: [{ from: 269, to: 276 }],
        concepts: [
          { id: 'angular-displacement', title: 'Desplazamiento angular' },
          { id: 'average-angular-velocity', title: 'Velocidad angular media' },
          { id: 'instantaneous-angular-velocity', title: 'Velocidad angular instantánea' },
          { id: 'rotational-vectors', title: 'Cantidades rotacionales como vectores' },
          { id: 'constant-angular-acceleration', title: 'Rotaciones con aceleración angular constante' },
        ],
      },
    ],
  },
  {
    id: 'block-5',
    order: 5,
    title: 'Dinámica de rotación del cuerpo rígido',
    shortTitle: 'Bloque 5',
    topics: [
      {
        id: 'moment-of-inertia',
        title: 'Momento de inercia',
        shortTitle: 'Momento de inercia',
        order: 1,
        pages: [{ from: 278, to: 285 }],
        concepts: [
          { id: 'moment-of-inertia', title: 'Momento de inercia' },
          { id: 'parallel-axis-theorem', title: 'Teorema de los ejes paralelos' },
          { id: 'torque', title: 'Momento de una fuerza' },
        ],
      },
      {
        id: 'angular-momentum-theorem',
        title: 'Teorema del momento cinético',
        shortTitle: 'Momento cinético',
        order: 2,
        pages: [
          { from: 276, to: 278 },
          { from: 287, to: 290 },
        ],
        concepts: [
          { id: 'angular-momentum-theorem', title: 'Teorema del momento cinético' },
          { id: 'rotational-dynamics-rigid-body', title: 'Dinámica rotacional de un sólido alrededor de un eje' },
          { id: 'rotational-kinetic-energy', title: 'Energía cinética de un sólido en rotación' },
        ],
      },
    ],
  },
]

export const ALL_TOPICS = EXAM_BLOCKS.flatMap((unit) =>
  unit.topics.map((topic) => ({ ...topic, unitId: unit.id })),
)

export const TOPIC_BY_ID = new Map(ALL_TOPICS.map((topic) => [topic.id, topic]))
export const UNIT_BY_ID = new Map(EXAM_BLOCKS.map((unit) => [unit.id, unit]))

export function getTopicById(topicId) {
  return TOPIC_BY_ID.get(topicId) ?? null
}

export function getUnitById(unitId) {
  return UNIT_BY_ID.get(unitId) ?? null
}

export function getTopicsForUnits(unitIds) {
  const selected = new Set(Array.isArray(unitIds) ? unitIds : [])
  return ALL_TOPICS.filter((topic) => selected.has(topic.unitId))
}

export function getTopicIdsForUnits(unitIds) {
  return getTopicsForUnits(unitIds).map((topic) => topic.id)
}

export function getTopicUnitId(topicId) {
  return getTopicById(topicId)?.unitId ?? null
}

export function isPageInTopic(topicId, page) {
  const topic = getTopicById(topicId)
  if (!topic || !Number.isInteger(page)) return false
  return topic.pages.some((range) => page >= range.from && page <= range.to)
}

export function getTopicPagesLabel(topicId) {
  const topic = getTopicById(topicId)
  if (!topic) return ''
  const ranges = topic.pages.map((range) =>
    range.from === range.to ? String(range.from) : `${range.from}-${range.to}`,
  )
  return `pp. ${ranges.join(', ')}`
}
