# Adaptación de Serway Física I al programa del examen final

**Fecha:** 2026-12-01  
**Estado:** diseño aprobado, pendiente de revisión del spec  
**Proyecto:** `serway-fisica-quiz`

## 1. Objetivo

Convertir la aplicación actual de preguntas aleatorias en una plataforma de práctica
enfocada exclusivamente en el programa del examen final de Física I, con:

- banco auditado y ampliado;
- filtros por unidad, tema y dificultad;
- práctica aleatoria, por unidad/tema y repaso de errores;
- progreso independiente por configuración;
- seguimiento histórico de respuestas y errores;
- referencias a la numeración impresa del libro;
- build de Vite compatible con Vercel, sin backend.

El criterio rector es la fidelidad al programa y a las fuentes antes que el volumen de
preguntas.

## 2. Contexto relevado

- `src/App.jsx` contiene toda la interfaz y la lógica en 552 líneas.
- `src/data/questions.json` contiene 110 preguntas, 5 por cada uno de 22 capítulos.
- La clasificación actual usa capítulo, no unidad/tema del programa.
- Las dificultades actuales son `baja`, `media` y `alta`; la nueva interfaz usará
  `facil`, `media` y `dificil`.
- La persistencia actual usa `serway-fisica-quiz-progress-v1` y un único recorrido.
- Los capítulos 2, 3, 11, 12 y 13 a 22 quedan fuera del programa.
- En los capítulos 1, 4, 5, 6, 7, 8, 9 y 10 solo entran las secciones indicadas.
- El desfase del libro fue confirmado: página impresa + 28 = página PDF.
- El solucionario no muestra el mismo desfase: su página PDF 255 contiene la página
  impresa 255. Para evitar atribuir soluciones a ejercicios equivocados, se indexará
  por capítulo y número de ejercicio. Las referencias visibles de la app usarán solo la
  numeración impresa del libro.

## 3. Alcance del programa

`src/data/examScope.js` será la única fuente de verdad para unidades, temas, páginas y
conceptos. Los nombres se conservarán tal como los usa el profesor.

### Unidad 1 — Dinámica de la partícula

1. **Sistema de unidades mecánicas** — páginas impresas 2-6 y 10.
2. **Fuerza y masa** — páginas impresas 100-116.
   - Fuerza de contacto.
   - Sistemas inerciales y no inerciales.
   - Primera ley de Newton.
   - Segunda ley de Newton.
   - Tercera ley de Newton.
   - Peso y masa.
3. **Fuerza de rozamiento** — páginas impresas 119-124.
4. **Dinámica del movimiento circular uniforme** — páginas impresas 84-85, 137-138 y
   140-142.

### Unidad 2 — Trabajo y energía

1. **Trabajo realizado por una fuerza constante** — páginas impresas 163-170.
2. **Potencia, unidades** — páginas impresas 213-215.
3. **Teorema de la energía cinética** — páginas impresas 174-180.
4. **Fuerzas conservativas y no conservativas** — páginas impresas 181-184.
5. **Energía potencial** — páginas impresas 181-184.
6. **Conservación de la energía mecánica** — páginas impresas 195-202 y 204-207.
7. **Ley de conservación de la energía** — páginas impresas 195-202 y 204-207.

### Unidad 3 — Dinámica de un sistema de partículas

1. **Centro de masa** — páginas impresas 245-251.
   - Movimiento del centro de masa.
2. **Cantidad de movimiento de una partícula** — páginas impresas 227-238.
   - Conservación de la cantidad de movimiento.
   - Impulso.
   - Colisiones elásticas e inelásticas.

### Unidad 4 — Cinemática de rotación

1. **Movimiento de rotación** — páginas impresas 269-276.
   - Desplazamiento angular.
   - Velocidad angular media.
   - Velocidad angular instantánea.
   - Cantidades rotacionales como vectores.
   - Rotaciones con aceleración angular constante.

### Bloque 5 — Dinámica de rotación del cuerpo rígido

1. **Momento de inercia** — páginas impresas 278-285.
   - Teorema de los ejes paralelos.
   - Momento de una fuerza.
2. **Teorema del momento cinético** — páginas impresas 276-278 y 287-290.
   - Dinámica rotacional de un sólido alrededor de un eje.
   - Energía cinética de un sólido en rotación.

La clasificación tendrá 16 temas agrupados en 5 bloques. Los conceptos internos se
guardarán como metadatos para auditoría y cobertura, sin agregar una tercera dimensión
de filtros a la interfaz.

## 4. Arquitectura de archivos

