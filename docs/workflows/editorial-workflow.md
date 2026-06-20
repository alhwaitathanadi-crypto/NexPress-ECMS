# Editorial Workflow Guide

## Introduction
The NexPress editorial workflow ensures content quality and accountability through a multi-stage review process.

## Roles & Responsibilities

| Role | Responsibilities |
| :--- | :--- |
| **Journalist** | Create articles, save drafts, and submit for review. |
| **Editor** | Assign tasks, review pending articles, approve, or reject with feedback. |
| **Admin** | Full access to all content and system configurations. |
| **Viewer** | Search and read published content. |

## Workflow States

### 1. Draft Phase
- **Action**: Journalist creates an article.
- **Status**: `DRAFT`.
- **Visibility**: Only visible to the author and editors.

### 2. Review Phase
- **Action**: Journalist clicks "Submit for Review".
- **Status**: `PENDING_REVIEW`.
- **Notification**: Editors receive a notification about the new submission.

### 3. Decision Phase
- **Option A: Reject**
    - Editor provides feedback and clicks "Reject".
    - **Status**: `REJECTED`.
    - **Notification**: Author receives feedback.
- **Option B: Approve**
    - Editor clicks "Approve".
    - **Status**: `APPROVED`.

### 4. Publication Phase
- **Action**: Editor (or system scheduler) clicks "Publish".
- **Status**: `PUBLISHED`.
- **Visibility**: Publicly searchable and readable.
- **Search Sync**: Article is indexed in Meilisearch.

## Content Management
- **Locking**: When a user opens an article for editing, it is "locked" for 5 minutes to prevent conflicts.
- **Versioning**: Every save creates a new version, allowing editors to compare or restore previous states.
## Security Gating

To maintain the integrity of the newsroom, certain actions are protected by additional security layers:
- **MFA Enforcement**: Actions such as `Approve`, `Publish`, and `Delete` require a verified MFA session. Users without a completed 2FA challenge will be redirected to the verification page.
- **Tenant Isolation**: Articles are strictly bound to their respective sites. Editors can only view and manage content within their authorized `siteId`.
- **Audit Logging**: Every transition in the article status (e.g., `DRAFT` -> `PENDING_REVIEW`) is logged in the Audit Trail with the timestamp and the identity of the user who performed the action.

---
*Last Updated: May 15, 2026*
*Author: NexPress Editorial Team*
