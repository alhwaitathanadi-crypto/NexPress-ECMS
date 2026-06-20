# Testing & QA Policy

This policy defines the quality assurance strategy and testing requirements for the News Dashboard project.

## 1. Testing Strategy

### 1.1 Types of Tests
- **Unit Tests**: Focus on business logic in NestJS Services and isolated React components.
- **Integration Tests**: Verify the communication between the API and the Database.
- **Manual QA**: Visual verification of UI components independently on Web and Mobile.

### 1.2 Responsibility
- Developers are responsible for writing unit tests for any new business logic.
- Before any release, the "Final Walkthrough" protocol must be followed to verify all 3 platforms (Backend, Web, Mobile).

## 2. Definition of Done (DoD)

A feature is considered "Done" only if:
1.  **Code Review**: Code follows the `development.md` policy.
2.  **Localization**: All strings are translated and English numerals are used.
3.  **Testing**: Basic functionality is verified manually on both Web and Mobile.
4.  **Documentation**: Relevant policy docs are updated if architectural changes were made.
5.  **Performance**: No obvious performance regressions (e.g., N+1 queries).

## 3. UI/UX Standards

- **RTL Consistency**: Verify that new components render correctly in both Arabic (RTL) and English (LTR).
- **Mobile Parity**: Ensure that any feature added to the Web dashboard is also available or accounted for in the Mobile app.
