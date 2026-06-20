# NexPress System Architecture

## Overview
NexPress is an Enterprise Content Management System (ECMS) built with a modern, secure, and scalable architecture. It follows a decoupled approach with a NestJS backend and a Next.js frontend.

## High-Level Architecture
```mermaid
graph TD
    Client[Next.js Frontend] --> Gateway[API Gateway / NestJS]
    Gateway --> Auth[Auth Module / JWT & 2FA]
    Gateway --> CMS[Articles & Tasks Modules]
    Gateway --> Tenant[Tenant Isolation / Site Middleware]
    
    CMS --> DB[(SQLite/TypeORM)]
    CMS --> Search[Meilisearch]
    
    Auth --> Audit[Audit Service]
    CMS --> Audit
```

## Core Components

### 1. Multi-Tenant Layer
- **TenantMiddleware**: Identifies the site context from `x-site-id` or domain.
- **TenantInterceptor**: Automatically filters all database queries by `siteId`.

### 2. Security Framework
- **Authentication**: JWT-based with HttpOnly cookies.
- **Two-Factor Authentication (2FA)**: TOTP-based secondary verification.
- **RBAC (Role-Based Access Control)**: Permission-based guards at the controller and method level.
- **Audit Engine**: Interceptors capture all mutations (POST/PATCH/DELETE) and log them with user context, IP, and payload details.

### 3. Editorial Workflow Engine
- **States**: DRAFT -> PENDING_REVIEW -> APPROVED/REJECTED -> PUBLISHED.
- **Locking**: Optimistic locking to prevent concurrent editing.
- **Versioning**: Snapshots of article content saved on every major change.

### 4. Search & Analytics
- **Meilisearch**: Real-time full-text search with status-based filtering.
- **Realtime Analytics**: WebSocket and Redis-based tracking of active visitors.

## Data Persistence
- **Database**: SQLite (Development/MVP) with TypeORM.
- **Storage**: Local filesystem or S3-compatible storage for assets.
- **Caching**: In-memory or Redis-based caching for performance.
