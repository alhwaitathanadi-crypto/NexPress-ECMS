# Security & Functionality Test Cases

## 1. Authentication & Session
- **TC-01**: Successful Login with valid credentials.
- **TC-02**: Failed Login with invalid password (Verify 401 and Audit Log).
- **TC-03**: 2FA Challenge (Verify redirect to 2FA verify page).
- **TC-04**: Brute-force Prevention (Verify rate limit after 5 failed attempts).
- **TC-05**: Logout (Verify cookie clearing and session invalidation).

## 2. RBAC Enforcement
- **TC-06**: Journalist access to Editor Dashboard (Verify 403 and Audit Log).
- **TC-07**: Viewer access to Private Draft (Verify 404/403).
- **TC-08**: Role Escalation Attempt (Verify `roleId` is ignored in profile update).
- **TC-09**: Unauthorized API call (e.g., calling `/api/audit` without permission).

## 3. Editorial Workflow
- **TC-10**: Create Article as Journalist (Status: DRAFT).
- **TC-11**: Submit Article (Status: PENDING_REVIEW).
- **TC-12**: Reject Article with Feedback (Verify notification and feedback storage).
- **TC-13**: Approve & Publish Article (Verify public visibility).
- **TC-14**: Edit Published Article (Verify version creation).

## 4. Multi-Tenant Isolation
- **TC-15**: Access Site A data from Site B context (Verify isolation).
- **TC-16**: Cross-tenant ID guessing (Verify `siteId` enforcement in controllers).

## 5. Input Validation & Sanitization
- **TC-17**: Submit XSS payload in Article Content (Verify script removal).
- **TC-18**: Submit Title with < 5 characters (Verify 400 Bad Request).
- **TC-19**: Large payload submission (Verify body size limits).

## 6. Audit Logging
- **TC-20**: Verify "SUCCESS" log for article creation.
- **TC-21**: Verify "FAILED" log with reason for unauthorized delete attempt.
- **TC-22**: Verify detailed metadata in Audit Logs (IP, User Agent).
