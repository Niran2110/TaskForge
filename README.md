# TaskForge

TaskForge is a full-stack, multi-tenant SaaS project and task management platform built with **Spring Boot**, **PostgreSQL**, **JWT / Spring Security**, and **React (Vite + Bootstrap)**. It supports isolated workspaces, role-based access control, enforced task status workflows, structured error handling, and a persistent Light/Dark UI theme.

---

## Live Deployment

* **Backend API (Render):** `https://taskforge-3mog.onrender.com`
* **Frontend App (Vercel):** `task-forge-steel.vercel.app`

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
* **User-Friendly Error Handling:** Structured RFC 7807 `ProblemDetail` responses via `GlobalExceptionHandler` for Jakarta validation errors, enum/JSON parsing (`InvalidFormatException`), data integrity conflicts (`409`), permissions (`403`), and missing resources (`404`), cleanly surfaced in the frontend via Axios interceptors.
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