```text
src/
  App.jsx
  main.jsx
  index.css
  components/
    Header.jsx
    FilterPanel.jsx
    ModeTabs.jsx
    ProgressSummary.jsx
    ProgressByUnit.jsx
    QuestionCard.jsx
    CompletionScreen.jsx
    EmptyState.jsx
    ResetDialog.jsx
    StorageBanner.jsx
    Icon.jsx
  hooks/
    useQuizEngine.js
  lib/
    storage.js
    questions.js
    progress.js
  data/
    examScope.js
    questions.json
    questions.archive.json
scripts/
  validate-questions.mjs
  coverage-report.mjs
COVERAGE.md
```

Reglas:

- `App.jsx` compone vistas y no contiene reglas de filtrado, selección o persistencia.
- `examScope.js` no importa React.
- `questions.js` y `progress.js` serán funciones puras y testeables.
- `storage.js` recibirá una abstracción de almacenamiento para poder probar fallos.
- No se agregarán dependencias externas, backend ni autenticación.

## 5. Modelo de datos del programa

```js
{
  id: 'unit-1',
  order: 1,
  title: 'Dinámica de la partícula',
  shortTitle: 'Unidad 1',
  topics: [
    {
      id: 'force-and-mass',
      title: 'Fuerza y masa',
      pages: [{ from: 100, to: 116 }],
      concepts: [
        { id: 'contact-forces', title: 'Fuerza de contacto' },
        { id: 'inertial-frames', title: 'Sistemas inerciales y no inerciales' }
      ]
    }
  ]
}
```

Contrato:

- IDs estables y únicos.
- Páginas siempre impresas.
- Los rangos pueden ser múltiples y discontinuos.
- Se exportarán helpers para buscar unidad, tema, conceptos y validar pertenencia.

## 6. Modelo de datos de preguntas

```js
{
  id: 'FIS-021',
  unitId: 'unit-1',
  topicId: 'force-and-mass',
  conceptIds: ['newton-first-law'],
  topicIds: ['force-and-mass'],
  difficulty: 'media',
  type: 'multiple_choice',
  question: 'Enunciado original',
  options: [
    { id: 'a', text: '...' },
    { id: 'b', text: '...' },
    { id: 'c', text: '...' },
    { id: 'd', text: '...' }
  ],
  correctOptionId: 'c',
  explanation: 'Justificación conceptual.',
  source: {
    bookPage: 102,
    bookPages: [102, 103],
    verification: 'textbook',
    related: []
  }
}
```

Reglas:

- `questions.json` tendrá `schemaVersion: 2`.
- `topicIds` es obligatorio, contiene al menos el tema principal y no admite
  duplicados.
- `topicId` debe estar incluido en `topicIds` y define la clasificación principal.
- `conceptIds` es obligatorio y debe pertenecer al tema principal.
- `difficulty` admite `facil`, `media` y `dificil`.
- `source.bookPage` es obligatorio y debe estar dentro de un rango del tema principal.
- `source.related` contendrá una referencia impresa por cada tema secundario.
- `verification` admite `textbook` o `solucionario`.
- No se atribuirá una pregunta al solucionario si no existe una correspondencia
  identificable.
- No se copiarán enunciados literales del libro.

### Preguntas integradoras entre unidades

Una pregunta puede combinar conceptos de más de una unidad. Ejemplo: conservación de
la energía y conservación de la cantidad de movimiento en una colisión, o fuerza neta
y trabajo realizado.

La pregunta se clasifica así:

```js
{
  id: 'FIS-150',
  unitId: 'unit-2',
  topicId: 'mechanical-energy-conservation',
  topicIds: [
    'mechanical-energy-conservation',
    'particle-momentum'
  ],
  conceptIds: ['energy-conservation-collision'],
  difficulty: 'dificil',
  question: 'En una colisión aislada, ¿qué permite afirmar que la energía mecánica no se conserva aunque la cantidad de movimiento sí?',
  source: {
    bookPage: 199,
    bookPages: [195, 202],
    verification: 'textbook',
    related: [
      {
        topicId: 'particle-momentum',
        bookPage: 231,
        bookPages: [227, 238]
      }
    ]
  }
}
```

Semántica:

- `unitId` y `topicId` siguen siendo la clasificación principal y evitan contar dos
  veces la pregunta en el total del banco.
- `topicIds` incluye todos los temas relacionados, posiblemente de otras unidades.
- La pregunta aparece si el filtro seleccionado intersecta cualquiera de sus
  `topicIds`.
- Si aparece por varios temas a la vez, se elimina por ID antes de construir la cola.
- Cada referencia de `source.related` debe caer dentro de las páginas del tema
  secundario correspondiente.
