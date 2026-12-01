# TaskForge

TaskForge is a full-stack, multi-tenant SaaS project and task management platform built with **Spring Boot**, **PostgreSQL**, **JWT / Spring Security**, and **React (Vite + Bootstrap)**. It supports isolated workspaces, role-based access control, enforced task status workflows, structured error handling, and a persistent Light/Dark UI theme.

---

## Live Deployment

* **Backend API (Render):** `https://taskforge-3mog.onrender.com`
* **Frontend App (Vercel):** `https://task-forge-steel.vercel.app/login`
* **Demo login:** `abc@gmail.com and niranjanjagtap@gmail.com, Password: 12345678`

> **Note:** Free-tier Render instances spin down after periods of inactivity, so the initial request after a pause may take 30–60 seconds to wake up.

---

## Core Features

* **Authentication & Security:** Stateless JWT authentication (`POST /api/auth/register`, `POST /api/auth/login`), BCrypt password hashing, and Spring Security route protection.
* **Multi-Tenant Organization Isolation:** Users only access organizations, projects, and tasks within workspaces where they hold membership.
* **Role-Based Access Control (`OWNER`, `ADMIN`, `MEMBER`):**
  * **OWNER:** Full workspace control, member role management (`ADMIN` / `MEMBER`), project CRUD, task CRUD, and cascade organization deletion.
  * **ADMIN:** Add/remove `MEMBER`s, create/edit/delete projects, and manage tasks.
  * **MEMBER:** View workspace projects and create/update tasks assigned within the organization.
* **Enforced Task Workflow:** Strict status transitions (`TODO` → `IN_PROGRESS` → `IN_REVIEW` → `DONE`) with priority levels, due dates, assignee validation, server-side pagination, and Kanban + Table views.
* **User-Friendly Error Handling:** Structured RFC 7807 `ProblemDetail` responses via `GlobalExceptionHandler` for validation errors, malformed payloads, data integrity conflicts (`409`), permissions (`403`), and missing resources (`404`), cleanly surfaced in the frontend via Axios interceptors.
* **Responsive UI & Theme Support:** Light/Dark mode persisted in `localStorage`, dashboard overview metrics, organization member management, and a dedicated **My Tasks** view.

---

## Tech Stack

* **Backend:** Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA / Hibernate, PostgreSQL, JJWT, SpringDoc OpenAPI
* **Frontend:** React, Vite, React Router, Axios, Bootstrap
* **Deployment & Infrastructure:** Multi-stage Docker (`eclipse-temurin:21-jdk-jammy` → `eclipse-temurin:21-jre-jammy`) + Managed PostgreSQL on Render; static SPA hosting on Vercel

---

## Project Structure

```text
TaskForge/
├── src/main/java/com/taskforge/
│   ├── config/          # OpenAPI configuration
│   ├── controller/      # Auth, Organization, Membership, Project, Task REST controllers
│   ├── dto/             # Request/response records with Jakarta validation
│   ├── entity/          # JPA entities & status/priority/role enums
│   ├── exception/       # GlobalExceptionHandler & custom exceptions
│   ├── repository/      # Spring Data JPA repositories
│   ├── security/        # SecurityConfig, JWT filter & token provider
│   └── service/         # Business logic, tenant isolation & workflow rules
├── src/main/resources/
│   ├── application.properties
│   └── application-prod.properties
├── taskforge-frontend/
│   ├── src/
│   │   ├── components/  # Layout, Navbar, ProtectedRoute
│   │   ├── pages/       # Login, Register, Dashboard, Organizations, Projects, Tasks, MyTasks
│   │   └── services/    # Axios client & API error parser
│   └── vercel.json      # SPA fallback rewrites
├── Dockerfile
├── .dockerignore
└── pom.xml
```

---

## API Endpoints Reference

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new user account |
| `POST` | `/api/auth/login` | Public | Authenticate and receive a JWT |
| `GET / POST` | `/api/organizations` | Authenticated | List accessible organizations or create one |
| `DELETE` | `/api/organizations/{id}` | `OWNER` | Cascade-delete an organization and its resources |
| `POST / PATCH / DELETE` | `/api/organizations/{id}/members` | `OWNER` / `ADMIN` | Add members, update roles, or remove members |
| `GET / POST / PUT / DELETE` | `/api/projects` | Org Members (`OWNER`/`ADMIN` write) | Manage organization projects |
| `GET / POST / PATCH / DELETE` | `/api/tasks` | Org Members | Manage tasks and enforce workflow status transitions |

---

## Local Development Setup

### 1. Database (PostgreSQL)
Create a local PostgreSQL database named `taskforge_db`:
```sql
CREATE DATABASE taskforge_db;
```

### 2. Backend (Spring Boot)
Configure local credentials in `src/main/resources/application.properties` (or via environment variables) and start the API on `http://localhost:8080`:
```bash
./mvnw spring-boot:run
```

### 3. Frontend (React + Vite)
Create `taskforge-frontend/.env` from `.env.example`:
```env
VITE_API_BASE_URL=http://localhost:8080
```
Install dependencies and start the development server on `http://localhost:5173`:
```bash
cd taskforge-frontend
npm install
npm run dev
```

---

## Production Deployment Architecture

### Backend & Database (Render)
1. **Managed PostgreSQL:** Connected via standard JDBC URI (`jdbc:postgresql://<host>:5432/<db>?sslmode=require`).
2. **Docker Web Service:** Built from the root `Dockerfile` and bound dynamically to `$PORT`.
3. **Environment Variables:**
   * `SPRING_PROFILES_ACTIVE=prod`
   * `SPRING_DATASOURCE_URL=jdbc:postgresql://<host>:5432/<db>?sslmode=require`
   * `SPRING_DATASOURCE_USERNAME=<db_user>`
   * `SPRING_DATASOURCE_PASSWORD=<db_password>`
   * `SECURITY_JWT_SECRET=<base64_256bit_secret>`
   * `SECURITY_JWT_EXPIRATION_MS=86400000`
   * `APP_CORS_ALLOWED_ORIGINS=https://<your-vercel-app>.vercel.app`
   * `SPRING_JPA_HIBERNATE_DDL_AUTO=validate` *(set to `update` once on an empty database to generate tables, then switch back to `validate`)*

### Frontend (Vercel)
1. **Root Directory:** `taskforge-frontend`
2. **Environment Variable:** `VITE_API_BASE_URL=https://taskforge-3mog.onrender.com`
3. **Client-Side Routing:** `vercel.json` rewrites all paths (`/(.*)`) to `/index.html` so direct refreshes on nested routes resolve cleanly.

---

## Architecture Highlights

* **Multi-Tenant Security & RBAC:** Enforces workspace membership boundaries at the service layer alongside stateless JWT authentication and granular role permissions (`OWNER`, `ADMIN`, `MEMBER`).
* **Domain Integrity & Workflow Guardrails:** Prevents cross-organization task moves, validates assignees against active organization memberships, and enforces deterministic task status transitions.
* **Standardized API Contracts:** Centralizes exception translation into RFC 7807 `ProblemDetail` payloads so frontend clients receive consistent, actionable error feedback.
* **Containerized Production Pipeline:** Uses a multi-stage Docker build (JDK 21 compile stage → lightweight JRE 21 runtime image) paired with environment-driven CORS and PostgreSQL SSL configuration.

---

## Verification Commands

```bash
# Backend unit & integration tests
./mvnw clean test

# Frontend lint & production build
cd taskforge-frontend
npm run lint && npm run build
```
