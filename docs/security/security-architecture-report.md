# NexPress Security Architecture Report

## 1. Introduction
The NexPress ECMS implements a multi-layered security architecture designed to protect enterprise content and user identity. The system follows the principle of **Defense in Depth**, ensuring that the failure of one security control does not compromise the entire platform.

## 2. Identity & Access Management (IAM)

### 2.1 Multi-Factor Authentication (MFA)
NexPress implements a mandatory MFA challenge for all administrative and editorial accounts. 
- **Algorithm**: Time-based One-Time Password (TOTP) following RFC 6238.
- **Verification Flow**:
    1. **Primary Auth**: User provides email/password; server issues a temporary "MFA-Pending" state.
    2. **Secondary Auth**: User provides 6-digit TOTP code via a registered authenticator app (e.g., Google Authenticator).
    3. **JWT Issuance**: Only after successful MFA verification is a full-access JWT issued via `HttpOnly` cookies.
- **Development Bypass**: For rapid testing and documentation purposes, a secure bypass token (`000000`) is active strictly in non-production environments.

### 2.2 Secure Session Management
- **Transport**: JWTs are stored in `HttpOnly` and `SameSite=Lax` cookies to prevent Cross-Site Scripting (XSS) and mitigate Cross-Site Request Forgery (CSRF).
- **Inactivity Timeout**: Sessions automatically expire after 15 minutes of inactivity.
- **Refresh Mechanism**: Implementation of sliding sessions to maintain user context during active work.

## 3. Data Integrity & Persistence Strategy

### 3.1 Stable Identity Management
To ensure audit logs and permissions remain consistent across environment resets, NexPress utilizes a **Stable Identity Strategy**:
- **Hardcoded Seed IDs**: Critical demo accounts (Admin, Chief Editor) use fixed UUIDs defined in the `SeedService`.
- **Auto-Migration**: On startup, the system automatically migrates any legacy/random IDs to the stable UUID format to maintain database-to-tooling synchronization (e.g., Postman collections).

### 3.2 Password Security
- **Hashing**: All passwords are encrypted using `BCrypt` with a salt cost factor of 10.
- **Plaintext Policy**: The system never stores or logs plaintext passwords; even the `SeedService` hashes passwords before insertion.

## 4. Multi-Tenant Isolation

NexPress utilizes a robust multi-tenant architecture where data isolation is enforced at the middleware level.

```mermaid
sequenceDiagram
    participant Client
    participant TenantMiddleware
    participant Guard/Interceptor
    participant Database

    Client->>TenantMiddleware: Request with x-site-id header
    TenantMiddleware->>TenantMiddleware: Resolve Site Identity
    TenantMiddleware->>Guard/Interceptor: Set Tenant Context
    Guard/Interceptor->>Database: Inject siteId into Query
    Database-->>Client: Filtered Tenant Data
```

- **Tenant Pinning**: Every request is bound to a `siteId` resolved from the host domain or the `x-site-id` header.
- **Automatic Filtering**: The `TenantInterceptor` automatically injects the active `siteId` into all TypeORM queries, ensuring users cannot access or modify data belonging to another tenant.

## 5. Defensive Implementation Details

### 5.1 Input Normalization & Validation
- **Brace Stripping**: The authentication controller implements automated ID normalization, stripping braces `{}` and whitespace from UUIDs. This ensures compatibility with various API clients and copy-paste scenarios.
- **Strict DTOs**: `class-validator` and `class-transformer` enforce strict typing on all incoming payloads. Unknown properties are automatically stripped to prevent mass-assignment vulnerabilities.

### 5.2 Global Audit Engine
The `AuditInterceptor` captures every write operation in the system.
- **Scope**: Create, Update, Delete.
- **Captured Data**: Metadata includes User ID, Role, Site ID, Request Payload (sanitized), and IP Address.
- **Immutability**: Audit logs are stored in a dedicated table and are protected from modification by regular users or editors.

## 6. Infrastructure Security
- **CORS Protection**: Access is restricted to a strictly defined whitelist of origins.
- **HTTP Hardening**: `Helmet.js` is implemented to set security headers, including Content Security Policy (CSP) and X-Content-Type-Options.
- **Throttling**: Rate limiting is enforced on sensitive endpoints (Login, 2FA Verify, Profile Update) to prevent brute-force attacks.

---
*Last Updated: May 15, 2026*
*Author: NexPress Security Team*
