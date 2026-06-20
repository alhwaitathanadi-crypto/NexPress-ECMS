# NexPress API Reference

Welcome to the NexPress API Reference. This document outlines the core endpoints and data structures used by the Dashboard to communicate with the NestJS backend.

## Base URL
The backend follows a RESTful pattern.
- **Production**: `https://api.nexpress.io/api`
- **Development**: `http://localhost:3001/api`

## Authentication
NexPress uses JWT (JSON Web Tokens) Bearer authentication.
- **Header**: `Authorization: Bearer <token>`
- **Cookie**: `access_token`

## Core Endpoints

### 1. Articles
- `GET /articles`: List all articles (supports pagination, filtering by status/author).
- `GET /articles/:id`: Get full article details.
- `POST /articles`: Create a new article (requires `AUTHOR` role).
- `PUT /articles/:id`: Update an existing article.

### 2. Authors
- `GET /authors`: List all registered authors/editors.
- `GET /authors/:id`: Get public author profile and stats.

### 3. Analytics (Widgets)
- `GET /analytics/engagement`: Real-time user engagement stats.
- `GET /analytics/performance/articles`: Top performing articles by view count.
- `GET /analytics/vitals`: Summary of site health metrics.

## Data Structures

### Article Object
```json
{
  "id": "uuid",
  "title": "String",
  "content": "HTML String",
  "status": "DRAFT | PUBLISHED | PENDING",
  "authorId": "String",
  "views": "Number"
}
```

### Author Object
```json
{
  "id": "uuid",
  "name": "String",
  "bio": "String",
  "image": "URL | null"
}
```