- La UI muestra la unidad y el tema principales y una línea “Relacionada con” con los
  temas secundarios.
- La cobertura distingue preguntas propias de integradoras, pero el total del banco
  cuenta cada ID una sola vez.

No se impondrá un cupo artificial de preguntas integradoras. Se incluirán cuando la
relación conceptual sea real y aporte valor, con una meta orientativa de 10 a 20
preguntas de este tipo.

## 7. Auditoría del banco original

Proceso:

1. Guardar una copia íntegra en `src/data/questions.archive.json`.
2. Revisar las 110 preguntas por contenido, no por capítulo.
3. Conservar el ID original en las preguntas que permanezcan activas.
4. Reclasificar las que sean válidas pero tengan metadatos antiguos.
5. Archivar las que pertenezcan a contenidos excluidos o sean incorrectas.
6. No reutilizar IDs de preguntas descartadas para preguntas nuevas.
7. Registrar en `COVERAGE.md`:
   - total revisado;
   - incorporadas;
   - excluidas;
   - nuevas;
   - total final;
   - IDs o rangos excluidos.

Las preguntas originales conservadas podrán recibir correcciones de redacción,
dificultad, explicación y fuente, pero mantendrán su ID.

## 8. Cobertura y ampliación

Objetivo: 90-115 preguntas activas.

Criterios:

- Mínimo 3 preguntas propias por tema.
- Los temas amplios deben cubrir todos sus conceptos internos y tener entre 5 y 10
  preguntas propias.
- Al menos dos niveles de dificultad por tema.
- Las preguntas integradoras suman cobertura conceptual, pero no reemplazan el mínimo
  de preguntas propias.
- Prioridad a preguntas teóricas y conceptuales.
- Cálculos simples solo cuando evalúen comprensión de una relación o condición.
- Cuatro opciones plausibles, una sola correcta.
- Explicaciones coherentes con el libro.
- Sin duplicados ni preguntas triviales para inflar el total.

Estados de cobertura:

- **Cubierto:** cumple el mínimo de propias, cubre sus conceptos entre preguntas propias
  e integradoras y tiene diversidad de dificultad.
- **Parcial:** tiene preguntas, pero falta un concepto, el mínimo propio o diversidad.
- **Sin preguntas:** no tiene preguntas activas.

Conteo:

- El total del banco cuenta cada ID una sola vez.
- Una pregunta integradora se contabiliza como propia solo en su tema principal.
- En los demás temas de `topicIds` se contabiliza como integradora.
- Los filtros y las rondas usan la unión sin duplicados.

Las preguntas nuevas usarán IDs desde `FIS-111` en adelante.

## 9. Filtros

Estado de filtros:

```js
{
  mode: 'random' | 'focused' | 'errors',
  unitIds: ['unit-1'],
  topicIds: ['force-and-mass'],
  difficulty: 'all' | 'facil' | 'media' | 'dificil'
}
```

Comportamiento:

- Las unidades disponibles son las 5 del programa.
- Al seleccionar una unidad se habilitan sus temas.
- Al deseleccionar una unidad se eliminan sus temas del filtro.
- “Todos los temas” selecciona los temas de las unidades activas.
- “Ninguno” deja el conjunto vacío y muestra un estado vacío, no un error.
- Los filtros se combinan por intersección.
- Una pregunta coincide si al menos uno de sus `topicIds` está seleccionado.
- Las preguntas integradoras aparecen al estudiar cualquiera de sus unidades o temas.
- El conjunto filtrado se deduplica por ID, aunque la pregunta coincida por varios
  temas.
- “Todas las unidades” incluye solo preguntas activas del programa y cuenta cada una
  una sola vez.
- La dificultad `all` no filtra.
- Los filtros se persisten para restaurar la última configuración.

Métricas dinámicas:

- preguntas disponibles en el conjunto filtrado;
- cuántas de ellas son propias y cuántas integradoras;
- respondidas en la sesión;
- pendientes en la ronda;
- porcentaje de avance;
- correctas e incorrectas.

En la vista de una pregunta integradora se muestra “Relacionada con” y los temas
secundarios. El progreso de una sesión cuenta la pregunta una vez, aunque se haya
iniciado desde otra unidad.

## 10. Modos de práctica

### Aleatorio

- Toma el conjunto filtrado, incluidas las integradoras que correspondan.
- Genera una cola mezclada una sola vez.
- Persiste la cola para que recargar no cambie el orden.
- No repite preguntas dentro de la ronda.
- Al responder la última, muestra finalización.

