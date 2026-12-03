# AGENTS.md — Convenciones del proyecto Task Teams

Este documento aplica a personas y agentes que contribuyen al repositorio.

## Ramas y pull requests

- Las ramas salen siempre de `dev`, con prefijo según el tipo de cambio: `feat/…`, `fix/…`, `chore/…`.
- Los PR apuntan siempre a `dev`, **nunca** a `main`.
- Ningún agente fusiona PR: la fusión la hace un humano (el PO).
- `npm run verify` (typecheck + lint + test) tiene que estar en verde antes de abrir un PR.
- Las migraciones de Prisma van en un PR propio o claramente marcadas en el título.

## Idioma

- Todo texto para personas va en español: planes, notas, descripciones y comentarios de PR, veredictos de revisión.
- El código, los identificadores y las claves JSON van en inglés.

## Arquitectura

- La lógica de negocio vive en `lib/` (servicios).
- Los route handlers solo validan la entrada con Zod, llaman al servicio y responden.
- Toda entrada se valida con Zod antes de llegar al servicio.

## Aislamiento entre equipos y organizaciones (no negociable)

- Toda consulta a datos de dominio se filtra por `teamId` u `organizationId` obtenido de la **sesión**,
  nunca del body, la query ni las cabeceras.
- Un recurso de otro equipo u organización devuelve **404**, no 403, para no permitir enumerar IDs.
- Cada endpoint nuevo incluye una prueba de autorización cruzada: el usuario del equipo A recibe 404
  al pedir un recurso del equipo B.

## Secretos y configuración

- Sin secretos en el código. Las variables van en `.env` (ignorado por git).
- Mantén `.env.example` actualizado con cada variable nueva (solo nombres y valores de ejemplo).

## Pruebas

- Las pruebas viven en `tests/` y se ejecutan con Vitest (`npm run test`).
- Se trabaja con TDD: primero la prueba que falla, luego la implementación.
