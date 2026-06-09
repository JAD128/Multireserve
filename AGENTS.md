# MultiReserve — Agent Guide

## Two projects, one repo

| Path | Stack | Dev command |
|---|---|---|
| `multireserve/` | Java 21, Spring Boot 3.5.5, Maven wrapper, PostgreSQL, JWT | `./mvnw spring-boot:run` (port 8080) |
| `reservas-web/` | React 19, TypeScript ~6.0, Vite 8, Tailwind v4 | `npm run dev` (port 5173) |

## Backend gotchas

- **`src/main/resources/` is missing.** Spring Boot will not start without `application.properties` or `application.yml`. Create it first with at minimum a datasource URL for PostgreSQL.
- Entrypoint: `com.epw.multireserve.MultireserveApplication`
- Layered structure: `controller/` → `service/` → `repository/` — DTOs in `dto/`, enums in `entity/`.
- Lombok required. Annotation processor is configured in `pom.xml`.
- Default admin seeded on startup: `admin@gmail.com` / `123456` (see `config/DataInitializer.java`).
- CORS locked to `http://localhost:5173` (see `security/SecurityConfig.java`).
- RBAC: ADMIN, EMPLOYEE, CLIENT. Route security uses `hasRole`/`hasAnyRole`.
- Swagger UI available at `http://localhost:8080/swagger-ui.html` (springdoc).
- No tests exist beyond the auto-generated placeholder.

## Frontend gotchas

- Build: `npm run build` (runs `tsc -b && vite build`).
- Lint: `npm run lint` (ESLint flat config, `eslint.config.js`). No typecheck or test scripts.
- Vite proxies `/api` → `http://localhost:8080`; axios baseURL is `http://localhost:8080/api`.
- JWT stored in `localStorage` under `"user"` (full object) and `"token"` (raw string). `AuthContext` reads on mount.
- Route protection via `<PrivateRoute allowedRoles={[...]}>` component. Public routes: `/login`, `/register`.
- React Query available for server state; direct axios calls also in use.
- Tailwind v4 via `@tailwindcss/vite` plugin (no `tailwind.config.js` needed — CSS-based config).

## Theme migration status

### ✅ Complete — Jan 2026 session
- Created `ThemeContext.tsx` with dark/light palettes, persisted in localStorage
- Migrated all 19+ page/component files to use `colors.*` tokens
- Light mode uses semi-transparent glass cards (`bgCard: rgba(255,255,255,0.7)`) and solid inputs (`bgInput: rgba(255,255,255,0.85)`)
- Remaining hardcoded colors are all intentional: brand blues (`#2563eb`), semantic status colors, modal overlays (`rgba(0,0,0,0.75)`), and box-shadows

### Rules
- `bgCard` → transparent glass; `bgInput` → solid for modals/inputs/inner content
- Border tokens via template literal: `` border: `1px solid ${colors.border}` ``
- Hover border → `colors.borderHover`
- All theme-aware files must pass `npm run build` (tsc -b)

## Common workflows

1. Start backend → `cd multireserve && ./mvnw spring-boot:run`
2. Start frontend → `cd reservas-web && npm run dev`
3. Build frontend → `npm run build` (includes type-check via `tsc -b`)
4. Lint frontend → `npm run lint`
