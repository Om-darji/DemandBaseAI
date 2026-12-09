# Changelog

All notable changes to **MarketPulse** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added (Phase 1 – Project Foundation & Environment Setup)
- Configured root `package.json` (`concurrently`, `prettier`), `.gitignore`, `.prettierrc`, `.env.example`, `server/.env.example`, and `client/.env.example`.
- Scaffolded `server/` Express + Mongoose backend with `config/db.js`, `config/env.js`, centralized `ApiError`/`errorHandler`/`notFoundHandler`, `apiResponse`, `asyncHandler`, security middleware (`helmet`, `cors`, `express-rate-limit`), and `GET /api/v1/health`.
- Scaffolded `client/` Vite + React + React Router + Axios + Tailwind CSS v4 frontend with `HomePage` health status check.
- Added ESLint v9 configs for `server/` and `client/`, Jest + Supertest + `mongodb-memory-server` backend tests, and Vitest + React Testing Library frontend tests.

### Added (Phase 0 – Repository Audit & Project Planning)
- Initialized `develop` and `docs/phase-0-planning` Git branches.
- Added comprehensive `README.md` covering problem statement, objectives, planned MERN architecture, demonstration scenario (GemCraft ERP), and roadmap.
- Created planning & design documentation under `docs/`:
  - `PROJECT_PLAN.md`
  - `ARCHITECTURE.md`
  - `DATABASE_SCHEMA.md`
  - `ER_DIAGRAM.md`
  - `ROLE_PERMISSIONS.md`
  - `API_DOCUMENTATION.md`
  - `DECISIONS.md`
  - `TESTING_STRATEGY.md`
  - `DEPLOYMENT.md`
  - `DEVELOPMENT_LOG.md`
- Added `CONTRIBUTING.md` and `.github/PULL_REQUEST_TEMPLATE.md`.