### Por unidad o tema

- Permite enfocar una unidad o un tema.
- Usa el mismo motor de cola.
- Incluye las preguntas propias y las integradoras vinculadas a esa selección.
- La clave de sesión incluye la selección enfocada.
- Volver a una selección previa retoma su progreso.
- Una misma pregunta integradora puede tener progreso independiente en dos sesiones
  distintas; el historial global siempre conserva ambos intentos.
- La UI ofrece atajos para comenzar una unidad o un tema, además del filtro manual.

### Repaso de errores

- Construye la cola con preguntas cuyo último intento fue incorrecto.
- Respeta los filtros activos, incluidas las integradoras.
- Si una pregunta integradora tiene errores, puede aparecer al repasar cualquiera de sus
  unidades o temas, sin duplicarse dentro de la misma ronda.
- Permite reintentar y muestra la explicación.
- Cada intento se agrega al historial global.
- Acertar actualiza el último resultado, pero no borra los errores históricos.
- Al completar, muestra el resultado del repaso y permite iniciar otro con los errores
  que sigan pendientes.
- Si no hay errores en el conjunto filtrado, muestra un estado vacío explicativo.

## 11. Persistencia

Clave nueva: `serway-fisica-quiz-progress-v2`.

```js
{
  schemaVersion: 2,
  lastConfig: { ... },
  sessions: {
    'random|unit-1|force-and-mass|media': {
      key: '...',
      mode: 'random',
      config: { ... },
      queue: ['FIS-021', 'FIS-034'],
      currentIndex: 0,
      currentQuestionId: 'FIS-021',
      selectedOptionId: null,
      isVerified: false,
      seenQuestionIds: ['FIS-021'],
      pendingQuestionIds: ['FIS-022', 'FIS-034'],
      answers: {
        'FIS-021': {
          attempts: 1,
          selectedOptionId: 'c',
          isCorrect: true,
          firstAnsweredAt: '...',
          lastAnsweredAt: '...'
        }
      },
      createdAt: '...',
      updatedAt: '...',
      completedAt: null
    }
  },
  history: {
    'FIS-021': {
      attempts: [
        {
          selectedOptionId: 'c',
          isCorrect: true,
          at: '...',
          sessionKey: '...'
        }
      ],
      lastResult: {
        selectedOptionId: 'c',
        isCorrect: true,
        at: '...',
        sessionKey: '...'
      }
    }
  }
}
```

Decisiones:

- La clave de sesión se construye con modo, unidades ordenadas, temas ordenados y
  dificultad.
- Cambiar un filtro cambia la sesión activa, pero no borra las demás.
- Las estadísticas globales y el historial de errores se derivan del historial.
- El progreso por unidad/tema se deriva del último resultado de cada pregunta.
- La cola y los índices se sanean si cambia el banco.
- Si una sesión guardada contiene IDs inexistentes, se eliminan.
- Si la sesión queda vacía, se reconstruye desde el conjunto filtrado.
- La lectura y escritura se capturan con `try/catch`.
- Si falla la lectura, se comienza con estado limpio y se muestra un aviso.
- Si falla la escritura, la app sigue funcionando en memoria y se muestra un aviso.
- La app no lee ni migra la clave v1.

## 12. Acciones de reinicio

- **Reiniciar ronda actual:** conserva la cola, borra respuestas de la sesión y vuelve
  al inicio; conserva historial global.
- **Iniciar nueva ronda:** genera una cola nueva desde el filtro actual y borra solo el
  progreso de esa sesión; conserva historial global.
- **Reiniciar progreso completo:** elimina la clave v2, todas las sesiones y el
  historial; vuelve a la configuración por defecto.
- Las tres acciones requieren confirmación explícita.
- La finalización de ronda también ofrece nueva ronda.

## 13. Interfaz

Se conserva la identidad visual actual: fondo claro con degradados suaves, tarjetas
blancas, acentos azul/cian, tipografía Inter y bordes redondeados.

Estructura:

- **Header:** marca, indicador de guardado local, botón de reinicio.
- **Hero:** propósito de la práctica y estadísticas globales.
- **Panel de configuración:** modo, unidades, temas y dificultad.
- **Resumen de progreso:** disponibles, respondidas, pendientes, porcentaje, aciertos.
- **Progreso por unidad/tema:** barras compactas y detalle por tema.
- **Pregunta:** unidad y tema principales, temas relacionados cuando sea integradora,
  dificultad, página impresa, ID, progreso, enunciado, cuatro alternativas, verificar,
  resultado, explicación y siguiente.
