# Programming & Development Policy

This policy outlines the technical standards, architectural patterns, and development workflows for the News Dashboard ecosystem.

## 1. General Principles

### 1.1 Clean Code
- **Readability**: Code is for humans first, machines second. Use descriptive names for variables, functions, and classes.
- **DRY (Don't Repeat Yourself)**: Extract common logic into shared utilities or hooks.
- **KISS (Keep It Simple, Stupid)**: Avoid over-engineering. Prefer clear, simple solutions over "clever" ones.
- **Consistency**: Follow the established patterns in each module.

### 1.2 Localization & Numerals
- **English Numerals**: Use standard English numerals (1, 2, 3...) in ALL contexts, including Arabic translations. Avoid Arabic-Indic numerals (١, ٢, ٣...).
- **RTL/LTR Support**: Always consider layout direction. Use logical properties or conditional styles where necessary.
- **Translations**: Never hardcode user-facing strings. Use `next-intl` (Web) or `i18n` patterns.

## 2. Backend (NestJS)

### 2.1 Architecture
- **Controller-Service-Entity**: Maintain a strict separation of concerns.
    - `Controller`: Handle HTTP requests, validation (via DTOs), and routing.
    - `Service`: Business logic, database interactions, and complex calculations.
    - `Entity`: Database schema definition using TypeORM.
- **DTOs**: Use Data Transfer Objects for all request payloads and response shapes. Use `class-validator` for enforcement.

### 2.2 Security
- **Guards**: Protect endpoints using `AuthGuard` or `RolesGuard`.
- **Sensitive Data**: Never return passwords or sensitive API keys in responses. Use `@Exclude()` in entities.

## 3. Frontend (Next.js)

### 3.1 Components
- **Functional Components**: Use React Functional Components with TypeScript hooks.
- **Naming**: Use `PascalCase` for components and `camelCase` for props and functions.
- **Icons**: Use `lucide-react` for all iconography.

### 3.2 State & Data
- **Context API**: Use for global state (e.g., Auth, Theme).
- **Services**: Centralize API calls in `@/services/api.ts`.

## 4. Mobile (React Native / Expo)

### 4.1 UI & Navigation
- **PageHeader**: Use the unified `PageHeader` component for all screen headers.
- **AppNavigator**: Register all new screens in `AppNavigator.tsx`.
- **Styling**: Use the centralized `theme/colors.ts` and `theme/typography.ts`.

### 4.2 Icons
- **Icons**: Use `lucide-react-native`.

## 5. Deployment & Documentation
- **API Docs**: Maintain Swagger/OpenAPI documentation for all backend endpoints.
- **Commit Messages**: Use clear, descriptive commit messages (e.g., `feat: add trending widget`, `fix: header hydration error`).
- **Policy Updates**: Update these docs whenever a new architectural pattern is introduced.
