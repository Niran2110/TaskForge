# TaskForge — Project Memory & Development Log

**Last Updated:** 28 November 2026  
**Project Status:** Backend and React frontend implemented and verified (`npm run lint` and `npm run build` passing); ready for full end-to-end QA, database reset, and deployment.  
**Current Goal:** Run final end-to-end QA, reset local test data, deploy full-stack application, and update GitHub README.

---

## 1. Project Overview

- **Project Name:** TaskForge
- **Project Type:** Multi-tenant SaaS Project & Task Management System
- **Purpose:** An enterprise-style application where users can manage organizations, projects, tasks, assignments, and task workflows.
- **GitHub Repository:** https://github.com/Niran2110/TaskForge.git
- **Local Project Directory:** `D:\Seven Mentor\taskforge`

### Development Environment

| Component | Technology |
|---|---|
| Operating System | Windows |
| Java IDE | Eclipse IDE |
| Code Editor | VS Code |
| Backend Language | Java 21 |
| Backend Framework | Spring Boot 3.5.16 |
| Build Tool | Maven |
| Database | PostgreSQL (`taskforge_db`) |
| Backend Port | 8080 |
| Frontend Framework | React + Vite (JavaScript) |
| Frontend Port | 5173 |
| API Testing | Postman / Swagger UI |
| Version Control | Git and GitHub |

**Important URLs:**

- Backend: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- OpenAPI JSON: `http://localhost:8080/v3/api-docs`
- Frontend Dev Server: `http://localhost:5173`

---

## 2. Development Instructions for Future Sessions

1. Continue from the latest completed milestone. Do not restart completed backend or frontend modules.
2. Provide exact file paths and complete code for new or changed files.
3. Give commands and implementation instructions step by step.
4. Prioritize working functionality over lengthy explanations.
5. Do not modify working backend features unnecessarily.
6. Preserve authentication, authorization, and organization-level tenant isolation.
7. Never invent API routes, request formats, or database IDs. Rely on `api-docs.json` / Swagger.
8. Test each feature before marking it complete.
9. Never expose database passwords, JWT secrets, or access tokens.
10. Update this document whenever an important feature or development decision changes.

**User preference:** Implementation first, detailed learning later.

---

## 3. Backend Technology and Architecture

