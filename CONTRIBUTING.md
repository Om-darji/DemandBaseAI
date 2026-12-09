# Contributing to MarketPulse

Thank you for contributing to **MarketPulse**! Please follow these engineering conventions.

## Branch Strategy

- `main`: Production-ready releases only.
- `develop`: Integration branch for verified features.
- `feature/<scope>`: Feature implementation branches created from `develop`.
- `fix/<scope>`: Bug-fix branches created from `develop`.
- `docs/<scope>`: Documentation updates.
- `refactor/<scope>`: Structural improvements without behavior changes.
- `release/<version>`: Release preparation targeting `main`.

Never commit directly to `main`.

## Commit Message Convention

This repository follows **Conventional Commits**:

```text
<type>(<optional-scope>): <imperative summary>
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`.

Examples:
- `docs(plan): add Phase 0 architecture and database design`
- `feat(auth): implement JWT authentication middleware`
- `fix(intent): prevent duplicate activity score inflation`

## Pull Request Checklist

1. Code follows project layering and ESLint/Prettier rules.
2. Relevant unit/integration/component tests are added and passing.
3. No secrets, `.env` files, or build artifacts are committed.
4. `README.md`, `CHANGELOG.md`, and relevant `docs/` files are updated.
5. Target `develop` for feature PRs and `main` for release PRs.
