# NexPress Onboarding Guide

Welcome to the NexPress Development Team! This guide will help you get your local environment running and understand our professional-grade standards.

## 🛠 Prerequisites
- **Node.js**: v18.0.0+ 
- **Package Manager**: npm or yarn
- **Backend Service**: Ensure the NestJS backend is running on port 3001.

## 🚀 Quick Start

1. **Install Dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Environment Configuration**:
   Create a `.env.local` if not already present.
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001/api
   ```

3. **Start Development**:
   ```bash
   npm run dev
   ```

## 🏗 Coding Standards

We maintain a strict, production-ready codebase.
1. **Zero 'any' Policy**: Never use `any` types. Use explicit interfaces from `@/types`.
2. **Lint-First Workflow**: Run `npm run lint` before committing. Pre-commit hooks are enforced.
3. **Optimized Images**: Always use `next/image` for layout stability and performance.
4. **Resilient Data Fetching**: Use `useWidgetData` which implements React Query with retries and caching.

## 🧪 Testing
We use Vitest for lightning-fast testing.
```bash
npm test
```
-   **Unit Tests**: Located in `__tests__` directories next to the logic.
-   **Component Tests**: Ensure interactive UI stability.

## 📱 Mobile & PWA
The dashboard is fully responsive. offline mode is supported via `next-pwa`. Test offline functionality by disabling network in dev tools.