- **Stack:** Java 21, Spring Boot 3.5.16, Spring Web, Spring Data JPA, Hibernate, Spring Security, JWT authentication, PostgreSQL, Jakarta Bean Validation, Maven, JUnit 5, Mockito, Spring Boot Test, Springdoc OpenAPI / Swagger.
- **Architecture:** Layered (`Controller → Service → Repository → Database`) under `com.taskforge`.
- **CORS Configuration:** `SecurityConfig.java` allows `http://localhost:5173` across `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, and `OPTIONS`.
- **Verified Features:**
  - User registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) returning `AuthResponse` (`accessToken`, `tokenType`, `expiresIn`, `userId`, `displayName`, `email`).
  - Organization CRUD (`/api/organizations`, `/api/organizations/{id}`) with lowercase hyphenated `slug` validation (`^[a-z0-9]+(?:-[a-z0-9]+)*$`).
  - Organization membership & roles (`OWNER`, `ADMIN`, `MEMBER`) via `/api/organizations/{organizationId}/members`, `PATCH .../members/{userId}/role`, and `DELETE .../members/{userId}`.
  - Project CRUD & pagination (`/api/projects`, `/api/projects/{id}`, `/api/organizations/{organizationId}/projects`).
  - Task CRUD, filtering, pagination, assignment, and status workflow (`TODO` → `IN_PROGRESS` → `IN_REVIEW` → `DONE`) via `/api/tasks`, `/api/tasks/{id}`, and `PATCH /api/tasks/{id}/status`.
  - My Tasks endpoint (`GET /api/tasks/my-tasks`) restricted to accessible organizations.

---

## 4. Frontend Technology and Architecture (Completed)

### Technology Stack

| Technology | Purpose |
|---|---|
| React + Vite | Frontend UI and dev server |
| JavaScript | Application logic |
| ESLint | Linting and React hooks compliance |
| React Router DOM | Client-side routing and protected routes |
| Axios | HTTP client with JWT interceptor and 401 handling |
| Bootstrap 5 + Custom Dark SaaS CSS | Responsive dark workspace UI |
| React Icons | UI icons |
| Context API | Authentication state management |

### Implemented Frontend Structure (`taskforge-frontend/`)

```text
taskforge-frontend/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── Sidebar.jsx
│   ├── context/
│   │   ├── AuthContext.jsx
│   │   ├── authContextObject.js
│   │   └── useAuth.js
│   ├── layouts/
│   │   └── DashboardLayout.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Login.jsx
│   │   ├── MyTasks.jsx
│   │   ├── Organizations.jsx
│   │   ├── Projects.jsx
│   │   └── Register.jsx
│   ├── services/
│   │   ├── api.js
│   │   ├── authService.js
│   │   ├── organizationService.js
│   │   ├── projectService.js
│   │   └── taskService.js
│   ├── styles/
│   │   └── global.css
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── vite.config.js
```

### Completed Frontend Modules

1. **Axios Client & Error Handling (`src/services/api.js`):** Automatically attaches `Authorization: Bearer <token>`, clears stale session on `401` and redirects to `/login`, and parses Spring `ProblemDetail` (`detail` / `title`) responses.
2. **Authentication (`AuthContext.jsx`, `useAuth.js`, `ProtectedRoute.jsx`, `Login.jsx`, `Register.jsx`):** Split-screen dark SaaS auth screens, client-side validation, JWT persistence in `localStorage`, and route protection.
3. **Workspace Shell (`DashboardLayout.jsx`, `Navbar.jsx`, `Sidebar.jsx`, `global.css`):** Responsive dark sidebar and sticky top bar displaying logged-in user details and logout action.
4. **Dashboard (`Dashboard.jsx`):** Live workspace metrics (Organizations, Active Projects, Total Tasks, Completed Tasks, Pending Tasks, Assigned to Me) and Recent Tasks overview.
5. **Organizations (`Organizations.jsx`):** Create/delete organizations with auto-slug generation, view members, add members by email, update roles (`OWNER`, `ADMIN`, `MEMBER`), and remove members.
6. **Projects (`Projects.jsx`):** Create, inline-edit, delete, filter by organization, sort (`createdAt`, `name`), and paginate projects.
7. **Tasks (`Tasks.jsx`):** Dual **Kanban** and **Table** view toggle, task creation with due date and member assignment, multi-criteria filtering (`projectId`, `status`, `priority`, `assigneeId`), sorting, pagination, inline editing, and valid status workflow transitions.
8. **My Tasks (`MyTasks.jsx`):** Displays tasks assigned to the authenticated user (`GET /api/tasks/my-tasks`) with status/priority filters, sorting, pagination, and quick status transitions.

---

## 5. Verification Status

- **Backend Automated Tests:** Passing (`.\mvnw.cmd clean test`).
- **Frontend Build & Lint:** Passing (`npm run lint` and `npm run build` with 0 errors and 0 warnings).

---

## 6. Remaining Sprint Tasks

- [ ] Execute full end-to-end manual QA checklist against live PostgreSQL + Spring Boot + React.
- [ ] Reset local PostgreSQL test data (`taskforge_db`) for a clean baseline.
- [ ] Configure production environment variables (`DB_PASSWORD`, `JWT_SECRET`, production CORS origin, and frontend API base URL via `VITE_API_BASE_URL`).
- [ ] Deploy backend and frontend.
- [ ] Update root `README.md` with architecture details, setup steps, and UI screenshots.

---

## 7. Security and Configuration Notes

- Environment variables used by backend: `DB_PASSWORD`, `JWT_SECRET`.
- Never commit `.env` files, database passwords, JWT secrets, or access tokens to GitHub.
```

---

### Complete End-to-End Test Cases Checklist

