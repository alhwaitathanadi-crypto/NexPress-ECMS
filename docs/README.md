# Project Policies & Documentation

Welcome to the NexPress technical documentation. This directory contains the standards and policies governing the design and development of our ecosystem.

## Core Policies

- **[Design Policy](policies/design.md)**: Visual standards, typography, colors, and UI component behavior.
- **[Development Policy](policies/development.md)**: Coding standards, architecture patterns, and technical workflows.
- **[AI Usage Policy](policies/ai_usage.md)**: Prompt engineering standards, error handling, and resource optimization.
- **[Security & Privacy Policy](policies/security.md)**: Data protection, authentication, and system auditing.
- **[Testing & QA Policy](policies/testing.md)**: Quality assurance strategy, DoD, and cross-platform verification.
- **[Maintenance Policy](policies/maintenance.md)**: Deployment workflow, backups, and documentation maintenance.
- **[Hydration Best Practices](hydration-best-practices.md)**: Rules for avoiding React hydration errors and script management.

## Platform Guides

- **[Architecture Overview](architecture.md)**: Systems diagram, data flow, and tech stack details.
- **[Developer Onboarding](onboarding.md)**: Setup guide for new environment and development workflow.
- **[Localization & RTL Guide](localization_guide.md)**: Rules for adding translations and ensuring RTL consistency.
- **[Editorial User Manual](editor_guide.md)**: Non-technical guide for using CMS features and monitor trends.
- **[API Quick Reference](api_reference.md)**: Summary of core endpoints and common data shapes.

## Management & Roadmap

- **[Project Backlog](management/backlog.md)**: Phased roadmap for future features and enhancements.

## Platform Standards

### Tech Stack
- **Framework**: Next.js 16.2.0 (App Router)
- **Language**: TypeScript 5.x
- **Styling**: Tailwind CSS 4.x
- **i18n**: next-intl 4.x
- **Service Layer**: Axios & React Query 5.x
- **Database/Auth**: Supabase
- **Node Version**: v20.x.x (LTS)

### Typography
- **Arabic**: Tajawal
- **English**: Roboto

### Numerical System
- **Standard**: English Numerals (1, 2, 3) used globally across all languages.

---

## Contributing

### Branch Naming
- `feature/xxx`: New features
- `fix/xxx`: Bug fixes
- `docs/xxx`: Documentation updates

### Commit Convention
This project enforces **Conventional Commits** using `commitlint` and `husky`:
- `feat: ...` (New feature)
- `fix: ...` (Bug fix)
- `docs: ...` (Documentation changes)
- `refactor: ...` (Code refactoring)
- `style: ...` (Formatting, missing semi colons, etc)
- `test: ...` (Adding missing tests)

---

## Quick Start

### 1. Environment Setup
Create a `.env.local` file in the `frontend` directory:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
NEXT_PUBLIC_API_URL=http://localhost:3001/api
```

### 2. Installations & Run
```bash
npm install
npm run dev
```

---
*Last Updated: March 27, 2026*
