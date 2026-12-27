# Registro e inicio de sesión — plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** un cliente se registra, verifica su correo e inicia y cierra sesión.
**Architecture:** la misma instancia de Better Auth sirve a clientes y propietarios; el envío de correo se inyecta como función.
**Tech Stack:** Next.js 16, Better Auth 1.7, Drizzle, shadcn.
**Spec:** docs/superpowers/specs/2026-12-26-registro-e-ingreso-design.md

## Global Constraints
- Contraseña de cliente: 10 a 128. Rol nuevo: `customer`. Nombre: 1 a 100.
- El enlace solo se escribe en terminal con `APP_URL` local.
- Sin dependencias nuevas.

## Review Focus
- Propietario creado antes de S3 (sin verificar) debe seguir entrando.
- Correo ya registrado: misma respuesta, sin cambiar la contraseña ni el rol.
- Enlace manipulado o vencido: no verifica y la página lo explica.
- `callbackURL` externo enviado por el cliente: se ignora.
- Cliente con sesión en `/admin`: acceso restringido.

### Task 1: autenticación de clientes
**Files:** `src/server/auth-probe.ts`, `src/server/owner-auth.ts`, `src/server/provision-owner.ts`, `src/app/api/auth/[...segments]/route.ts`, `db/migrations/0002_*`, `tests/integration/sprint-3.test.ts`.
**Produces:** `createAuthProbe(db, baseURL, secret, allowProvisioning?, sendVerification?: (email: string, url: string) => void)`; `signUpEnabled(): boolean`.
- [ ] Pruebas que fallan, luego código, `pnpm test:integration`, commit.

### Task 2: páginas
**Files:** `src/app/(store)/{registro,ingresar,cuenta}/`, `src/app/(store)/layout.tsx`, `src/components/sign-out-button.tsx`, `tests/e2e/account.spec.ts`, `README.md`.
**Consumes:** `signUpEnabled()`, rutas `POST sign-up/email`, `sign-in/email`, `sign-out`, `GET verify-email`.
- [ ] Prueba de navegador que falla, luego páginas, `pnpm test:e2e`, commit.
