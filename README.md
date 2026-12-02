# Física I · Práctica por programa de examen

Aplicación web para practicar Física I (Serway & Jewett, 7a ed.) con un banco alineado al programa oficial del examen. Permite filtrar por unidad, tema y dificultad, practicar errores, y guardar progreso localmente.

## Requisitos

- Node.js 20.19+ (o compatible).
- npm.

## Comandos

```bash
npm install
npm run dev       # servidor de desarrollo
npm run test      # pruebas (node --test)
npm run validate  # valida src/data/questions.json
npm run coverage  # genera reporte de cobertura en consola
npm run build     # ejecuta validate y luego vite build
npm run preview   # previsualiza dist/
```

`npm run build` falla si la validación del banco falla. La salida de producción queda en `dist/`.

## Estructura

```text
src/
  components/        # UI de presentación
  data/
    examScope.js     # fuente de verdad: unidades, temas, páginas, conceptos
    questions.json   # banco activo (schema v2)
    questions.archive.json  # archivo histórico, no importado por React
  hooks/
    useQuizEngine.js # orquestación de estado
  lib/
    questions.js     # filtros, claves de sesión, colas
    progress.js      # progreso, historial, errores
    storage.js       # localStorage seguro
    validation.js    # validación del banco
scripts/
  validate-questions.mjs
  coverage-report.mjs
tests/               # pruebas con node --test
```

## Alcance del banco

- 5 unidades / bloques del programa oficial.
- 16 temas con páginas impresas del libro.
- 102 preguntas activas: 90 propias por tema + 12 integradoras.
- 4 opciones por pregunta y una sola correcta.
- Las páginas guardadas son páginas impresas; nunca páginas del visor PDF.

`examScope.js` es la fuente de verdad del temario. No se deben agregar temas, unidades o páginas fuera del programa.

## Filtros y modos

- **Aleatorio**: mezcla preguntas del filtro actual.
- **Unidad / tema**: práctica enfocada por selección.
- **Errores**: repasa preguntas cuyo último resultado fue incorrecto dentro del filtro actual.

Filtros disponibles: unidades, temas dependientes, dificultad (`Todas`, `Fácil`, `Media`, `Difícil`). Las preguntas integradoras aparecen cuando su tema principal o relacionado está dentro del filtro, sin duplicarse en la misma ronda.

## Persistencia

- Clave: `serway-fisica-quiz-progress-v2`.
- Se guarda configuración, sesiones por filtro, respuestas, historial e intentos.
- No se migra la clave v1 antigua.
- Si `localStorage` está corrupto, bloqueado o lleno, la app muestra un aviso y sigue funcionando en memoria.

## Esquema de preguntas (`questions.json`)

```json
{
  "schemaVersion": 2,
  "metadata": {
    "questionCount": 102
  },
  "questions": [
    {
      "id": "FIS-111",
      "unitId": "unit-1",
      "topicId": "force-and-mass",
      "topicIds": ["force-and-mass"],
      "conceptIds": ["newton-second"],
      "difficulty": "media",
      "question": "Enunciado",
      "options": [
        { "id": "a", "text": "Opción A" },
        { "id": "b", "text": "Opción B" },
        { "id": "c", "text": "Opción C" },
        { "id": "d", "text": "Opción D" }
      ],
      "correctOptionId": "a",
      "explanation": "Explicación breve.",
      "source": {
        "bookPage": 105,
        "bookPages": [105],
        "verification": "textbook",
        "related": []
      }
    }
  ]
}
```

### Reglas al agregar preguntas

- ID único. Los IDs originales activos se conservan; los nuevos continúan desde `FIS-111`.
- `topicId` debe pertenecer a `unitId`; `topicIds` incluye el tema principal.
- `bookPage` y páginas relacionadas deben caer dentro del rango impreso del tema en `examScope.js`.
- `conceptIds` deben existir en el tema.
- Dificultad: `facil`, `media` o `dificil`.
- Las integradoras usan `topicIds` de más de un tema y deben declarar `source.related` para temas secundarios.
- Ejecutá `npm run validate` antes de dar por válida una modificación.

## Fuentes y archivos locales

- Los PDF/DOCX fuente pueden existir localmente en `src/data/`, pero están ignorados por git y **no deben importarse desde React ni incluirse en el bundle**.
- `questions.archive.json` es histórico y tampoco se importa desde React.
- Para consultar el libro: página PDF = página impresa + 28. El solucionario se indexa por capítulo/ejercicio, no por ese desplazamiento.

## Cobertura

Ver `COVERAGE.md` y ejecutar `npm run coverage` para regenerar el reporte.
