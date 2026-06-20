# Security & Data Privacy Policy

This policy outlines the security measures and data protection standards for the News Dashboard platform.

## 1. Data Protection

### 1.1 Environment Variables
- **Rule**: NEVER commit `.env` files or hardcoded credentials to Version Control.
- **Global Settings**: Use the `SystemSettings` entity for dynamic configuration (API keys, custom code) that needs to be updated at runtime.

### 1.2 Authentication & Authorization
- **JWT**: Use JSON Web Tokens for authentication. Set reasonable expiration times.
- **RBAC**: Implement Role-Based Access Control:
    - `ADMIN`: Full access to settings, users, and all sites.
    - `CHIEF_EDITOR`: Manage all articles and sites.
    - `EDITOR`: Manage articles within assigned sites.
    - `USER`: View-only or restricted access.

## 2. Infrastructure Security

### 2.1 Passwords
- **Hashing**: Use `bcrypt` or `argon2` with a minimum cost factor of 10.
- **Policy**: Enforce minimum password length and complexity for admin accounts.

### 2.2 Network Security
- **HTTPS**: Enforce SSL/TLS for all communications (API, Web, Mobile).
- **CORS**: Correctly configure Cross-Origin Resource Sharing to allow only authorized domains.

## 3. Monitoring & Auditing

### 3.1 Audit Logs
- All sensitive actions (deleting articles, changing global settings, user role updates) must be logged in the `AuditLog` entity.

### 3.2 Vulnerability Management
- Periodically run `npm audit` to identify and patch vulnerabilities in 3rd party libraries.
