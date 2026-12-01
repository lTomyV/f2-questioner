# Física I · Banco de preguntas

Aplicación de práctica teórica construida con React, Vite y Tailwind CSS. Incluye el banco de preguntas JSON en `src/data/questions.json`.

## Requisitos

- Node.js 20.19+ (o una versión compatible más reciente).
- npm.

## Ejecutar localmente

```bash
npm install
npm run dev
```

Vite mostrará la URL local en la terminal.

## Generar build de producción

```bash
npm run build
npm run preview
```

La salida de producción queda en `dist/`.

## Publicar en Vercel

1. Subí esta carpeta a un repositorio de GitHub.
2. En Vercel, elegí **Add New → Project** e importá el repositorio.
3. Vercel detecta Vite automáticamente. Verificá estos valores si necesitás configurarlos:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Hacé clic en **Deploy**.

También podés desplegar desde la terminal con la CLI de Vercel.

## Cómo funciona el progreso

- Al mostrar una pregunta, su `id` se agrega a `seenQuestionIds` en `localStorage`.
- La próxima pregunta se elige aleatoriamente entre las que todavía no fueron vistas.
- La pregunta actual, la opción seleccionada y el resultado también se guardan. Al recargar, se retoma esa pregunta.
- Al terminar las 110 preguntas, se muestra el resumen.
- **Reiniciar** borra el progreso local y comienza una nueva ronda.

La clave de almacenamiento es `serway-fisica-quiz-progress-v1`.

## Cambiar o ampliar preguntas

Reemplazá `src/data/questions.json` respetando esta estructura:

```json
{
  "metadata": {},
  "chapters": [],
  "questions": [
    {
      "id": "FIS-001",
      "chapter": 1,
      "chapterTitle": "Física y medición",
      "topic": "Análisis dimensional",
      "difficulty": "media",
      "type": "multiple_choice",
      "question": "Enunciado de la pregunta",
      "options": [
        { "id": "a", "text": "Opción A" },
        { "id": "b", "text": "Opción B" },
        { "id": "c", "text": "Opción C" },
        { "id": "d", "text": "Opción D" }
      ],
      "correctOptionId": "a",
      "explanation": "Explicación de la respuesta correcta."
    }
  ]
}
```

Cada pregunta debe tener un `id` único y un `correctOptionId` que coincida con el `id` de una de sus opciones.
