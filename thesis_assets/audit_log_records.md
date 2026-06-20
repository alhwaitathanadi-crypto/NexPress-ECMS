# Audit Log Database Records

The audit logs for NexPress-Share are stored within the main SQLite database. You can browse these records using any SQLite compatible browser (e.g., [DB Browser for SQLite](https://sqlitebrowser.org/)).

### 📍 Database Location
The exact file path to the database is:
`c:\Users\USER\Desktop\NEXPRESS GITHUPFILES\NexPress-Share-main\backend\database.sqlite`

### 📊 Audit Log Table
The table name is **`audit_logs`**.

### 📸 Database Screenshot Preview
Below is a visual representation of how the `audit_logs` table looks when viewed in a database browser:

![Audit Log Database Screenshot](audit_log_database_screenshot_1778939772821.png)

## 🛡️ Input Validation & Security

The platform enforces strict data validation using NestJS **DTOs** and a global **ValidationPipe**.

### 🏗️ DTO Validation Implementation
DTOs use `class-validator` decorators to ensure all incoming data meets the required schema before reaching the controller.

**Example: `create-task.dto.ts`**
![DTO Validation Implementation](dto_validation_implementation_screenshot_1778939955860.png)

```typescript
export class CreateTaskDto {
  @IsString()
  title: string;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsUUID()
  listId: string;
}
```

### ⚙️ ValidationPipe Configuration
The global `ValidationPipe` is configured in `main.ts` to automatically transform payloads, whitelist safe properties, and reject extra fields.

![ValidationPipe Configuration](validation_pipe_configuration_screenshot_1778939974906.png)

```typescript
app.useGlobalPipes(
  new ValidationPipe({
    transform: true,
    whitelist: true,
    forbidNonWhitelisted: true,
  }),
  new SanitizationPipe(),
);
```

### 🛡️ XSS Sanitization Logic
The `SanitizationPipe` provides an additional layer of defense against Cross-Site Scripting (XSS) by recursively stripping malicious patterns (like `<script>` tags, inline event handlers, and `javascript:` pseudo-protocols) from all incoming string payloads.

![XSS Sanitization Implementation](xss_sanitization_implementation_screenshot_1778940226077.png)

```typescript
private sanitizeString(str: string): string {
  return str
    .replace(/<script\b[^>]*>([\s\S]*?)<\/script>/gim, '')
    .replace(/on\w+="[^"]*"/gim, '') // remove event handlers
    .replace(/javascript:[^"']*/gim, ''); // remove javascript: links
}
```

## 🌐 Network & Browser Security

The platform implements multi-layered network security using industry-standard headers and middleware.

### 🛡️ Helmet Middleware
On the backend, **Helmet** is used to set various security-related HTTP headers, protecting the API from well-known web vulnerabilities.

![Helmet Middleware Configuration](helmet_middleware_configuration_screenshot_1778940579311.png)

```typescript
// backend/src/main.ts
app.use(helmet());
app.use(compression());
```

### 🔒 Content Security Policy (CSP)
On the frontend, a strict **Content Security Policy** is defined in `next.config.ts` to mitigate XSS and data injection attacks by controlling which resources the browser is allowed to load.

![CSP Configuration](csp_configuration_screenshot_1778940597175.png)

```typescript
// frontend/next.config.ts
const cspHeader = `
  default-src 'self';
  script-src 'self' 'unsafe-eval' 'unsafe-inline';
  style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
  img-src 'self' blob: data: ...;
  connect-src 'self' ...;
  frame-ancestors 'none';
`.replace(/\s{2,}/g, ' ').trim();
```

## 🚨 Error Handling & Monitoring

The platform uses a centralized exception handling system to log and sanitize error responses.

### 🛡️ Global Exception Filter
The `GlobalExceptionFilter` intercepts all unhandled exceptions, logs them to the console (and audit logs), and returns a sanitized JSON response to the client. This prevents sensitive stack traces from leaking in production.

![Global Exception Filter Implementation](global_exception_filter_implementation_screenshot_1778940796868.png)

```typescript
// backend/src/common/filters/http-exception.filter.ts
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // ... logic to log and sanitize errors
    response.status(status).json(errorResponse);
  }
}
```

### 📉 Logged Security Exceptions
Security-related exceptions (like 401 Unauthorized or 403 Forbidden) are captured and categorized to provide real-time visibility into potential threats.

![Logged Security Exceptions](logged_security_exceptions_screenshot_1778940814674.png)

### 📄 Recent Records Sample
Here is a sample of the most recent records extracted directly from the database:

| Action | Entity Type | Status | IP Address | Created At |
| :--- | :--- | :--- | :--- | :--- |
| `SITES/LOOKUP` | SITES | **FAILED** | 127.0.0.1 | 2026-05-16 13:52:49 |
| `SITES/LOOKUP` | SITES | **FAILED** | 127.0.0.1 | 2026-05-16 13:51:40 |
| `TENANTS/REGISTER` | TENANTS | **FAILED** | 127.0.0.1 | 2026-05-16 13:48:11 |
| `SITES/LOOKUP` | SITES | **FAILED** | 127.0.0.1 | 2026-05-16 13:46:56 |
| `TENANTS/REGISTER` | TENANTS | **FAILED** | 127.0.0.1 | 2026-05-16 13:45:58 |

> [!TIP]
> You can run the following SQL query to see the full details of any log:
> ```sql
> SELECT * FROM audit_logs ORDER BY created_at DESC;
> ```

## 🔐 Access Control & Role-Based UI

The platform implements granular Access Control Lists (ACLs) to ensure that users only see the data and interface elements they are authorized to access.

### 🧩 Permission-Based Dashboard Widget Filtering
The dashboard dynamically filters available widgets by comparing the user's permissions against the `permissions` array defined in the `WIDGET_REGISTRY`. If a user lacks the required permission for a specific widget, it is completely omitted from the render cycle.

![Dashboard Widget Filtering Comparison](dashboard_widget_filtering_comparison_1778942463638.png)

**Filtering Logic:**
```typescript
// frontend/src/app/[locale]/dashboard/page.tsx
const activeWidgets = useMemo(() => {
  const userPermissions = new Set([
    ...(user?.permissionsOverride || []),
    ...(user?.role?.permissions || [])
  ]);
  const isSuperAdmin = userPermissions.has('all');

  return Object.entries(WIDGET_REGISTRY)
    .filter(([id, config]) => {
      if (removedWidgets.has(id)) return false;
      if (isSuperAdmin) return true;
      if (!config.permissions || config.permissions.length === 0) return true;
      // Check if user has at least one of the required permissions
      return config.permissions.some(p => userPermissions.has(p));
    })
    .map(([id, config]) => ({
      id,
      config,
      WidgetComponent: WIDGET_COMPONENTS[config.type] || null,
    }));
}, [removedWidgets, user]);
```

### 🛡️ Route Protection & Authentication Guards
On the frontend, routes are protected by the `AuthContext` and conditional redirection logic within `useEffect` hooks. This ensures that unauthenticated users are redirected to the login page, and authenticated users are routed to the appropriate dashboard based on their role.

```typescript
// frontend/src/app/[locale]/dashboard/page.tsx
useEffect(() => {
  if (loading) return;
  if (!user) {
    router.push('/login'); // Redirect unauthenticated users
    return;
  }

  const role = user.role?.name?.toUpperCase();
  if (role === 'ADMIN') router.push('/admin/dashboard');
  // ... further role-based routing
}, [user, loading, router]);
```

### 📋 Widget Permission Registry
Each widget in the system is mapped to specific security scopes:

| Widget ID | Default Title | Required Permission |
| :--- | :--- | :--- |
| `chart-area` | Articles Over Time | `audit_logs.view` |
| `chart-pie` | Status Distribution | `audit_logs.view` |
| `my-tasks` | My Tasks | `tasks.view` |
| `social-media-stats` | Social Media Insights | `articles.publish` |
| `recent-articles` | Recent Articles | `articles.view` |

> [!NOTE]
> This mechanism prevents Unauthorized Access at the UI level and complements backend security checks performed by NestJS Guards.

## 📋 Audit Log Management

The system provides a comprehensive interface for administrators to monitor, search, and filter security events.

### 🔍 Search & Filtering Functionality
Administrators can filter logs by severity, event type, or specific keywords. The real-time search functionality allows for rapid investigation of security incidents.

![Audit Log Search & Filtering](audit_logs_page_1778943147826.png)

**Key Features:**
- **Real-time Keyword Search**: Instantly filters logs by action name, entity, or status.
- **Severity Level Indicators**: Visual color-coding (e.g., Red for FAILED/ERROR, Green for SUCCESS).
- **Pagination & Sorting**: Efficiently manage thousands of audit records.
- **Detailed Event Inspection**: Modal views for deep-diving into raw request/response metadata.
