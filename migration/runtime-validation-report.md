# Runtime Validation Report — Phase 10

**Target:** `C:\repo\braganca-tech`  
**Environment:** Windows, Docker Desktop, Node.js v25.9.0

## Summary

| Step | Status | Exit code | Details |
|---|---|---:|---|
| Startup | PASS | 0 | Go image built and local Compose stack switched; `/api/status`, `/actuator/health`, and public profile returned 200 |
| Go tests | PASS | 0 | `go test -count=1 ./...`; disposable-PostgreSQL integration also passed |
| Frontend tests | PASS | 0 | 5 test files, 13 tests |
| Frontend build | PASS | 0 | TypeScript and Vite production build |
| Frontend lint | PASS | 0 | `npm run lint` |
| E2E API | PASS | 0 | 3 multi-step Node test files; 3 passed, 0 failed |
| Browser smoke | PASS | 0 | Public page, catalog, admin login/dashboard/logout, 390×844 viewport |
| Docker Compose | PASS | 0 | Development and production merge with example environment |
| Database preservation | PASS | 0 | V1/V2 history and application row counts unchanged |

## Validation scope

The E2E API flows covered public endpoints, contact persistence/read/delete, protected
route rejection, invalid and valid login, cookie attributes, CSRF, session refresh/logout,
and CRUD persistence for projects, technologies, services, experiences, and profile.
The browser smoke test covered page rendering and responsive navigation.

The Go-only stack was started in a disposable Compose project for end-to-end testing.
Its containers and temporary environment files were removed after the tests; its volume
was retained. The main PostgreSQL volume was not removed, and Flyway V1/V2 were not
reapplied.

## Runtime evidence

- Main Go container memory snapshots: approximately 3.5 MiB idle and 7.0 MiB after
  browser/API validation.
- Main Go Docker image: 9,322,848 bytes.
- Main database Flyway checksums before and after: V1 `-1412279309`, V2 `250777848`.
- Main database row counts before and after: users 1, profile 1, projects 0, technologies
  9, services 6, experiences 0, contacts 2.
- `git diff --check`: exit code 0.

## Verdict

```text
environment:
  docker: AVAILABLE — Docker Desktop daemon responded to docker info
  node: AVAILABLE — v25.9.0
  playwright: AVAILABLE — browser smoke executed in the integrated browser
  infra-tier: PRIMARY(Docker-based) — PostgreSQL and full Compose stack
  browser-tier: PRIMARY(Playwright) — SPA smoke and responsive viewport
startup: PASS — Compose Go backend; readiness via /actuator/health and public routes
integration: PASS — exit_code: 0; Go tests plus PostgreSQL-backed verification
e2e: PASS — exit_code: 0; 3 API journey tests and browser smoke
overall: PASS — Go-only local stack works and existing PostgreSQL state was preserved
```

Production HTTPS was not started because a real `.env.production`, domain, and deployment
credentials were not available.