Run your backend (`http://localhost:8080`) and frontend (`http://localhost:5173`) together and verify each case in order:

| ID | Module | Test Scenario | Steps | Expected Result |
|---|---|---|---|---|
| **TC-01** | Auth | Register User A | Open `/register`, enter Name, Email, and 8+ char password, submit. | Redirects to `/dashboard`; navbar shows User A's name and email. |
| **TC-02** | Auth | Validation & Duplicate Email | Try registering again with User A's email or a 5-char password. | Shows red error alert (`ProblemDetail` message); does not crash. |
| **TC-03** | Auth | Logout & Route Guard | Click **Logout**, then manually visit `/projects` and `/tasks`. | Redirects to `/login`; logs back in cleanly with User A. |
| **TC-04** | Organizations | Create Organization | On `/organizations`, enter `Acme Corp` (auto-slug `acme-corp`) and description, click Create. | Appears in **Your Organizations** table with success banner. |
| **TC-05** | Organizations | Invalid Slug Check | Try creating an org with slug `Invalid Slug!`. | Blocked by validation with clear error message. |
| **TC-06** | Organizations | Multi-User Membership | Register User B in an incognito window; as User A, open **Members** on `Acme Corp` and add User B as `MEMBER`. | User B appears in members table; changing role to `ADMIN` persists. |
| **TC-07** | Tenant Isolation | Cross-Org Privacy | As User B (before being added to a second org created by User A), view `/organizations` and `/projects`. | User B only sees `Acme Corp` and its projects, never User A's private org. |
| **TC-08** | Projects | Create, Filter & Sort | On `/projects`, create 2 projects under `Acme Corp`, filter by org, and toggle `name` / `createdAt` sorting. | Table updates accurately and displays total count. |
| **TC-09** | Projects | Edit & Delete | Click Edit icon on a project, rename it, save; create a dummy project and delete it. | Name updates in place; deleted project is removed after confirmation. |
| **TC-10** | Tasks | Create & Assign | On `/tasks`, create a task (`TODO`, `HIGH`, due date) assigned to User B. | Appears in **TODO** Kanban column and Table view with User B's name. |
| **TC-11** | Tasks | Workflow Transitions | Transition the task `TODO` → `IN_PROGRESS` → `IN_REVIEW` → `DONE`. | Moves across Kanban columns; once `DONE`, no further status dropdown appears. |
| **TC-12** | Tasks | Filters & Kanban/Table Toggle | Filter by Project, Status, Priority, and Assignee; switch between **Kanban** and **Table**. | Both views reflect the exact filtered results and pagination works in Table view. |
| **TC-13** | My Tasks | Assigned Queue | Log in as User B, open `/my-tasks`, filter by priority/status, and update a task's status. | Only tasks assigned to User B appear; status update persists. |
| **TC-14** | Dashboard | Live Metrics | Open `/dashboard` and compare card numbers against actual records. | Organizations, Projects, Total, Completed (`DONE`), Pending, and Assigned to Me counts match 100%. |

---

### How to Clear All Database Data & Start Fresh

To wipe all test users, organizations, memberships, projects, and tasks from PostgreSQL (`taskforge_db`) and reset auto-increment IDs back to `1`:

1. **Open `psql` (or pgAdmin Query Tool) connected to `taskforge_db`:**
   ```powershell
   psql -U postgres -d taskforge_db
   ```
2. **Check your exact table names (optional):**
   ```sql
   \dt
   ```
3. **Truncate all application tables and reset ID sequences:**
   ```sql
   TRUNCATE TABLE tasks, projects, organization_memberships, organizations, app_users RESTART IDENTITY CASCADE;
   ```
   *(If your user table is named `users` instead of `app_users`, replace `app_users` with `users`.)*
4. **Clear the old JWT in your browser:**
   Open DevTools (`F12`) → **Application** → **Local Storage** → `http://localhost:5173` → delete `taskforge_token` and `taskforge_user` (or click **Logout**), then refresh and register your fresh account.