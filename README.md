# Todo Application

Full-stack Todo application built with **Spring Boot 3** (REST API) and **Angular 20** (UI).

---

## Project Structure

```
CVSInterview/
├── todo-api/todo-api/        # Spring Boot REST API
└── todo-ui/                  # Angular frontend
```

---

## Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.8+ |
| Node.js | 18+ |
| npm | 9+ |
| Angular CLI | 20+ |

---

## Backend — Spring Boot API

### Stack

- **Spring Boot 3.5**
- **Spring Data JPA** — database access
- **H2** — in-memory database (auto-created on startup, wiped on shutdown)
- **Spring Validation** — request validation (`@NotBlank`, `@Size`)
- **Lombok** — boilerplate reduction (`@Data`, `@Builder`, `@RequiredArgsConstructor`)

### Package Structure

```
com.cvs.todoapi
├── entity/
│   └── Todo.java                  # JPA entity mapped to "todos" table
├── dto/
│   ├── CreateTodoRequest.java     # POST body: title (required), description (optional)
│   ├── UpdateTodoRequest.java     # PUT body: all fields optional (patch-style)
│   └── TodoResponse.java          # Outbound shape returned to client
├── repository/
│   └── TodoRepository.java        # JpaRepository + findByCompleted()
├── mapper/
│   └── TodoMapper.java            # Converts entity ↔ DTO
├── service/
│   ├── TodoService.java           # Interface
│   └── TodoServiceImpl.java       # @Transactional implementation
├── controller/
│   └── TodoController.java        # REST endpoints under /api/todos
└── exception/
    ├── TodoNotFoundException.java
    └── GlobalExceptionHandler.java  # Returns RFC 7807 ProblemDetail responses
```

### Todo Entity Fields

| Field | Type | Notes |
|-------|------|-------|
| `id` | Long | Auto-generated primary key |
| `title` | String | Required, max 255 chars |
| `description` | String | Optional, TEXT column |
| `completed` | boolean | Defaults to `false` |
| `createdAt` | LocalDateTime | Set automatically on insert |
| `updatedAt` | LocalDateTime | Updated automatically on every save |

### REST API Endpoints

| Method | URL | Description | Status |
|--------|-----|-------------|--------|
| `GET` | `/api/todos` | List all todos | 200 |
| `GET` | `/api/todos?completed=true` | Filter by status | 200 |
| `GET` | `/api/todos/{id}` | Get single todo | 200 / 404 |
| `POST` | `/api/todos` | Create todo | 201 |
| `PUT` | `/api/todos/{id}` | Update todo (partial) | 200 / 404 |
| `DELETE` | `/api/todos/{id}` | Delete todo | 204 / 404 |

**POST `/api/todos` — request body:**
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread"
}
```

**PUT `/api/todos/{id}` — all fields optional:**
```json
{
  "title": "Updated title",
  "completed": true
}
```

**Error response (RFC 7807 ProblemDetail):**
```json
{
  "type": "about:blank",
  "title": "Not Found",
  "status": 404,
  "detail": "Todo not found with id: 99"
}
```

### Configuration (`application.properties`)

```properties
server.port=8081

spring.datasource.url=jdbc:h2:mem:tododb
spring.h2.console.enabled=true
spring.h2.console.path=/h2-console

spring.jpa.hibernate.ddl-auto=create-drop
spring.jpa.show-sql=true
```

> Port is set to **8081** because 8080 is occupied by Jenkins.

### Running the API

```bash
cd todo-api/todo-api
mvn spring-boot:run
```

- API base URL: `http://localhost:8081/api/todos`
- H2 Console: `http://localhost:8081/h2-console`
  - JDBC URL: `jdbc:h2:mem:tododb`
  - Username: `sa` / Password: *(empty)*

---

## Frontend — Angular UI

### Stack

- **Angular 20** — standalone components, signals
- **Angular HttpClient** — HTTP calls to the API
- **Dev proxy** — forwards `/api/*` to `http://localhost:8081` (no CORS issues)
- **TypeScript 5.8** — required by Angular 20 (`>=5.8 <6.0`)

### Project Structure

```
todo-ui/src/app/
├── models/
│   └── todo.model.ts              # Todo, CreateTodoRequest, UpdateTodoRequest interfaces
├── services/
│   └── todo.service.ts            # HTTP CRUD service
├── components/
│   ├── todo-list/                 # Main page: list, filter, toggle, delete
│   └── todo-form/                 # Modal for create & edit
├── app.routes.ts                  # Routes TodoList to /
└── app.config.ts                  # Providers: Router + HttpClient
```

### Features

- **List todos** with filter tabs: All / Active / Completed
- **Remaining count** badge
- **Create todo** — modal form with title (required) and description
- **Edit todo** — same modal, pre-filled with existing values
- **Toggle complete** — custom circular checkbox, updates instantly
- **Delete todo** — removes from list on success
- Edit/delete buttons appear on row hover

### Key Implementation Decisions

**Signals over RxJS state** — component state (`todos`, `filter`, `loading`) uses Angular signals and `computed()` for derived values, keeping the template reactive without a store.

**Patch-style update** — `UpdateTodoRequest` sends only non-null fields, so toggling `completed` doesn't accidentally clear `title` or `description`.

**Dev proxy** (`proxy.conf.json`) — Angular dev server proxies `/api` to the Spring Boot port, so the UI never makes cross-origin requests during development.

### TypeScript Configuration Note

Angular 20 requires TypeScript `>=5.8 <6.0`. The key `tsconfig.json` setting that must be present:

```json
{
  "compilerOptions": {
    "module": "ESNext",
    "moduleResolution": "bundler"
  }
}
```

Without `"moduleResolution": "bundler"`, TypeScript 5.8 cannot resolve Angular packages and the build fails.

### Running the UI

```bash
cd todo-ui
npm install
ng serve
```

- UI: `http://localhost:4200`
- The dev server proxies `/api/*` → `http://localhost:8081`

### Building for Production

```bash
cd todo-ui
ng build
```

Output: `dist/todo-ui/` (~267 kB, ~74.5 kB gzipped)

---

## Running the Full Stack

Open two terminals:

**Terminal 1 — API:**
```bash
cd todo-api/todo-api
mvn spring-boot:run
```

**Terminal 2 — UI:**
```bash
cd todo-ui
ng serve
```

Then open `http://localhost:4200` in the browser.

---

## Dependencies Added Beyond Scaffold

### Backend (`pom.xml`)
| Dependency | Reason |
|-----------|--------|
| `spring-boot-starter-validation` | `@Valid`, `@NotBlank`, `@Size` on DTOs |

### Frontend (`package.json`)
| Package | Reason |
|---------|--------|
| `typescript@~5.8` | Downgraded from 6.x — Angular 20 does not support TS 6 |
