# Task Teams

API y app web interna para que varias organizaciones gestionen tareas por equipo.

## Requisitos

- Node.js 20 o superior (ver `.nvmrc`).
- npm.

## Puesta en marcha

```bash
npm ci
cp .env.example .env
npm run dev
```

La app queda disponible en <http://localhost:3000>.

## Scripts

| Script                 | Descripción                                                        |
| ---------------------- | ------------------------------------------------------------------ |
| `npm run dev`          | Servidor de desarrollo de Next.js.                                 |
| `npm run build`        | Build de producción.                                               |
| `npm run start`        | Sirve el build de producción.                                      |
| `npm run typecheck`    | Comprobación de tipos con TypeScript (`tsc`).                      |
| `npm run lint`         | ESLint sobre todo el repositorio.                                  |
| `npm run test`         | Pruebas con Vitest (`tests/`).                                     |
| `npm run format`       | Formatea el código con Prettier.                                   |
| `npm run format:check` | Comprueba el formato sin modificar archivos.                       |
| `npm run verify`       | typecheck + lint + test. Debe estar en verde antes de abrir un PR. |

## Convenciones

Las convenciones de trabajo (ramas, PR, idioma, aislamiento entre equipos) están en [AGENTS.md](./AGENTS.md).
