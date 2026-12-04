# Prueba2

API y app web interna para gestionar tareas por equipo.

## Comandos

Requiere Node 22 (ver `.nvmrc`). Instala las dependencias con `npm ci`.

| Comando                 | Descripción                                                         |
| ----------------------- | ------------------------------------------------------------------- |
| `npm run dev`           | Levanta el servidor de desarrollo de Next.js en `localhost:3000`.   |
| `npm run build`         | Genera el build de producción.                                      |
| `npm run start`         | Sirve el build de producción (requiere `npm run build` antes).      |
| `npm run typecheck`     | Genera los tipos de rutas de Next.js y revisa tipos con TypeScript. |
| `npm run lint`          | Revisa el código con ESLint.                                        |
| `npm run test`          | Corre las pruebas unitarias con Vitest.                             |
| `npm run test:coverage` | Corre las pruebas unitarias con reporte de cobertura.               |
| `npm run format`        | Formatea los archivos con Prettier.                                 |
| `npm run format:check`  | Verifica el formato con Prettier sin modificar archivos.            |
| `npm run verify`        | Tipos + lint + pruebas; debe quedar en verde antes de abrir un PR.  |
| `npm run deploy`        | Despliega la app a producción.                                      |

## Configuración local

Copia este ejemplo en `.env.local`:

```bash
TASKS_API_KEY="i3qSEy0KtbQV8lGsF9Z4Bsm4jxP6NJ87ENnXmjzb"
```