- **Finalización:** total, correctas, incorrectas, porcentaje y acciones.
- **Diálogos:** confirmación de reinicio y avisos de almacenamiento.

Reglas de interacción:

- No se puede verificar sin alternativa seleccionada.
- Después de verificar se bloquean las alternativas.
- Se muestra la respuesta correcta cuando el intento fue incorrecto.
- La explicación aparece después de verificar.
- El botón siguiente no aparece antes de verificar.
- La vista es responsive; en escritorio puede haber panel lateral y en móvil una sola
  columna.
- Los controles tienen etiquetas accesibles, estados de foco y `aria-pressed` cuando
  corresponda.

## 14. Validación

`npm run validate` ejecutará `scripts/validate-questions.mjs` y comprobará:

1. IDs únicos.
2. Cuatro opciones por pregunta.
3. IDs de opciones únicos dentro de la pregunta.
4. Respuesta correcta existente.
5. Unidad y tema principales existentes.
6. Tema principal perteneciente a la unidad principal.
7. Todos los `topicIds` existentes, sin duplicados e incluyendo el tema principal.
8. Conceptos válidos y pertenecientes al tema principal.
9. Dificultad válida.
10. Página impresa principal dentro del rango del tema principal.
11. Cada referencia de `source.related` dentro del rango de su tema secundario.
12. Verificación declarada.
13. Enunciados no duplicados.
14. Al menos una pregunta propia por tema y cobertura mínima configurada.
15. `schemaVersion` correcto.
16. Total declarado consistente.
17. Ninguna pregunta integradora duplica su ID en una misma cola.

`npm run build` ejecutará la validación antes de `vite build`.

Pruebas unitarias con `node --test`:

- filtrado combinado;
- preguntas integradoras visibles desde ambas unidades;
- deduplicación de integradoras cuando coinciden por varios temas;
- claves de sesión estables;
- mezcla sin repeticiones;
- estadísticas de sesión;
- construcción de cola de errores;
- actualización de último resultado sin borrar historial;
- lectura/escritura tolerante a fallos con un storage falso.

La verificación final incluirá:

- `npm test`;
- `npm run validate`;
- `npm run build`;
- inspección de `dist` para confirmar que no contiene PDFs ni DOCX;
- comprobación manual de flujos principales en el navegador cuando el entorno lo
  permita.

## 15. Seguridad de las fuentes

- `src/data/*.pdf` y `src/data/*.docx` se agregarán a `.gitignore`.
- Los documentos seguirán disponibles localmente.
- Ningún componente, script de producción o entrada de Vite los importará.
- `questions.archive.json` no se importará desde React.
- La app solo expondrá datos derivados: preguntas, clasificación y páginas impresas.

## 16. Documentación

`COVERAGE.md` incluirá:

- tabla por unidad/tema con preguntas propias, integradoras, total disponible y estado;
- conceptos cubiertos por tema;
- cantidad de preguntas integradoras y sus vínculos entre unidades;
- preguntas originales revisadas;
- incorporadas y excluidas;
- preguntas nuevas;
- total final;
- temas con cobertura insuficiente;
- respuestas pendientes de verificación;
- referencias impresas utilizadas;
- nota metodológica sobre el solucionario.

`README.md` se actualizará con:

- funcionalidades;
- comandos;
- estructura de datos;
- cómo agregar preguntas;
- clave de localStorage;
- advertencia sobre documentos de referencia.

## 17. Criterios de aceptación

- Solo hay preguntas del programa en el banco activo.
- Todos los temas tienen cobertura suficiente y documentada.
- Los filtros funcionan individual y conjuntamente.
- Las preguntas integradoras aparecen desde cualquiera de sus unidades o temas y no se
  duplican en una ronda.
- Los tres modos funcionan y conservan su progreso.
- Una ronda no repite preguntas.
- El repaso de errores conserva el historial.
- Las referencias muestran numeración impresa.
- No se pierde progreso al cambiar filtros.
- Reiniciar una ronda no borra el historial global.
- Reiniciar todo borra el progreso v2.
- Los PDF/DOCX no forman parte del despliegue.
- `npm test`, `npm run validate` y `npm run build` terminan sin errores.
- `COVERAGE.md` refleja los datos reales del banco final.

## 18. Fuera de alcance

- Backend, cuentas o sincronización entre dispositivos.
- Nuevas dependencias de UI o gráficos.
- Contenidos del libro ajenos al programa.
- Edición de preguntas desde la interfaz.
- Migración del progreso v1.
- Importación de los PDF/DOCX en tiempo de ejecución.
