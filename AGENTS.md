# AGENTS.md

Reglas del proyecto para los agentes de IA (y para las personas). Léelo antes de trabajar
cualquier tarjeta. Si una tarjeta contradice este archivo, gana este archivo: detente y
pregunta en la tarjeta.

## Stack

- Next.js 15 (App Router) con TypeScript estricto.
- Node 22 y npm (usa `npm ci`, nunca `npm install` en CI).
- Vitest para pruebas unitarias; Playwright y axe para E2E y accesibilidad.
- Hosting en Laravel Forge: staging `prueba2-dev`, producción `prueba2-prod`.

## Comandos

| Comando | Para qué |
|---|---|
| `npm run verify` | Tipos + lint + pruebas. Debe quedar en verde antes de abrir un PR. |
| `npm run format:check` | Formato con Prettier. |
| `npm run test:coverage` | Pruebas con cobertura mínima. |
| `npm run build` | Build de producción. |
| `npm run e2e` | E2E con Playwright contra `BASE_URL` (por defecto `http://localhost:3000`). |

## Ramas y PR

- Crea tu rama desde `dev` y abre el PR hacia `dev`. Nunca hagas push directo a `dev` ni a `main`.
- `main` solo recibe el PR de versión `dev → main`.
- Commits y título del PR en **Conventional Commits**: `feat: ...`, `fix: ...`, `test: ...`,
  `docs: ...`, `chore: ...`, `ci: ...`, `refactor: ...`. El check `conventions` lo exige.
- Un PR por tarjeta. Enlaza la tarjeta en la descripción.
- El PR no se fusiona si algún check está en rojo: verify, conventions, secrets,
  dependencies, codeql, sast y workflows.

## Estructura

- `app/`: páginas y rutas. Las rutas de API son delgadas: validan la entrada, llaman a `lib/` y responden.
- `lib/`: lógica de negocio, sin dependencias de Next.js cuando sea posible.
- `tests/`: pruebas unitarias (`*.test.ts`).
- `e2e/`: pruebas E2E, un archivo por historia con su ID (`e2e/tt-003.spec.ts`).
- `.github/`: workflows, CODEOWNERS y dependabot. Cambios aquí son sensibles.

## Estilo

- Textos de la interfaz, mensajes al usuario, documentación y PR en **español**.
- Nombres de código (variables, funciones, archivos) en **inglés**.
- Nombres descriptivos; comenta solo lo que no es obvio.
- Toda lógica nueva lleva su prueba.

## Seguridad

- Nunca escribas secretos, tokens ni URLs de despliegue en el código. Van como secretos de los
  environments de GitHub (`staging`, `production`). `.env` no se sube al repo; usa `.env.example`.
- Valida toda entrada externa (query, body, headers) antes de usarla.
- No registres datos personales ni tokens en logs (`console.log` en rutas de API está prohibido por Semgrep).
- Historias con `riesgo:sensible`, `requiere-amenazas` o `datos-personales` llevan modelo de
  amenazas en el plan (skill `modelo-de-amenazas`).
- Acciones de GitHub siempre fijadas por SHA y con permisos mínimos.
